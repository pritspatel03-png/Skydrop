"""S9-ML-01: rental demand baseline and late-return risk, on synthetic data.

Demand: average weekly bookings plus date searches that found nothing free. Suggestions
only; a person buys. Late risk: a small logistic model against "same reminders for
everyone". It never changes a price, a deposit or who may rent. SOS has no model.

Run after `npm run seed`:  python ml/jobs/rent_demand.py
"""

from __future__ import annotations

import argparse
import csv
from collections import Counter
from datetime import date
from pathlib import Path

import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score

ROOT = Path(__file__).resolve().parents[2]


def load(path: Path) -> list[dict]:
    with path.open(encoding="utf-8") as f:
        return sorted(csv.DictReader(f), key=lambda r: r["from"])


def weekly_demand(rows: list[dict], misses: dict[str, int] | None = None) -> dict[str, float]:
    kept = [r for r in rows if r["status"] != "cancelled"]
    days = [date.fromisoformat(r["from"]) for r in kept]
    weeks = max(1.0, ((max(days) - min(days)).days + 1) / 7)
    counts = Counter(r["item_id"] for r in kept)
    counts.update(misses or {})
    return {item: round(n / weeks, 2) for item, n in sorted(counts.items())}


def features(rows: list[dict], items: list[str]) -> np.ndarray:
    return np.array([
        [int(r["days"]) / 28, date.fromisoformat(r["to"]).weekday() >= 5, *[r["item_id"] == i for i in items]]
        for r in rows
    ], dtype=float)


def late_report(rows: list[dict]) -> dict:
    kept = [r for r in rows if r["status"] != "cancelled"]
    cut = int(len(kept) * 0.75)  # split by time: learn on the past, test on what came after
    train, test = kept[:cut], kept[cut:]
    items = sorted({r["item_id"] for r in kept})
    y_train = np.array([int(r["late_days"]) > 0 for r in train])
    y_test = np.array([int(r["late_days"]) > 0 for r in test])
    model = LogisticRegression(max_iter=500).fit(features(train, items), y_train)
    p = model.predict_proba(features(test, items))[:, 1]
    top = np.argsort(-p)[: max(1, len(test) // 5)]
    return {
        "test_rows": len(test),
        "late_rate": round(float(y_test.mean()), 3),
        "auc_model": round(float(roc_auc_score(y_test, p)), 3),
        "auc_baseline": 0.5,  # everyone gets the same reminders
        "late_in_top_fifth": round(float(y_test[top].mean()), 3),
    }


def report(rows: list[dict]) -> str:
    demand = weekly_demand(rows)
    late = late_report(rows)
    useful = late["auc_model"] >= 0.6
    lines = [
        "# Rental demand and late returns (S9-ML-01)",
        "",
        "**Simulated data.** The late, damage and loss rates are invented, not industry numbers.",
        "",
        "## Demand baseline: average weekly bookings",
        "",
        "| Item | Bookings a week |",
        "| --- | --- |",
        *[f"| {i} | {n} |" for i, n in demand.items()],
        "",
        "Searches that found nothing free are stored in `rental_misses` and can be added as demand. A person decides what to buy.",
        "",
        "## Late-return risk against the same reminders for everyone",
        "",
        f"Test rows: {late['test_rows']}. Late rate: {late['late_rate']}. AUC: model {late['auc_model']}, baseline {late['auc_baseline']}.",
        f"Late share among the riskiest fifth: {late['late_in_top_fifth']}.",
        "",
        ("The model beats the baseline." if useful else
         "The model does not beat the baseline: the synthetic data makes lateness random. "
         "It is **not** wired into reminders; everyone gets the same ones."),
        "It never changes a price, a deposit or who may rent. SOS has no scoring, ranking or model.",
        "",
    ]
    return "\n".join(lines)


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--csv", type=Path, default=ROOT / "data/generated/rent_bookings.csv")
    ap.add_argument("--out", type=Path, default=ROOT / "ml/reports/rent.md")
    args = ap.parse_args()
    args.out.write_text(report(load(args.csv)), encoding="utf-8")
    print(f"wrote {args.out}")
