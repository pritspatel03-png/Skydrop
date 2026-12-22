"""S8-ML-02: when a regular medicine may run out. A date range only, never dosing advice."""

from __future__ import annotations

import statistics
from datetime import date, timedelta
from functools import lru_cache
from itertools import pairwise
from pathlib import Path

ROOT = Path(__file__).parent
MIN_ORDERS = 3
MAX_CV = 0.35


def features(intervals: list[float], qty: float) -> list[float]:
    mean = statistics.fmean(intervals)
    cv = statistics.pstdev(intervals) / mean if mean else 0.0
    return [statistics.median(intervals), mean, intervals[-1], len(intervals), cv, qty]


@lru_cache
def _models():
    import lightgbm as lgb

    return [lgb.Booster(model_file=str(ROOT / f"refill_{q}.txt")) for q in ("p20", "p50", "p80")]


def predict(orders: list[dict]) -> dict:
    """orders: this customer's past orders of one product, [{"date": "YYYY-MM-DD", "qty": n}]."""
    past = sorted((date.fromisoformat(o["date"][:10]), o.get("qty", 1)) for o in orders)
    days = [d for d, _ in past]
    intervals = [(b - a).days for a, b in pairwise(days) if (b - a).days > 0]
    if not intervals:
        return {"status": "NOT_REGULAR", "orders": len(past)}
    median = statistics.median(intervals)
    if len(past) < MIN_ORDERS:
        method, low, mid, high, regular = "baseline", median - 3, median, median + 3, False
    else:
        row = features(intervals, past[-1][1])
        if row[4] >= MAX_CV:
            return {"status": "NOT_REGULAR", "orders": len(past)}
        low, mid, high = sorted(float(m.predict([row])[0]) for m in _models())
        method, regular = "model", True
        # Histories the model never saw (for example perfectly even gaps) can send it far from the
        # customer's own rhythm. Past 20% (at least 3 days) off their median, trust the median.
        if abs(mid - median) > max(3, 0.2 * median):
            low, mid, high, method = median - 3, median, median + 3, "baseline"
    last = days[-1]
    return {
        "status": "OK",
        "regular": regular,
        "method": method,
        "orders": len(past),
        "interval_days": round(mid),
        "runout_from": str(last + timedelta(days=round(low))),
        "runout_to": str(last + timedelta(days=round(max(high, low + 1)))),
    }
