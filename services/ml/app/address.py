"""S8-ML-05: is the map pin wrong for this address? Runs beside the 300 m rule in shadow mode."""

from __future__ import annotations

import logging
from functools import lru_cache
from pathlib import Path

ROOT = Path(__file__).parent
FEATURES = ["distance_m", "landmark_match", "pincode_match", "area_match", "confidence"]


def rule(row: dict) -> bool:
    return row["distance_m"] > 300 and row["confidence"] > 0.6


@lru_cache
def _model():
    import lightgbm as lgb

    return lgb.Booster(model_file=str(ROOT / "address.txt"))


def classify(row: dict) -> dict:
    score = float(_model().predict([[float(row[f]) for f in FEATURES]])[0])
    old = rule(row)
    logging.getLogger("uvicorn.error").info(
        "address_shadow rule=%s model=%s score=%.3f", old, score >= 0.5, score)
    # The app keeps acting on the rule until the model has earned it.
    return {"flag": old, "method": "rule_v1", "shadow": {"flag": score >= 0.5, "score": round(score, 3)}}
