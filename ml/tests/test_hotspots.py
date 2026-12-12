"""S3-ML-02: hotspot cell counts and DBSCAN cluster detection."""
import sys
from pathlib import Path

import numpy as np
import pandas as pd
import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "hotspots"))
from build_hotspots import cell_counts, dbscan_clusters, area_for_cell, top_areas, H3_RES  # noqa: E402
import h3  # noqa: E402


def _cell(lat, lng):
    return h3.latlng_to_cell(lat, lng, H3_RES)


def test_dbscan_detects_an_injected_burst():
    """A dense burst of orders at one spot must surface as one cluster."""
    burst = pd.DataFrame({"lat": 23.030 + np.random.default_rng(0).normal(0, 1e-4, 40),
                          "lng": 72.580 + np.random.default_rng(1).normal(0, 1e-4, 40)})
    # scattered noise, each point kilometres from the next -> not its own cluster
    noise = pd.DataFrame({"lat": 23.00 + np.arange(30) * 0.05, "lng": 72.40 + np.arange(30) * 0.05})
    clusters = dbscan_clusters(pd.concat([burst, noise], ignore_index=True))
    assert len(clusters) == 1
    c = clusters[0]
    assert c["orders"] == 40
    assert abs(c["lat"] - 23.030) < 1e-2 and abs(c["lng"] - 72.580) < 1e-2
    assert c["radius_m"] < 400


def test_cell_intensity_is_0_to_1_and_peaks_at_1():
    df = pd.DataFrame({
        "hour": [9, 9, 9, 19],
        "lat": [23.03, 23.03, 22.99, 22.99], "lng": [72.58, 72.58, 72.60, 72.60],
    })
    df["cell"] = [_cell(a, b) for a, b in zip(df["lat"], df["lng"])]
    cells = cell_counts(df)
    assert cells["intensity"].between(0, 1).all()
    # each view (overall + each populated hour) has a busiest cell at intensity 1
    assert (cells.groupby(cells["hour"].fillna(-1))["intensity"].max() == 1).all()


def test_hour_9_differs_from_hour_19():
    # 9:00 busy in cell A, 19:00 busy in cell B -> the slices must differ (AC2).
    rows = [{"hour": 9, "lat": 23.03, "lng": 72.58}] * 10 + [{"hour": 19, "lat": 22.99, "lng": 72.60}] * 10
    df = pd.DataFrame(rows)
    df["cell"] = [_cell(r.lat, r.lng) for r in df.itertuples()]
    cells = cell_counts(df)
    nine = cells[cells["hour"] == 9].set_index("cell")["orders"]
    nineteen = cells[cells["hour"] == 19].set_index("cell")["orders"]
    assert nine.idxmax() != nineteen.idxmax()


def test_area_naming_and_top_areas():
    assert area_for_cell(_cell(23.0375, 72.560)) == "Navrangpura"
    df = pd.DataFrame({"lat": [23.0375] * 7 + [22.996] * 3, "lng": [72.560] * 7 + [72.601] * 3})
    df["cell"] = [_cell(r.lat, r.lng) for r in df.itertuples()]
    areas = top_areas(df)
    assert areas[0]["area"] == "Navrangpura" and areas[0]["share_pct"] == 70.0


def test_hour_plot_was_written():
    from build_hotspots import PLOT
    if not PLOT.exists():
        pytest.skip("run build_hotspots.py first to generate the plot")
    assert PLOT.stat().st_size > 0
