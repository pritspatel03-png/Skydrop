"""Tests for S3-ML-07 road routing helper.

Criteria coverage:
  AC1  test_matrix_25x25_under_1s        (needs OSRM; skips when down)
  AC2  test_handchecked_routes_plausible (needs OSRM; skips when down)
  AC3  test_fallback_when_container_stopped
Plus: Redis cache behaviour and travel_time basics (no infra needed).
"""

from __future__ import annotations

import json
import time
import urllib.error

import pytest

from app import routing

# Two real Ahmedabad points ~4 km apart: Navrangpura hub -> Satellite hub.
A = (23.0375, 72.5600)
B = (23.0300, 72.5120)


def _reset_redis_cache():
    routing._redis_client = None
    routing._redis_ready = False


def _osrm_up() -> bool:
    try:
        routing._osrm_table([A], [B])
        return True
    except Exception:
        return False


# --- AC3: fallback when the OSRM container is stopped -------------------------

def test_fallback_when_container_stopped(monkeypatch, caplog):
    # Point at a dead port so OSRM is "stopped"; no redis so no cache.
    monkeypatch.setenv("OSRM_URL", "http://127.0.0.1:1")
    monkeypatch.delenv("REDIS_URL", raising=False)
    monkeypatch.setattr(routing, "_http_timeout", lambda: 0.2)
    _reset_redis_cache()

    with caplog.at_level("WARNING"):
        secs = routing.travel_time(A, B)

    expected = routing._fallback_seconds(A, B)
    assert secs == pytest.approx(expected)
    assert expected > 0
    assert any("osrm_fallback" in r.message for r in caplog.records)


def test_fallback_matrix_shape(monkeypatch):
    monkeypatch.setenv("OSRM_URL", "http://127.0.0.1:1")
    monkeypatch.delenv("REDIS_URL", raising=False)
    monkeypatch.setattr(routing, "_http_timeout", lambda: 0.2)
    _reset_redis_cache()

    m = routing.table([A, B], [A, B, A])
    assert len(m) == 2 and all(len(row) == 3 for row in m)
    assert m[0][0] == pytest.approx(0.0, abs=1e-6)  # A->A straight line is 0


# --- Redis cache (fake redis, OSRM mocked) ------------------------------------

class _FakeRedis:
    def __init__(self):
        self.store: dict[str, str] = {}

    def get(self, k):
        return self.store.get(k)

    def set(self, k, v, ex=None):
        self.store[k] = v


def test_table_uses_redis_cache(monkeypatch):
    fake = _FakeRedis()
    monkeypatch.setattr(routing, "_redis", lambda: fake)

    calls = {"n": 0}

    def fake_osrm(sources, destinations):
        calls["n"] += 1
        return [[42.0 for _ in destinations] for _ in sources]

    monkeypatch.setattr(routing, "_osrm_table", fake_osrm)

    first = routing.table([A], [B])
    second = routing.table([A], [B])
    assert first == second == [[42.0]]
    assert calls["n"] == 1  # second call served from cache
    assert len(fake.store) == 1


def test_cache_miss_on_different_points(monkeypatch):
    fake = _FakeRedis()
    monkeypatch.setattr(routing, "_redis", lambda: fake)
    calls = {"n": 0}
    monkeypatch.setattr(
        routing, "_osrm_table",
        lambda s, d: (calls.__setitem__("n", calls["n"] + 1)
                      or [[1.0 for _ in d] for _ in s]),
    )
    routing.table([A], [B])
    routing.table([B], [A])
    assert calls["n"] == 2


def test_empty_inputs():
    assert routing.table([], [B]) == []
    assert routing.table([A], []) == [[]]


# --- AC1 / AC2: need OSRM running ---------------------------------------------

@pytest.mark.skipif(not _osrm_up(), reason="OSRM not running (start with `make osrm-build && make up`)")
def test_matrix_25x25_under_1s(monkeypatch):
    monkeypatch.delenv("REDIS_URL", raising=False)  # measure OSRM, not cache
    _reset_redis_cache()
    # 25 points scattered across the Ahmedabad bbox.
    pts = [(22.95 + 0.006 * i, 72.50 + 0.006 * i) for i in range(25)]
    t0 = time.perf_counter()
    m = routing.table(pts, pts)
    elapsed = time.perf_counter() - t0
    assert len(m) == 25 and all(len(r) == 25 for r in m)
    assert elapsed < 1.0, f"25x25 table took {elapsed:.3f}s"


@pytest.mark.skipif(not _osrm_up(), reason="OSRM not running")
def test_handchecked_routes_plausible():
    # Road time between two ~4 km hubs: slower than straight-line-at-60, faster
    # than the walking-pace fallback. Exact values are in docs/osrm-routing.md.
    secs = routing.travel_time(A, B)
    straight_m = routing._haversine_m(A, B)
    assert secs > straight_m / (60_000 / 3600)  # not faster than 60 km/h straight
    assert secs < routing._fallback_seconds(A, B) * 1.5
