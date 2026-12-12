"""S3-ML-03: baseline metrics correctness + reproducibility."""
import json
import sys
from pathlib import Path

import numpy as np
import pandas as pd
import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "forecast"))
from baseline import metrics, baseline_forecast, evaluate, FEATURES, REPORTS  # noqa: E402


def test_metrics_on_known_values():
    y = np.array([10.0, 0.0, 4.0])
    yhat = np.array([8.0, 1.0, 4.0])
    m = metrics(y, yhat)
    assert m["mae"] == round((2 + 1 + 0) / 3, 4)
    assert m["mape"] == round(((2 / 10) + (0 / 4)) / 2 * 100, 2)  # y>=1 only (drops the 0)
    assert m["wape"] == round(3 / 14 * 100, 2)
    assert m["n"] == 3


def test_baseline_is_past_only():
    hours = pd.date_range("2026-06-01", periods=24 * 7 * 10, freq="h", tz="Asia/Kolkata")
    df = pd.DataFrame({"ts_hour": hours, "orders": np.arange(len(hours)) % 5})
    pred = baseline_forecast(df)
    # first occurrence of each (dow,hour) slot has no prior history -> NaN
    assert pred.iloc[: 24 * 7].isna().all()


def test_report_is_reproducible():
    if not FEATURES.exists():
        pytest.skip("run build_hourly.py first")
    a = json.dumps(evaluate(), sort_keys=True)
    b = json.dumps(evaluate(), sort_keys=True)
    assert a == b  # deterministic baseline -> identical numbers


def test_report_file_written():
    f = REPORTS / "peak_baseline.json"
    if not f.exists():
        pytest.skip("run baseline.py first")
    r = json.loads(f.read_text())
    assert {"holdout_14d", "backtest_4x7d", "too_regular"} <= r.keys()
    assert (REPORTS / "peak_baseline_holdout.png").exists()
