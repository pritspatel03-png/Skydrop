"""S3-ML-05: nightly orchestration — job isolation and staffing maths."""
import sys
from pathlib import Path

import pandas as pd
import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "jobs"))
from run_nightly import run, _staffing, db_url, DEFAULT_COST  # noqa: E402


def _conn():
    import psycopg2
    try:
        return psycopg2.connect(db_url())
    except Exception:
        pytest.skip("no database")


def test_one_job_failure_does_not_stop_the_others():
    conn = _conn()
    with conn.cursor() as cur:
        cur.execute("SELECT COALESCE(max(id),0) FROM ml_runs")
        before = cur.fetchone()[0]
    def boom(_c):
        raise RuntimeError("boom")
    registry = {"hotspots": boom, "demand": lambda _c: {"model_version": "test", "ok": 1}}
    results = run(["hotspots", "demand"], conn, registry)
    assert results == {"hotspots": "failed", "demand": "done"}  # second job still ran
    with conn.cursor() as cur:
        cur.execute("SELECT job,status FROM ml_runs WHERE id>%s ORDER BY id", (before,))
        rows = cur.fetchall()
        cur.execute("DELETE FROM ml_runs WHERE id>%s", (before,))  # clean the test's log rows
    conn.commit()
    assert ("hotspots", "failed") in rows and ("demand", "done") in rows


def test_staffing_formula():
    # 40 forecast orders in one 4h block, default cost (18 min cycle, 0.7 util, 5/op)
    f = pd.DataFrame({
        "scope": ["city"] * 4, "key": ["ahmedabad"] * 4,
        "ts_hour": pd.date_range("2026-12-01", periods=4, freq="h", tz="Asia/Kolkata"),
        "predicted": [10, 10, 10, 10],
    })
    out = _staffing(f, DEFAULT_COST)
    block = out["city:ahmedabad"][0]
    assert block["orders"] == 40.0
    # ceil(40 * 18 / 60 / 4 / 0.7) = ceil(4.29) = 5 drones; ceil(5/5) = 1 operator
    assert block["drones"] == 5 and block["operators"] == 1
