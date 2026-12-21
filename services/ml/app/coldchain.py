"""S8-ML-04: chance a 2-8 C item gets too warm on the way. Research, not packaging certification."""

from __future__ import annotations

import math
from functools import lru_cache
from pathlib import Path

ROOT = Path(__file__).parent
START_C, LIMIT_C = 4.0, 8.0
SAFE_P = 0.05
# Ordered from least to most protection. Time constants (min) are TEAM ASSUMPTIONS until
# the dummy-load runs replace them.
BOXES = {"normal": 30.0, "insulated": 150.0, "insulated_2_packs": 420.0}
SIGMA = 0.25
MODE_FACTOR = {"bike": 1.0, "drone": 0.85, "walk": 1.0}


def physics(box: str, route_min: float, outside_c: float, mode: str) -> float:
    """Newton cooling: P(time constant too short to stay under the limit)."""
    if outside_c <= LIMIT_C or route_min <= 0:
        return 0.0
    needed = route_min / math.log((outside_c - START_C) / (outside_c - LIMIT_C))
    median = BOXES[box] * MODE_FACTOR[mode]
    return 0.5 * math.erfc(-(math.log(needed / median)) / (SIGMA * math.sqrt(2)))


def features(box: str, route_min: float, outside_c: float, mode: str) -> list[float]:
    return [list(BOXES).index(box), route_min, outside_c, int(mode == "drone")]


@lru_cache
def _model():
    import lightgbm as lgb

    return lgb.Booster(model_file=str(ROOT / "coldchain.txt"))


def _pick(p: dict[str, float]) -> str:
    """The lightest box that is safe enough, else the safest one."""
    return next((b for b in BOXES if p[b] <= SAFE_P), list(BOXES)[-1])


def risk(route_min: float, outside_c: float, mode: str, drone_limit_c: float = 38.0) -> dict:
    model = {b: float(_model().predict([features(b, route_min, outside_c, mode)])[0]) for b in BOXES}
    newton = {b: physics(b, route_min, outside_c, mode) for b in BOXES}
    order = list(BOXES)
    # The model may ask for more protection than physics does, never less.
    recommended = order[max(order.index(_pick(model)), order.index(_pick(newton)))]
    return {
        "options": [{
            "box": b,
            "p_excursion": round(model[b], 3),
            "p_low": round(min(model[b], newton[b]), 3),
            "p_high": round(max(model[b], newton[b]), 3),
        } for b in BOXES],
        "recommended": recommended,
        "drone_paused": outside_c > drone_limit_c,
        "research_only": True,
    }
