# ml/

Notebooks and nightly ML jobs. Empty for now — real work starts in Sprint 3 (feature tables, hotspots, peak-time forecast) and Sprint 4+ (SKU demand, routing).

The ML **service** (FastAPI, called by the Node API) lives in [`../services/ml`](../services/ml). This folder is for offline/batch code only.

Install batch deps into the repo `.venv`: `.venv/Scripts/python -m pip install -r ml/requirements-ml.txt`.

## Feature tables (S3-ML-01)

`ml/features/build_hourly.py` reads orders **straight from Postgres** (so real and
simulated orders share one path), buckets them into hourly demand per city / hub /
H3 cell, fills missing hours with 0, and writes `data/features/hourly.parquet`.
Runs the full history in ~1 s (budget: 3 min). Rebuild with:

```
.venv/Scripts/python ml/features/build_hourly.py
```

One row = one (scope, key, ts_hour). Columns:

| Column | Meaning |
| --- | --- |
| `scope` | `city` \| `hub` \| `cell` |
| `key` | `ahmedabad` (city), `hub_id` (hub), or H3 index at res 8 (cell) |
| `ts_hour` | hour bucket, **IST**, tz-aware |
| `orders` | **target** — orders placed in that hour (0 when none) |
| `hour`, `dow`, `is_weekend`, `month` | calendar parts of `ts_hour` |
| `is_holiday` | Gujarat public holiday (`ml/config/holidays.csv`) |
| `is_navratri`, `is_diwali_week`, `is_uttarayan` | festival windows (approximate — verify each year) |
| `temperature_2m`, `precipitation`, `wind_speed_10m`, `wind_gusts_10m` | Open-Meteo hourly at (23.0225, 72.5714), cached to `data/raw/weather_hourly.parquet` |
| `weather_source` | `open-meteo` or `synthetic` (climatology fallback when the API is unreachable) |
| `orders_lag_1`, `orders_lag_24`, `orders_lag_168` | demand 1 h / 1 d / 1 w earlier |
| `orders_roll_mean_24h`, `orders_roll_mean_7d` | mean of the **past** 24 h / 7 d (current hour excluded) |

All lag/rolling features are past-only (shifted before rolling); `ml/tests/test_build_hourly.py` proves changing a target hour never alters an earlier feature. **Simulated data.**

## Nightly job (S3-ML-05)

`ml/jobs/run_nightly.py --jobs hotspots,demand` refreshes the hotspot tables and
writes the next 7 days of `demand_forecast` (city + each hub, hourly, with 80%
interval) plus a per-4h staffing suggestion in the run's `ml_runs.metrics`. Each
job is isolated — one failing marks its `ml_runs` row `failed`, alerts the `ops`
channel and leaves the old forecast in place, while the others still run. The
demand write is idempotent (replace by scope + ts_hour + model_version), so a
re-run replaces rather than duplicates.

Schedule it at **02:00 IST** with a host cron line:

```
30 20 * * *  cd /path/to/skydrop && .venv/bin/python ml/jobs/run_nightly.py --jobs hotspots,demand   # 20:30 UTC = 02:00 IST
```

The dashboard "Run now" button (S3x-11) calls **`POST /api/v1/ml/runs`** (admin
only; body `{ "jobs": ["hotspots","demand"] }`), which triggers the same CLI.
