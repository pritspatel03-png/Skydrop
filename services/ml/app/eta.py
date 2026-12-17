from datetime import datetime, timezone
from pathlib import Path
from functools import lru_cache
import json

LEGS = ("pack_min", "wait_min", "travel_min", "handover_min")
ROOT = Path(__file__).parent


@lru_cache
def load():
    import lightgbm as lgb

    radius = json.loads((ROOT / "eta.json").read_text())["radius"]
    return radius, [lgb.Booster(model_file=str(ROOT / (leg + ".txt"))) for leg in LEGS]


def predict(items):
    radius, models = load()
    features = []
    for item in items:
        ts = datetime.fromisoformat(item["ts"]).astimezone(timezone.utc)
        features.append([item["items_count"], item["distance_km"], ts.hour, ts.weekday()])
    shap = [model.predict(features, num_threads=1, pred_contrib=True) for model in models]
    names = ["items_count", "distance_km", "hour", "weekday"]
    results = []
    for i, item in enumerate(items):
        legs = {name: round(float(values[i].sum()), 3) for name, values in zip(LEGS, shap)}
        total = sum(legs.values())
        contributions = sum(values[i][:-1] for values in shap)
        reasons = sorted(zip(names, contributions.tolist()), key=lambda x: -abs(x[1]))[:2]
        results.append(
            dict(
                order_id=item["order_id"],
                legs=legs,
                p50_min=total,
                p10_min=max(0, total - radius),
                p90_min=total + radius,
                reasons=reasons,
            )
        )
    return {"model_version": "eta_legs_v1", "items": results}
