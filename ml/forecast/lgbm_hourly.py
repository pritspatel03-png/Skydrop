"""S3-ML-04: LightGBM hourly demand forecast (city + hubs) with intervals.

One global Poisson model over the S3-ML-01 features, scope/key as features. A
*direct* 7-day model: it uses only features known a week ahead (calendar, weather,
lag_168, roll_mean_7d), so forecasting 7 days out needs no recursion and builds up
no error. Two extra quantile models (alpha 0.1 / 0.9) give the 80% interval.

    .venv/Scripts/python ml/forecast/lgbm_hourly.py
    -> ml/models/lgbm_hourly_v1.txt  (+ _lower/_upper)
       ml/reports/lgbm_hourly.json
       ml/reports/lgbm_vs_baseline.png
"""
from __future__ import annotations

import json
from pathlib import Path

import lightgbm as lgb
import numpy as np
import pandas as pd

ROOT = Path(__file__).resolve().parents[2]
FEATURES = ROOT / "data" / "features" / "hourly.parquet"
MODELS = ROOT / "ml" / "models"
REPORTS = ROOT / "ml" / "reports"
HOLDOUT_DAYS = 14

# Only features available 7 days ahead (direct forecast — no lag_1/lag_24).
FEATS = ["hour", "dow", "is_weekend", "month", "is_holiday", "is_navratri",
         "is_diwali_week", "is_uttarayan", "temperature_2m", "precipitation",
         "wind_speed_10m", "wind_gusts_10m", "orders_lag_168", "orders_roll_mean_7d",
         "scope_code", "key_code"]
CAT = ["scope_code", "key_code"]


def load() -> pd.DataFrame:
    if not FEATURES.exists():
        raise SystemExit("run ml/features/build_hourly.py first")
    df = pd.read_parquet(FEATURES)
    df = df[df["scope"].isin(["city", "hub"])].sort_values("ts_hour").reset_index(drop=True)
    df["scope_code"] = (df["scope"] == "hub").astype(int)
    df["key_code"] = df["key"].astype("category").cat.codes
    # same-weekday-hour trailing-8-week baseline, per series, for comparison
    g = df.groupby(["scope", "key", df["ts_hour"].dt.day_of_week, df["ts_hour"].dt.hour])["orders"]
    df["baseline"] = g.transform(lambda s: s.shift(1).rolling(8, min_periods=1).mean())
    return df.dropna(subset=["orders_lag_168", "orders_roll_mean_7d", "baseline"])


def _metrics(y, p):
    err = np.abs(y - p)
    nz = y >= 1
    return {"mae": round(float(err.mean()), 4), "mape": round(float((err[nz] / y[nz]).mean() * 100), 2)}


def train_quantile(tr, alpha):
    m = lgb.LGBMRegressor(objective="quantile", alpha=alpha, n_estimators=400,
                          learning_rate=0.05, num_leaves=31, min_child_samples=40, verbose=-1)
    m.fit(tr[FEATS], tr["orders"], categorical_feature=CAT)
    return m


def train_models(tr):
    """Point (Poisson) + 0.1/0.9 quantile models. Reused by the nightly job."""
    point = lgb.LGBMRegressor(objective="poisson", n_estimators=600, learning_rate=0.05,
                              num_leaves=31, min_child_samples=40, verbose=-1)
    point.fit(tr[FEATS], tr["orders"], categorical_feature=CAT)
    return point, train_quantile(tr, 0.1), train_quantile(tr, 0.9)


def main() -> None:
    df = load()
    hi = df["ts_hour"].max()
    split = hi - pd.Timedelta(days=HOLDOUT_DAYS)
    tr, te = df[df["ts_hour"] < split], df[df["ts_hour"] >= split]

    point, lo, up = train_models(tr)

    y = te["orders"].to_numpy()
    pred = np.clip(point.predict(te[FEATS]), 0, None)
    lower = np.clip(lo.predict(te[FEATS]), 0, None)
    upper = np.clip(up.predict(te[FEATS]), 0, None)
    upper = np.maximum(upper, lower)

    model_m, base_m = _metrics(y, pred), _metrics(y, te["baseline"].to_numpy())
    improve = round((base_m["mae"] - model_m["mae"]) / base_m["mae"] * 100, 1)
    coverage = round(float(((y >= lower) & (y <= upper)).mean() * 100), 1)
    keep = "model" if improve >= 10 else "baseline"

    MODELS.mkdir(parents=True, exist_ok=True)
    point.booster_.save_model(str(MODELS / "lgbm_hourly_v1.txt"))
    lo.booster_.save_model(str(MODELS / "lgbm_hourly_v1_lower.txt"))
    up.booster_.save_model(str(MODELS / "lgbm_hourly_v1_upper.txt"))

    report = {
        "model": "LightGBM poisson, direct 7-day (lag_168 + roll_7d + calendar + weather)",
        "eval_window": {"from": split.date().isoformat(), "to": hi.date().isoformat(), "days": HOLDOUT_DAYS},
        "mae": model_m["mae"], "mape": model_m["mape"],
        "baseline_mae": base_m["mae"], "baseline_mape": base_m["mape"],
        "mae_improvement_pct": improve, "interval_coverage_80_pct": coverage,
        "kept": keep,
        "note": ("model beats baseline by >=10% MAE" if keep == "model"
                 else f"baseline kept: model improved MAE by only {improve}% (<10%)"),
        "prophet": "not run (optional; heavy install) — LightGBM is the shipped model",
        "data_source": "simulated",
    }
    (REPORTS / "lgbm_hourly.json").write_text(json.dumps(report, indent=2), encoding="utf-8")
    save_plot(te, pred, lower, upper)
    print(f"model MAE {model_m['mae']} vs baseline {base_m['mae']}  (+{improve}%)  "
          f"coverage {coverage}%  -> keep {keep}")


def save_plot(te, pred, lower, upper):
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt
    c = te[te["scope"] == "city"].copy()
    c["pred"], c["lo"], c["up"] = pred[te["scope"].to_numpy() == "city"], lower[te["scope"].to_numpy() == "city"], upper[te["scope"].to_numpy() == "city"]
    fig, ax = plt.subplots(figsize=(12, 4))
    ax.fill_between(c["ts_hour"], c["lo"], c["up"], color="#E8A500", alpha=0.25, label="80% interval")
    ax.plot(c["ts_hour"], c["orders"], color="#1C1C1C", lw=1, label="actual")
    ax.plot(c["ts_hour"], c["pred"], color="#E8A500", lw=1.5, label="LightGBM")
    ax.set_title("LightGBM hourly demand — city holdout (Simulated data)")
    ax.set_ylabel("orders / hour"); ax.legend(); fig.tight_layout()
    REPORTS.mkdir(parents=True, exist_ok=True)
    fig.savefig(REPORTS / "lgbm_vs_baseline.png", dpi=110); plt.close(fig)


if __name__ == "__main__":
    main()
