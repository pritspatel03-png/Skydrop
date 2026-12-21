"""S7-ML-05: chance an order fails at the door. A suggestion for a person, never a block."""

from __future__ import annotations

import json
import math
import threading
from functools import lru_cache
from pathlib import Path

ROOT = Path(__file__).parent
FEATURES = ["new_user", "demo_payment", "pin_mismatch_m", "late_night", "prior_cancellations",
            "order_value", "orders_24h"]
BEHAVIOUR = ["orders_24h", "prior_cancellations", "order_value"]
CODES = {"new_user": "NEW_USER", "demo_payment": "CASH_ON_DELIVERY", "pin_mismatch_m": "PIN_TEXT_MISMATCH",
         "late_night": "LATE_NIGHT", "prior_cancellations": "REPEAT_CANCELLATIONS",
         "order_value": "UNUSUAL_VALUE", "orders_24h": "MANY_ORDERS_TODAY"}
MEDIUM, HIGH = 0.2, 0.4


# Loading LightGBM from two request threads at once crashed the service.
_LOCK = threading.Lock()


def _models():
    with _LOCK:
        return _load()


@lru_cache
def _load():
    import lightgbm as lgb
    import numpy as np
    from sklearn.ensemble import IsolationForest

    booster = lgb.Booster(model_file=str(ROOT / "risk_v1.txt"))
    sample = np.loadtxt(ROOT / "risk_behaviour.csv", delimiter=",")
    forest = IsolationForest(contamination=0.01, random_state=7).fit(sample)
    return booster, forest, json.loads((ROOT / "risk_v1.json").read_text())


def score(order: dict) -> dict:
    booster, forest, meta = _models()
    row = [float(order.get(name, 0)) for name in FEATURES]
    *contributions, bias = booster.predict([row], pred_contrib=True, num_threads=1)[0]
    logit = sum(contributions) + bias
    sigmoid = lambda z: 1 / (1 + math.exp(-z))  # noqa: E731
    probability = sigmoid(logit)
    # Points = how much of the probability each factor is responsible for.
    reasons = sorted(
        ((CODES[n], round((probability - sigmoid(logit - c)) * 100)) for n, c, v in zip(FEATURES, contributions, row) if c > 0 and v > 0),
        key=lambda item: -item[1],
    )
    reasons = [(code, points) for code, points in reasons if points >= 3][:4]
    odd = forest.predict([[float(order.get(n, 0)) for n in BEHAVIOUR]])[0] == -1 and order.get("orders_24h", 0) >= 4
    level = "high" if probability >= HIGH else "medium" if probability >= MEDIUM else "low"
    if odd:
        reasons.append(("UNUSUAL_PATTERN", 0))
        level = "high" if level != "low" else "medium"
    if level == "high" and not reasons:
        reasons = [("UNUSUAL_PATTERN", 0)]
    action = "NONE"
    if level == "high":
        action = "ASK_PREPAY" if order.get("demo_payment") and order.get("prior_cancellations", 0) >= 2 else "CALL_TO_CONFIRM"
    return {"score": round(probability, 2), "level": level, "reasons": [{"code": c, "points": p} for c, p in reasons],
            "suggested_action": action, "model_version": "risk_v1", "auc": meta["auc"], "rules_auc": meta["rules_auc"]}
