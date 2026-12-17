from pathlib import Path
import json
import time
import sys

import lightgbm as lgb
import numpy as np
import pandas as pd

root = Path(__file__).resolve().parents[1]
out = root / "services/ml/app"
sys.path.insert(0, str(out))
from eta import predict, LEGS

data = root / "data/processed"
orders = pd.read_parquet(data / "orders.parquet")
legs = pd.read_parquet(data / "order_leg_times.parquet")
counts = pd.read_parquet(data / "order_items.parquet").groupby("order_id").qty.sum()
hubs = pd.read_csv(root / "data/seed/hubs.csv").set_index("id")
drops = pd.read_csv(root / "data/seed/drop_points.csv").set_index("id")
df = orders.merge(legs, left_on="id", right_on="order_id")
ts = pd.to_datetime(df.created_at, utc=True)
df["hour"] = ts.dt.hour
df["weekday"] = ts.dt.day_of_week
df["items_count"] = df.id.map(counts).fillna(1)
lat = df.drop_point_id.map(drops.lat)
lng = df.drop_point_id.map(drops.lng)
df["distance_km"] = np.hypot(
    (lat - df.hub_id.map(hubs.lat)) * 111, (lng - df.hub_id.map(hubs.lng)) * 102
)
end = ts.max().normalize() + pd.Timedelta(days=1)
test = ts >= end - pd.Timedelta(days=14)
train = ts < end - pd.Timedelta(days=28)
cal = ~(train | test)
x = df[["items_count", "distance_km", "hour", "weekday"]]
pred = np.zeros(len(df))
errors = {}
leg_errors = {}
for leg in LEGS:
    model = lgb.LGBMRegressor(n_estimators=55, num_leaves=12, n_jobs=2, verbosity=-1)
    model.fit(x[train], df.loc[train, leg])
    model.booster_.save_model(str(out / (leg + ".txt")))
    y = model.predict(x)
    leg_errors[leg] = abs(df.loc[test, leg] - y[test]).round(4)
    errors[leg] = round(float(abs(df.loc[test, leg] - y[test]).mean()), 3)
    pred += y
residual = df.total_min - pred
radius = float(abs(residual[cal]).quantile(0.8))
(out / "eta.json").write_text(json.dumps({"radius": radius}))
base = df[train].groupby(["hub_id", "hour"]).total_min.mean()
baseline = (
    df[test]
    .join(base.rename("avg"), on=["hub_id", "hour"])
    .avg.fillna(df[train].total_min.mean())
)
history = df.loc[test, ["order_id", "total_min"]].copy()
history["hub_id"] = df.loc[test, "hub_id"]
history["date"] = ts[test].dt.tz_convert("Asia/Kolkata").dt.strftime("%Y-%m-%d")
history["p50"] = pred[test].round(3)
history["p10"] = (pred[test] - radius).clip(0).round(3)
history["p90"] = (pred[test] + radius).round(3)
history["baseline"] = baseline.round(3)
for leg, values in leg_errors.items():
    history[leg] = values
history.set_index("order_id").to_json(
    root / "services/api/prisma/eta-holdout.json", orient="index"
)
batch = [
    dict(order_id=str(i), items_count=3, distance_km=4, ts="2026-06-01T12:00:00Z")
    for i in range(100)
]
predict(batch)
start = time.perf_counter()
predict(batch)
ms = (time.perf_counter() - start) * 1000
report = f"""# ETA legs v1

Run `python ml/train_eta.py` from the repository root to reproduce the four LightGBM regressors.
Synthetic rider orders only. The final 14 days ({test.sum()} orders) were held out after 14 days of conformal calibration.
The models use item count, straight-line distance, UTC hour and weekday.
Queue snapshots, aircraft availability and weather were unavailable in the order table.
Use the drone fallback until drone leg data exists.

| Metric | Result |
| --- | ---: |
| Total MAE | {abs(residual[test]).mean():.2f} min |
| Hub-hour training mean MAE | {abs(df.loc[test, "total_min"] - baseline).mean():.2f} min |
| Interval coverage | {(abs(residual[test]) <= radius).mean() * 100:.1f}% |
| Before upper bound | {(residual[test] <= radius).mean() * 100:.1f}% |
| Warm batch of 100 including contributions | {ms:.1f} ms |

Leg MAE in minutes was {errors}. Repeated predictions per trip were unavailable for jump measurement.
"""
(root / "docs/model-card-eta.md").write_text(report)
print(report)
