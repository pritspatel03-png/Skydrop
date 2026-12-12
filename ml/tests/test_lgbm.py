"""S3-ML-04: LightGBM demand model — direct-forecast invariant + holdout checks."""
import json
import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "forecast"))
from lgbm_hourly import FEATS, MODELS, REPORTS  # noqa: E402


def test_direct_model_uses_only_week_ahead_features():
    # A direct 7-day forecast must not use features unknown a week ahead.
    for leak in ("orders_lag_1", "orders_lag_24", "orders_roll_mean_24h"):
        assert leak not in FEATS
    assert "orders_lag_168" in FEATS and "orders_roll_mean_7d" in FEATS


def test_report_meets_acceptance():
    f = REPORTS / "lgbm_hourly.json"
    if not f.exists():
        pytest.skip("run lgbm_hourly.py first")
    r = json.loads(f.read_text())
    # AC2: 80% interval covers 70-90% of actuals
    assert 70 <= r["interval_coverage_80_pct"] <= 90
    # AC1: either the model beats baseline by >=10% MAE, or baseline is kept with a reason
    if r["kept"] == "model":
        assert r["mae_improvement_pct"] >= 10
    else:
        assert r["kept"] == "baseline" and r["mae_improvement_pct"] < 10 and r["note"]


def test_saved_model_loads_and_predicts():
    mf = MODELS / "lgbm_hourly_v1.txt"
    if not mf.exists():
        pytest.skip("run lgbm_hourly.py first")
    import lightgbm as lgb
    booster = lgb.Booster(model_file=str(mf))
    assert len(booster.predict([[0] * len(FEATS)])) == 1
