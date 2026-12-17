"""S5-DATA-00: delivery-time leg truth for the promise-ETA engine (SYNTHETIC-DATA.md s6).

The Sprint 3 order world already records 4 legs per order (pack, wait, travel,
handover) in data/processed/order_leg_times.parquet with noise, rain and festival
effects baked in. This script joins those legs with the order's hub and hour and
writes:
  - data/truth/eta_legs.parquet   the per-order leg truth (models NEVER read this)
  - data/truth/eta_baseline.parquet  mean total_min per hub x hour (the baseline to beat)

Run: .venv/Scripts/python data/generators/eta_legs.py
"""
from __future__ import annotations

from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parents[2]
PROC = ROOT / "data" / "processed"
TRUTH = ROOT / "data" / "truth"
LEGS = ["pack_min", "wait_min", "travel_min", "handover_min"]


def build() -> pd.DataFrame:
    legs = pd.read_parquet(PROC / "order_leg_times.parquet")
    orders = pd.read_parquet(PROC / "orders.parquet")[["id", "hub_id", "created_at"]]
    df = legs.merge(orders, left_on="order_id", right_on="id", how="inner").drop(columns=["id"])
    df["hour"] = pd.to_datetime(df["created_at"], utc=True).dt.hour
    # Guard: legs must sum to total (the world generator guarantees this).
    leg_sum = df[LEGS].sum(axis=1).round(3)
    bad = (leg_sum - df["total_min"].round(3)).abs() > 0.01
    if bad.any():
        raise ValueError(f"{int(bad.sum())} orders where legs do not sum to total_min")
    TRUTH.mkdir(parents=True, exist_ok=True)
    cols = ["order_id", "hub_id", "hour"] + LEGS + ["total_min", "data_source"]
    df[cols].to_parquet(TRUTH / "eta_legs.parquet", index=False)
    baseline = (df.groupby(["hub_id", "hour"])["total_min"].mean()
                .round(3).reset_index().rename(columns={"total_min": "baseline_min"}))
    baseline.to_parquet(TRUTH / "eta_baseline.parquet", index=False)
    return df


def main() -> None:
    df = build()
    print(f"eta_legs.parquet: {len(df)} orders, legs sum to total verified. "
          f"eta_baseline.parquet: {df['hub_id'].nunique()} hubs x 24 hours.")


if __name__ == "__main__":
    main()
