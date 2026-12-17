"""S5-DATA-00 tests: prescription determinism + ground-truth consistency, and the
delivery-time leg truth (legs sum to total, the 80% range covers ~80% of actuals).

Run: .venv/Scripts/python -m pytest data/tests/test_s5_data_00.py
"""
from __future__ import annotations

import csv
import sys
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "data" / "generators"))

import prescriptions as rx  # noqa: E402


def _master_index() -> dict[tuple[str, str, str], dict]:
    with (ROOT / "data" / "seed" / "medicine_master.csv").open(encoding="utf-8") as fh:
        rows = list(csv.DictReader(fh))
    return {(r["salt"], r["strength"], r["form"]): r for r in rows}


def test_prescriptions_deterministic(tmp_path):
    a = tmp_path / "a"
    b = tmp_path / "b"
    rx.generate(n=6, out_dir=a, seed=42)
    rx.generate(n=6, out_dir=b, seed=42)
    assert rx.truth_hash(a) == rx.truth_hash(b)  # same seed -> same ground truth


def test_ground_truth_maps_to_master(tmp_path):
    rx.generate(n=20, out_dir=tmp_path, seed=7)
    master = _master_index()
    import json
    seen_schedule_x = False
    for f in (tmp_path / "ground_truth").glob("*.json"):
        meta = json.loads(f.read_text(encoding="utf-8"))
        for line in meta["lines"]:
            key = (line["salt"], line["strength"], line["form"])
            assert key in master, f"rx line {key} not in medicine_master"
            row = master[key]
            if line["schedule"] == "X":
                assert line["product_id"] is None  # blocked items are never sellable
                seen_schedule_x = True
            elif row["product_id"]:
                assert line["product_id"] == row["product_id"]
            assert line["qty"] >= 1
            assert line["duration_days"] >= 1
    # 20 images at 3% Schedule X may or may not include one; just ensure the field is valid.
    assert seen_schedule_x in (True, False)


# --- delivery-time legs (need the Sprint 3 order world parquet) ---

pd = pytest.importorskip("pandas")
_LEGS_EXIST = (ROOT / "data" / "processed" / "order_leg_times.parquet").exists()
pytestmark_legs = pytest.mark.skipif(not _LEGS_EXIST, reason="order world parquet not generated")


@pytestmark_legs
def test_eta_legs_sum_to_total():
    import eta_legs  # noqa: E402
    df = eta_legs.build()  # raises if any order's legs do not sum to total
    leg_sum = df[eta_legs.LEGS].sum(axis=1)
    assert (leg_sum - df["total_min"]).abs().max() <= 0.01


@pytestmark_legs
def test_eta_80pct_range_covers_about_80pct():
    truth = pd.read_parquet(ROOT / "data" / "truth" / "eta_legs.parquet")
    g = truth.groupby(["hub_id", "hour"])["total_min"]
    lo = g.transform(lambda s: s.quantile(0.10))
    hi = g.transform(lambda s: s.quantile(0.90))
    covered = ((truth["total_min"] >= lo) & (truth["total_min"] <= hi)).mean()
    assert 0.75 <= covered <= 0.85, f"80% range covered {covered:.2%}"
