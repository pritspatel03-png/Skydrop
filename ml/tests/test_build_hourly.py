"""S3-ML-01 AC2: prove no feature uses data from the future."""
import sys
from pathlib import Path

import numpy as np
import pandas as pd

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "features"))
from build_hourly import add_lags, calendar_features  # noqa: E402

IST = "Asia/Kolkata"


def _frame(orders):
    hours = pd.date_range("2026-06-01", periods=len(orders), freq="h", tz=IST)
    return pd.DataFrame({"scope": "city", "key": "ahmedabad", "ts_hour": hours, "orders": orders})


def test_lags_are_past_only():
    """Changing the target at hour k must not move any feature before hour k."""
    base = np.arange(1, 400)
    a = add_lags(_frame(base.copy()))
    bumped = base.copy()
    k = 200
    bumped[k] += 9999  # spike one hour's demand
    b = add_lags(_frame(bumped))

    feats = [c for c in a.columns if c.startswith("orders_lag_") or c.startswith("orders_roll_")]
    before = a["ts_hour"] < a["ts_hour"].iloc[k]
    # No feature value before hour k may differ -> features look strictly backward.
    pd.testing.assert_frame_equal(a.loc[before, feats], b.loc[before, feats])
    # And the spike *does* reach later hours (otherwise the test proves nothing).
    after = a["ts_hour"] > a["ts_hour"].iloc[k]
    assert not a.loc[after, feats].equals(b.loc[after, feats])


def test_lag_1_excludes_current_hour():
    df = add_lags(_frame([5, 7, 11, 13]))
    assert df["orders_lag_1"].tolist()[1:] == [5, 7, 11]  # each row sees the prior hour
    assert pd.isna(df["orders_lag_1"].iloc[0])
    # rolling mean at row t never includes orders[t]
    assert df["orders_roll_mean_24h"].iloc[1] == 5


def test_calendar_flags():
    cal = calendar_features(pd.Series(pd.to_datetime(
        ["2026-11-08 20:00", "2026-01-14 09:00", "2026-07-04 12:00"]).tz_localize(IST)))
    assert cal["is_diwali_week"].tolist() == [1, 0, 0]
    assert cal["is_uttarayan"].tolist() == [0, 1, 0]
    assert cal["is_holiday"].tolist() == [1, 1, 0]  # Diwali & Uttarayan are public holidays
    assert cal["is_weekend"].iloc[2] == 1  # 2026-07-04 is a Saturday
