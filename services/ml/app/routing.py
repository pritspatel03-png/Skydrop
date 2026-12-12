"""Road routing for rider (two-wheeler) travel times via self-hosted OSRM.

OSRM serves the ``car`` profile as a proxy for delivery two-wheelers (S3-ML-07):
scooters follow the road network and keep roughly to car speeds in city traffic,
which is far closer to reality than the bicycle profile.

Public API:
  - ``travel_time(a, b)`` -> seconds between two ``(lat, lng)`` points.
  - ``table(sources, destinations)`` -> matrix of seconds, rows = sources.

Both cache in Redis when it is reachable, and fall back to a haversine estimate
(straight line x 1.4, 20 km/h) when OSRM is down. Every fallback is logged.
Durations are seconds; points are ``(lat, lng)`` as everywhere else in the repo
(OSRM itself takes ``lng,lat``, handled internally).
"""

from __future__ import annotations

import hashlib
import json
import logging
import math
import os
import urllib.error
import urllib.request

logger = logging.getLogger("skydrop.ml.routing")

Point = tuple[float, float]  # (lat, lng)

# Fallback: straight-line distance x road factor, at a flat city speed.
_ROAD_FACTOR = 1.4
_FALLBACK_SPEED_MPS = 20_000 / 3600  # 20 km/h
_EARTH_R = 6_371_000.0

_CACHE_TTL_S = 24 * 3600


def _osrm_url() -> str:
    return os.environ.get("OSRM_URL", "http://localhost:5000").rstrip("/")


def _http_timeout() -> float:
    return float(os.environ.get("OSRM_TIMEOUT_S", "2.0"))


def _haversine_m(a: Point, b: Point) -> float:
    (lat1, lng1), (lat2, lng2) = a, b
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dphi = math.radians(lat2 - lat1)
    dlmb = math.radians(lng2 - lng1)
    h = math.sin(dphi / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dlmb / 2) ** 2
    return 2 * _EARTH_R * math.asin(math.sqrt(h))


def _fallback_seconds(a: Point, b: Point) -> float:
    return _haversine_m(a, b) * _ROAD_FACTOR / _FALLBACK_SPEED_MPS


# --- Redis cache (optional: silently disabled if redis missing/unreachable) ---

_redis_client = None
_redis_ready = False


def _redis():
    global _redis_client, _redis_ready
    if _redis_ready:
        return _redis_client
    _redis_ready = True
    url = os.environ.get("REDIS_URL")
    if not url:
        return None
    try:
        import redis  # type: ignore

        client = redis.Redis.from_url(url, socket_connect_timeout=0.5, socket_timeout=0.5)
        client.ping()
        _redis_client = client
    except Exception as exc:  # pragma: no cover - depends on local redis
        logger.info("routing cache disabled (redis unavailable: %s)", exc)
        _redis_client = None
    return _redis_client


def _cache_key(sources: list[Point], destinations: list[Point]) -> str:
    payload = json.dumps(
        [[[round(c, 5) for c in p] for p in sources],
         [[round(c, 5) for c in p] for p in destinations]],
        separators=(",", ":"),
    )
    return "osrm:table:car:" + hashlib.sha1(payload.encode()).hexdigest()


# --- OSRM ---

def _osrm_table(sources: list[Point], destinations: list[Point]) -> list[list[float]]:
    """Call OSRM /table. Raises urllib.error.URLError when OSRM is unreachable."""
    coords = sources + destinations
    coord_str = ";".join(f"{lng},{lat}" for (lat, lng) in coords)
    src_idx = ";".join(str(i) for i in range(len(sources)))
    dst_idx = ";".join(str(i) for i in range(len(sources), len(coords)))
    url = (
        f"{_osrm_url()}/table/v1/car/{coord_str}"
        f"?sources={src_idx}&destinations={dst_idx}&annotations=duration"
    )
    with urllib.request.urlopen(url, timeout=_http_timeout()) as resp:  # noqa: S310 (fixed host)
        body = json.loads(resp.read())
    if body.get("code") != "Ok":
        raise urllib.error.URLError(f"OSRM table code={body.get('code')}")
    # OSRM returns null for unroutable pairs; fall back per cell.
    durations = body["durations"]
    return [
        [
            float(d) if d is not None else _fallback_seconds(sources[i], destinations[j])
            for j, d in enumerate(row)
        ]
        for i, row in enumerate(durations)
    ]


def table(sources: list[Point], destinations: list[Point]) -> list[list[float]]:
    """Travel-time matrix in seconds; rows are sources, columns destinations."""
    if not sources or not destinations:
        return [[] for _ in sources]

    cache = _redis()
    key = _cache_key(sources, destinations) if cache else None
    if cache and key:
        try:
            hit = cache.get(key)
            if hit is not None:
                return json.loads(hit)
        except Exception as exc:  # pragma: no cover
            logger.info("routing cache read failed: %s", exc)

    try:
        matrix = _osrm_table(sources, destinations)
    except (urllib.error.URLError, OSError, ValueError, KeyError) as exc:
        logger.warning(
            "osrm_fallback: OSRM unreachable (%s), using haversine estimate for %dx%d matrix",
            exc, len(sources), len(destinations),
        )
        matrix = [[_fallback_seconds(a, b) for b in destinations] for a in sources]

    if cache and key:
        try:
            cache.set(key, json.dumps(matrix), ex=_CACHE_TTL_S)
        except Exception as exc:  # pragma: no cover
            logger.info("routing cache write failed: %s", exc)
    return matrix


def travel_time(a: Point, b: Point) -> float:
    """Seconds from a to b for a rider (two-wheeler), 0 when a == b."""
    return table([a], [b])[0][0]
