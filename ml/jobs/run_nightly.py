"""S3-ML-05: nightly ML job — refresh hotspots, write the 7-day demand forecast
and a per-4h staffing suggestion. Scheduled 02:00 IST (host cron or GitHub
Actions calling the admin trigger endpoint).

    .venv/Scripts/python ml/jobs/run_nightly.py --jobs hotspots,demand

Each job is isolated: one failing marks its ml_runs row 'failed', alerts the ops
channel and leaves the old forecast in place, while the other jobs still run.
The demand write is idempotent (replace by scope + ts_hour + model_version), so
running twice a day replaces rather than duplicates. Simulated data.
"""
from __future__ import annotations

import argparse
import json
import math
import sys
import time
from pathlib import Path

import numpy as np
import pandas as pd

ROOT = Path(__file__).resolve().parents[2]
for sub in ("hotspots", "forecast", "features"):
    sys.path.insert(0, str(ROOT / "ml" / sub))
from build_hotspots import hotspots_job, db_url  # noqa: E402
from lgbm_hourly import load as load_features, train_models, FEATS, _metrics as eval_metrics, HOLDOUT_DAYS  # noqa: E402
from build_hourly import calendar_features, synthetic_weather  # noqa: E402

MODEL_VERSION = "lgbm_hourly_v1"
HORIZON_H = 168
DEFAULT_COST = {"avg_cycle_minutes": 18, "drones_per_operator": 5, "utilisation": 0.7}


# ------------------------------------------------------------ demand job -----
def _future_frame(hist: pd.DataFrame) -> pd.DataFrame:
    origin = hist["ts_hour"].max()
    hours = pd.date_range(origin + pd.Timedelta(hours=1), periods=HORIZON_H, freq="h", tz="Asia/Kolkata")
    series = hist[["scope", "key", "scope_code", "key_code"]].drop_duplicates()
    orders = hist.set_index(["scope", "key", "ts_hour"])["orders"]
    last7 = hist[hist["ts_hour"] > origin - pd.Timedelta(days=7)].groupby(["scope", "key"])["orders"].mean()

    rows = []
    for s in series.itertuples():
        for ts in hours:
            # direct 7-day model: lag_168 = last week's same hour (all within history),
            # roll_7d = the series' trailing 7-day level. Both past-only.
            rows.append({"scope": s.scope, "key": s.key, "scope_code": s.scope_code,
                         "key_code": s.key_code, "ts_hour": ts,
                         "orders_lag_168": orders.get((s.scope, s.key, ts - pd.Timedelta(hours=168)), np.nan),
                         "orders_roll_mean_7d": last7.get((s.scope, s.key), np.nan)})
    f = pd.DataFrame(rows)
    f = pd.concat([f, calendar_features(f["ts_hour"])], axis=1)
    wx = synthetic_weather(pd.DatetimeIndex(hours))  # climatology for the forecast window
    return f.merge(wx.drop(columns="weather_source"), on="ts_hour", how="left")


def _write_forecast(conn, f: pd.DataFrame) -> None:
    with conn.cursor() as cur:
        # idempotent: replace this model_version's rows in the forecast window
        cur.execute('DELETE FROM demand_forecast WHERE "modelVersion"=%s AND "tsHour" >= %s',
                    (MODEL_VERSION, f["ts_hour"].min().to_pydatetime()))
        cur.executemany(
            'INSERT INTO demand_forecast (scope,"hubId","tsHour",predicted,lower,upper,"modelVersion","generatedAt")'
            " VALUES (%s,%s,%s,%s,%s,%s,%s,now())",
            [(r.scope, (None if r.scope == "city" else r.key), r.ts_hour.to_pydatetime(),
              float(r.predicted), float(r.lower), float(r.upper), MODEL_VERSION) for r in f.itertuples()])


def _cost_assumptions(conn) -> dict:
    with conn.cursor() as cur:
        cur.execute("SELECT value FROM settings WHERE key='cost_assumptions'")
        row = cur.fetchone()
        if row:
            return {**DEFAULT_COST, **row[0]}
        cur.execute('INSERT INTO settings (key,value,"updatedAt") VALUES (%s,%s,now()) ON CONFLICT (key) DO NOTHING',
                    ("cost_assumptions", json.dumps(DEFAULT_COST)))
    return DEFAULT_COST


def _staffing(f: pd.DataFrame, cost: dict) -> dict:
    """suggested drones/operators per 4-hour block, from forecast orders."""
    cyc, dpo, util = cost["avg_cycle_minutes"], cost["drones_per_operator"], cost["utilisation"]
    f = f.copy()
    f["block"] = f["ts_hour"].dt.floor("4h")
    out: dict[str, list] = {}
    for (scope, key, block), g in f.groupby(["scope", "key", "block"]):
        orders = float(g["predicted"].sum())
        drones = math.ceil(orders * cyc / 60 / 4 / util)
        out.setdefault(f"{scope}:{key}", []).append({
            "block_start": block.isoformat(), "orders": round(orders, 1),
            "drones": drones, "operators": math.ceil(drones / dpo)})
    return out


def demand_job(conn) -> dict:
    hist = load_features()
    # Hold out the last 14 days to score the model (for the insights API), then
    # use that same model to forecast the future — a 7-day-ahead direct model is
    # barely affected by the held-out fortnight.
    hi = hist["ts_hour"].max()
    split = hi - pd.Timedelta(days=HOLDOUT_DAYS)
    tr, te = hist[hist["ts_hour"] < split], hist[hist["ts_hour"] >= split]
    point, lo, up = train_models(tr)
    mm, bm = eval_metrics(te["orders"].to_numpy(), np.clip(point.predict(te[FEATS]), 0, None)), eval_metrics(te["orders"].to_numpy(), te["baseline"].to_numpy())
    evaluation = {"mae": mm["mae"], "mape": mm["mape"], "baseline_mae": bm["mae"], "baseline_mape": bm["mape"],
                  "eval_window": f"{split.date()}..{hi.date()}"}

    f = _future_frame(hist)
    f["predicted"] = np.clip(point.predict(f[FEATS]), 0, None)
    f["lower"] = np.clip(lo.predict(f[FEATS]), 0, None)
    f["upper"] = np.maximum(np.clip(up.predict(f[FEATS]), 0, None), f["lower"])
    _write_forecast(conn, f)
    staffing = _staffing(f, _cost_assumptions(conn))
    return {"model_version": MODEL_VERSION, "horizon_h": HORIZON_H, "rows": len(f),
            "series": int(f.groupby(["scope", "key"]).ngroups),
            "origin": hist["ts_hour"].max().isoformat(), "eval": evaluation, "staffing": staffing}


JOBS = {"hotspots": lambda conn: hotspots_job(conn), "demand": demand_job}


# ------------------------------------------------------------ orchestrate ----
def _alert_ops(job: str, err: Exception) -> None:
    try:
        import os
        import redis
        r = redis.from_url(os.getenv("REDIS_URL", "redis://localhost:6379"))
        r.publish("ws_events", json.dumps({"from": "ml-nightly", "channel": "ops", "message": {
            "type": "alert", "level": "error", "code": "ML_JOB_FAILED",
            "message": f"nightly job '{job}' failed: {str(err)[:200]}"}}))
    except Exception:  # noqa: BLE001 — alerting is best-effort
        pass


def run(jobs: list[str], conn, registry: dict | None = None) -> dict:
    registry = registry or JOBS
    results = {}
    for job in jobs:
        fn = registry.get(job)
        if fn is None:
            print(f"unknown job '{job}', skipping", file=sys.stderr)
            continue
        with conn.cursor() as cur:
            cur.execute('INSERT INTO ml_runs (job,status,"startedAt") VALUES (%s,\'running\',now()) RETURNING id', (job,))
            rid = cur.fetchone()[0]
        conn.commit()
        try:
            m = fn(conn)
            with conn.cursor() as cur:
                cur.execute('UPDATE ml_runs SET status=\'done\',"finishedAt"=now(),metrics=%s,"modelVersion"=%s WHERE id=%s',
                            (json.dumps(m), m.get("model_version"), rid))
            conn.commit()
            results[job] = "done"
        except Exception as e:  # noqa: BLE001 — isolate jobs: one failure must not stop the rest
            conn.rollback()
            with conn.cursor() as cur:
                cur.execute('UPDATE ml_runs SET status=\'failed\',"finishedAt"=now(),metrics=%s WHERE id=%s',
                            (json.dumps({"error": str(e)[:500]}), rid))
            conn.commit()
            _alert_ops(job, e)
            print(f"job '{job}' FAILED: {e}", file=sys.stderr)
            results[job] = "failed"
    return results


def main() -> None:
    import psycopg2
    ap = argparse.ArgumentParser()
    ap.add_argument("--jobs", default="hotspots,demand")
    jobs = [j.strip() for j in ap.parse_args().jobs.split(",") if j.strip()]
    t0 = time.time()
    with psycopg2.connect(db_url()) as conn:
        results = run(jobs, conn)
    print(f"nightly done in {time.time() - t0:.1f}s: {results}")
    if any(v == "failed" for v in results.values()):
        sys.exit(1)


if __name__ == "__main__":
    main()
