"""S3-ML-03: peak-time baseline forecast + evaluation method.

Baseline = average orders for the same weekday & hour over the trailing 8 weeks
(past-only). Evaluated on a 14-day holdout and a 4-fold rolling-origin backtest
(7-day folds). Deterministic, so the numbers reproduce exactly.

    .venv/Scripts/python ml/forecast/baseline.py
    -> ml/reports/peak_baseline.json
       ml/reports/peak_baseline_holdout.png
"""
from __future__ import annotations

import json
from pathlib import Path

import numpy as np
import pandas as pd

ROOT = Path(__file__).resolve().parents[2]
FEATURES = ROOT / "data" / "features" / "hourly.parquet"
REPORTS = ROOT / "ml" / "reports"


def city_series() -> pd.DataFrame:
    if not FEATURES.exists():
        raise SystemExit("run ml/features/build_hourly.py first")
    df = pd.read_parquet(FEATURES)
    return df[df["scope"] == "city"].sort_values("ts_hour").reset_index(drop=True)


def baseline_forecast(df: pd.DataFrame) -> pd.Series:
    """Mean of the previous up-to-8 same-weekday-hour values (trailing, no leak)."""
    g = df.groupby([df["ts_hour"].dt.day_of_week, df["ts_hour"].dt.hour])["orders"]
    return g.transform(lambda s: s.shift(1).rolling(8, min_periods=1).mean())


def metrics(y: np.ndarray, yhat: np.ndarray) -> dict:
    err = np.abs(y - yhat)
    nz = y >= 1  # MAPE only where there was real demand
    return {
        "mae": round(float(err.mean()), 4),
        "mape": round(float((err[nz] / y[nz]).mean() * 100), 2),
        "wape": round(float(err.sum() / y.sum() * 100), 2),
        "n": int(len(y)),
    }


def evaluate() -> dict:
    df = city_series()
    df["pred"] = baseline_forecast(df)
    df = df.dropna(subset=["pred"])  # first 8 weeks have no trailing history
    hi = df["ts_hour"].max()

    holdout = df[df["ts_hour"] >= hi - pd.Timedelta(days=14)]
    folds = []
    for i in range(4):  # rolling origin: four 7-day folds ending at hi
        end = hi - pd.Timedelta(days=7 * i)
        start = end - pd.Timedelta(days=7)
        f = df[(df["ts_hour"] >= start) & (df["ts_hour"] < end)]
        folds.append({"from": start.date().isoformat(), **metrics(f["orders"].to_numpy(), f["pred"].to_numpy())})

    hm = metrics(holdout["orders"].to_numpy(), holdout["pred"].to_numpy())
    bt_mean = {k: round(float(np.mean([f[k] for f in folds])), 4) for k in ("mae", "mape", "wape")}
    report = {
        "model": "same-weekday-hour mean, trailing 8 weeks",
        "holdout_14d": hm,
        "backtest_4x7d": {"folds": folds, "mean": bt_mean},
        "data_source": "simulated",
    }
    # If the baseline is already near-perfect the synthetic world is too regular.
    report["too_regular"] = hm["mape"] < 10
    if report["too_regular"]:
        report["action"] = "baseline MAPE < 10% — raise demand noise in data/config/generator.yaml (not in the model)"
    save_plot(holdout)
    return report


def save_plot(holdout: pd.DataFrame) -> None:
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt
    fig, ax = plt.subplots(figsize=(12, 4))
    ax.plot(holdout["ts_hour"], holdout["orders"], label="actual", color="#1C1C1C", lw=1)
    ax.plot(holdout["ts_hour"], holdout["pred"], label="baseline", color="#E8A500", lw=1.5)
    ax.set_title("Peak-time baseline vs actual — 14-day holdout (Simulated data)")
    ax.set_ylabel("orders / hour"); ax.legend(); fig.tight_layout()
    REPORTS.mkdir(parents=True, exist_ok=True)
    fig.savefig(REPORTS / "peak_baseline_holdout.png", dpi=110); plt.close(fig)


def main() -> None:
    report = evaluate()
    REPORTS.mkdir(parents=True, exist_ok=True)
    (REPORTS / "peak_baseline.json").write_text(json.dumps(report, indent=2), encoding="utf-8")
    h = report["holdout_14d"]
    print(f"holdout MAE {h['mae']}  MAPE {h['mape']}%  WAPE {h['wape']}%  (n={h['n']})")
    print("backtest mean:", report["backtest_4x7d"]["mean"])
    if report["too_regular"]:
        print("NOTE:", report["action"])


if __name__ == "__main__":
    main()
