"""S3-DA-01 acceptance tests (pytest, fixed seed).

Self-contained: uses the committed seed CSVs plus synthetic cells/orders, so it
runs without the heavy 6-month pipeline or the data/processed outputs. OSRM is
used if up, else the helper's haversine fallback — either way deterministic.
"""

from datetime import datetime, timedelta, timezone
from pathlib import Path

import numpy as np
import pandas as pd
import pytest
import yaml

from synthetic_s3 import generate_s3_tables

ROOT = Path(__file__).resolve().parents[2]
SEED = ROOT / "data" / "seed"


@pytest.fixture(scope="module")
def world():
    cfg = yaml.safe_load((ROOT / "data" / "config" / "generator.yaml").read_text())
    cfg["n_users"] = 3000          # large -> stable mismatch-rate estimate
    hubs = pd.read_csv(SEED / "hubs.csv")
    drops = pd.read_csv(SEED / "drop_points.csv")
    products = pd.read_csv(SEED / "products.csv")

    rng = np.random.default_rng(7)
    cells = pd.DataFrame({
        "centroid_lat": 22.98 + rng.random(60) * 0.10,
        "centroid_lng": 72.50 + rng.random(60) * 0.14,
    })
    start = datetime.fromisoformat(cfg["start_date"])
    n = 4000                       # enough orders for a stable cash-vs-prepaid gap
    di = rng.integers(0, len(drops), size=n)
    orders = pd.DataFrame({
        "id": [f"ord_t_{i:06d}" for i in range(n)],
        "created_at": [(start + timedelta(hours=int(rng.integers(0, 180 * 24)))
                        ).replace(tzinfo=timezone.utc).isoformat() for _ in range(n)],
        "drop_point_id": drops.iloc[di]["id"].to_numpy(),
        "hub_id": drops.iloc[di]["hub_id"].to_numpy(),
    })
    items = pd.DataFrame({
        "order_id": np.repeat(orders["id"].to_numpy(), 2),  # ~2 items/order
        "product_sku": "SKD0001",
    })
    return dict(orders=orders, items=items, products=products, hubs=hubs,
                drops=drops, cells=cells, cfg=cfg, start=start)


@pytest.fixture(scope="module")
def tables(world):
    t, _ = generate_s3_tables(
        world["orders"], world["items"], world["products"], world["hubs"],
        world["drops"], world["cells"], {}, world["cfg"], world["start"])
    return t


def test_ac1_same_seed_identical(world):
    a, _ = generate_s3_tables(world["orders"], world["items"], world["products"],
                              world["hubs"], world["drops"], world["cells"], {},
                              world["cfg"], world["start"])
    b, _ = generate_s3_tables(world["orders"], world["items"], world["products"],
                              world["hubs"], world["drops"], world["cells"], {},
                              world["cfg"], world["start"])
    for name in a:
        pd.testing.assert_frame_equal(a[name], b[name])


def test_ac2_legs_sum_to_total(tables):
    legs = tables["order_leg_times"]
    s = legs["pack_min"] + legs["wait_min"] + legs["travel_min"] + legs["handover_min"]
    assert np.allclose(s.to_numpy(), legs["total_min"].to_numpy(), atol=1e-6)


def test_ac3_mismatch_rate_10_to_14_pct(tables):
    rate = tables["addresses"]["mismatch_flag"].mean()
    assert 0.10 <= rate <= 0.14, f"mismatch rate {rate:.3f}"


def test_ac3_cash_failure_higher(tables):
    d = tables["order_delivery"]
    cash = d.loc[d["is_cash"], "delivery_failed"].mean()
    prepaid = d.loc[~d["is_cash"], "delivery_failed"].mean()
    assert cash > prepaid, f"cash {cash:.3f} vs prepaid {prepaid:.3f}"


def test_ac4_data_card_lists_assumptions():
    card = (ROOT / "docs" / "data-card.md").read_text(encoding="utf-8")
    assert "S3-DA-01" in card
    for term in ("Riders", "Leg times", "Payment", "Addresses", "batches"):
        assert term in card, f"data-card missing '{term}'"


def test_batches_sum_to_inventory_quantity(tables, world):
    batches = tables["inventory_batches"]
    products = world["products"].set_index("sku")
    g = batches.groupby(["hub_id", "product_sku"])["qty"].sum()
    for (hub, sku), total in g.items():
        assert total == 80 + int(products.loc[sku, "base_daily_demand"])


def test_everything_marked_simulated(tables):
    for name, df in tables.items():
        if len(df):
            assert (df["data_source"] == "simulated").all(), name
