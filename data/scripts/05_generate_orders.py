"""S1-DA-05: Synthetic order generator for ~6 months of Ahmedabad orders.

Deterministic (seed 42): re-running produces identical output. Weather is cached
to data/raw/weather_ahmedabad.json so reruns are stable even if the API changes.

Inputs : data/processed/h3_cells.parquet (DA-02), data/seed/products.csv (DA-03),
         data/seed/drop_points.csv + hubs.csv (DA-04), Open-Meteo archive.
Outputs: data/processed/orders.parquet, order_items.parquet (data_source='simulated').
Plots  : docs/orders_hourly.png, docs/orders_weekday.png.

Assumptions are documented in data/README.md.

Run (after 02/03/04):  .venv/Scripts/python data/scripts/05_generate_orders.py
"""
from __future__ import annotations

import json
import math
from datetime import datetime, timedelta, timezone
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt  # noqa: E402
import numpy as np  # noqa: E402
import pandas as pd  # noqa: E402
import requests  # noqa: E402
import yaml  # noqa: E402

ROOT = Path(__file__).resolve().parents[2]
RAW = ROOT / "data" / "raw"
SEED = ROOT / "data" / "seed"
PROCESSED = ROOT / "data" / "processed"
DOCS = ROOT / "docs"
CONFIG = ROOT / "data" / "config" / "generator.yaml"


def _haversine_km(lat1, lng1, lat2, lng2):
    r = 6371.0
    dlat = math.radians(lat2 - lat1)
    dlng = math.radians(lng2 - lng1)
    x = (math.sin(dlat / 2) ** 2
         + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlng / 2) ** 2)
    return 2 * r * math.asin(math.sqrt(x))


def _load_weather(cfg) -> dict[str, float]:
    """Hourly precipitation (mm) keyed by 'YYYY-MM-DDTHH'. Cached to data/raw."""
    cache = RAW / "weather_ahmedabad.json"
    if cache.exists():
        return json.loads(cache.read_text())
    loc = cfg["location"]
    url = ("https://archive-api.open-meteo.com/v1/archive"
           f"?latitude={loc['lat']}&longitude={loc['lng']}"
           f"&start_date={cfg['start_date']}&end_date={cfg['end_date']}"
           "&hourly=precipitation&timezone=Asia%2FKolkata")
    print(f"  fetching Open-Meteo archive {cfg['start_date']}..{cfg['end_date']}")
    resp = requests.get(url, timeout=120)
    resp.raise_for_status()
    h = resp.json()["hourly"]
    precip = {t[:13]: (p or 0.0) for t, p in zip(h["time"], h["precipitation"])}
    cache.write_text(json.dumps(precip))
    print(f"  cached {len(precip)} hourly precip values")
    return precip


def _seasonal_day_factor(day: datetime, cfg, grocery_share, medicine_share) -> float:
    factor = 1.0
    if day.weekday() >= 5:  # Sat/Sun
        factor *= 1 + (cfg["weekend_grocery_multiplier"] - 1) * grocery_share
    if day.month in (7, 8, 9):  # monsoon
        factor *= 1 + (cfg["monsoon_medicine_multiplier"] - 1) * medicine_share
    if _is_diwali_week(day):
        factor *= 1 + (cfg["diwali_grocery_multiplier"] - 1) * grocery_share
    return factor


def _is_diwali_week(day: datetime) -> bool:
    # Diwali 2026 ~ Nov 8; treat the surrounding week as the festival bump.
    return day.month == 11 and 4 <= day.day <= 11


def main() -> None:
    PROCESSED.mkdir(parents=True, exist_ok=True)
    DOCS.mkdir(parents=True, exist_ok=True)
    cfg = yaml.safe_load(CONFIG.read_text())
    rng = np.random.default_rng(cfg["seed"])

    cells = pd.read_parquet(PROCESSED / "h3_cells.parquet")
    products = pd.read_csv(SEED / "products.csv")
    drops = pd.read_csv(SEED / "drop_points.csv")

    # Cell base rate and nearest drop point / hub per cell.
    w = cfg["rate_weights"]
    rate = (cells["pop"] * w["pop"] + cells["n_pharmacies"] * w["pharmacies"]
            + cells["n_hospitals"] * w["hospitals"]).to_numpy(dtype=float)
    rate = np.where(cells["uninhabited"].to_numpy(), 0.0, rate)
    if rate.sum() <= 0:
        rate = np.ones(len(cells))
    cell_p = rate / rate.sum()

    drop_lat = drops["lat"].to_numpy()
    drop_lng = drops["lng"].to_numpy()
    nearest_drop_idx = [
        int(np.argmin(_vec_haversine(la, ln, drop_lat, drop_lng)))
        for la, ln in zip(cells["centroid_lat"], cells["centroid_lng"])
    ]

    # Item popularity weights with seasonality handled at draw time.
    grocery_share = _share(products, "cat_grocery")
    medicine_share = _share(products, "cat_medicines")

    hour_w = np.array(cfg["hour_weights"], dtype=float)
    hour_p = hour_w / hour_w.sum()
    weather = _load_weather(cfg)

    start = datetime.fromisoformat(cfg["start_date"])
    end = datetime.fromisoformat(cfg["end_date"])
    orders, items = [], []
    oid = 0
    day = start
    while day <= end:
        day_factor = _seasonal_day_factor(day, cfg, grocery_share, medicine_share)
        expected = cfg["target_orders_per_day"] * day_factor
        n_day = int(rng.poisson(expected))
        # Assign each order an hour and a cell.
        hours = rng.choice(24, size=n_day, p=hour_p)
        cell_idx = rng.choice(len(cells), size=n_day, p=cell_p)
        for h, ci in zip(hours, cell_idx):
            key = f"{day:%Y-%m-%d}T{h:02d}"
            if weather.get(key, 0.0) >= cfg["heavy_rain_mm_per_h"]:
                if rng.random() > cfg["heavy_rain_multiplier"]:
                    continue  # heavy-rain drop
            order_items = _draw_items(products, day, rng, cfg["max_order_weight_g"])
            if not order_items:
                continue
            oid += 1
            order_id = f"ord_sim_{oid:06d}"
            di = nearest_drop_idx[ci]
            created = (day + timedelta(hours=int(h), minutes=int(rng.integers(0, 60)))
                       ).replace(tzinfo=timezone.utc)
            total_w = sum(it["weight_g"] * it["qty"] for it in order_items)
            orders.append({
                "id": order_id, "created_at": created.isoformat(),
                "h3_cell": cells.iloc[ci]["h3_cell"],
                "drop_point_id": drops.iloc[di]["id"], "hub_id": drops.iloc[di]["hub_id"],
                "lat": round(float(cells.iloc[ci]["centroid_lat"]), 6),
                "lng": round(float(cells.iloc[ci]["centroid_lng"]), 6),
                "priority": bool(rng.random() < cfg["priority_prob"]),
                "total_weight_g": int(total_w), "data_source": "simulated",
            })
            for it in order_items:
                items.append({"order_id": order_id, **it, "data_source": "simulated"})
        day += timedelta(days=1)

    orders_df = pd.DataFrame(orders)
    items_df = pd.DataFrame(items)
    orders_df.to_parquet(PROCESSED / "orders.parquet", index=False)
    items_df.to_parquet(PROCESSED / "order_items.parquet", index=False)
    # CSV next to parquet for the Node seed loader (S1-BE-02).
    orders_df.to_csv(PROCESSED / "orders.csv", index=False)
    items_df.to_csv(PROCESSED / "order_items.csv", index=False)

    n_days = (end - start).days + 1
    per_day = len(orders_df) / n_days
    print(f"\n{len(orders_df):,} orders over {n_days} days (~{per_day:.0f}/day), "
          f"{len(items_df):,} items.")
    _plots(orders_df)
    _readme(cfg, len(orders_df), per_day)

    _generate_s3(orders_df, items_df, products, drops, cells, weather, cfg, start)
    print("Done. Plots: docs/orders_hourly.png, docs/orders_weekday.png")


def _generate_s3(orders_df, items_df, products, drops, cells, weather, cfg, start) -> None:
    """S3-DA-01: riders, legs, payment/failure, addresses, batches, lab, ratings."""
    import json as _json

    from synthetic_s3 import generate_s3_tables

    hubs = pd.read_csv(SEED / "hubs.csv")
    tables, truth = generate_s3_tables(
        orders_df, items_df, products, hubs, drops, cells, weather, cfg, start)
    for name, df in tables.items():
        df.to_parquet(PROCESSED / f"{name}.parquet", index=False)
        df.to_csv(PROCESSED / f"{name}.csv", index=False)
    truth_dir = ROOT / "data" / "truth"
    truth_dir.mkdir(parents=True, exist_ok=True)
    (truth_dir / "s3_da_01_truth.json").write_text(_json.dumps(truth, indent=2))

    legs = tables["order_leg_times"]
    deliv = tables["order_delivery"]
    cash_fail = deliv.loc[deliv["is_cash"], "delivery_failed"].mean()
    prepaid_fail = deliv.loc[~deliv["is_cash"], "delivery_failed"].mean()
    mismatch_rate = tables["addresses"]["mismatch_flag"].mean()
    print(f"S3-DA-01: {len(tables['riders'])} riders, {len(legs)} legs, "
          f"{len(tables['inventory_batches'])} batches, {len(tables['lab_samples'])} lab samples.")
    print(f"  mismatch rate {mismatch_rate:.1%}; "
          f"failure cash {cash_fail:.1%} vs prepaid {prepaid_fail:.1%}.")
    _data_card_s3(cfg, mismatch_rate, cash_fail, prepaid_fail)


def _data_card_s3(cfg, mismatch_rate, cash_fail, prepaid_fail) -> None:
    card = ROOT / "docs" / "data-card.md"
    section = (
        "\n## S3-DA-01 synthetic upgrade (riders, legs, payment, addresses, batches)\n"
        "All assumptions are team estimates, tuned so the Plan-B models have signal; "
        "data_source='simulated' on every row.\n"
        f"- Riders: {cfg['riders_per_hub'][0]}-{cfg['riders_per_hub'][1]} per hub, "
        f"{cfg['rider_ev_share']:.0%} ev_scooter, shifts {cfg['shift_windows']}.\n"
        f"- Leg times: pack {cfg['pack_min_base']}-{cfg['pack_min_max']} min "
        f"(+{cfg['pack_min_per_item']}/item), wait up to {cfg['wait_min_max']} min, "
        "travel = OSRM time x rush/rain/noise, handover "
        f"{cfg['handover_min'][0]}-{cfg['handover_min'][1]} min; legs sum to the total.\n"
        f"- Rush hours {cfg['hour_speed_factor']['slow_hours']} x{cfg['hour_speed_factor']['slow_factor']}; "
        f"heavy rain x{cfg['rain_speed_penalty']} travel time.\n"
        f"- Payment: {cfg['prepaid_share']:.0%} prepaid / rest cash; base failure "
        f"{cfg['base_fail']:.0%}, x{cfg['fail_mult_cash']} cash, x{cfg['fail_mult_new_user']} new user, "
        f"x{cfg['fail_mult_late_night']} late night, x{cfg['fail_mult_mismatch']} address mismatch "
        f"(observed: cash {cash_fail:.0%} vs prepaid {prepaid_fail:.0%}).\n"
        f"- Addresses: {cfg['address_mismatch_share']:.0%} pins moved "
        f"{cfg['mismatch_dist_m'][0]}-{cfg['mismatch_dist_m'][1]} m (observed {mismatch_rate:.0%}).\n"
        f"- Personas: {cfg['persona_mix']}, chronic share {cfg['chronic_share']:.0%}.\n"
        f"- Inventory batches: expiry {cfg['batch_expiry_months'][0]}-{cfg['batch_expiry_months'][1]} "
        f"months, {cfg['batch_short_expiry_share']:.0%} under 60 days; qty per product = "
        "80 + base_daily_demand (matches the API seed).\n"
        f"- Lab samples: {cfg['lab_sample_share']:.0%} of orders, deadline "
        f"{cfg['lab_deadline_h'][0]}-{cfg['lab_deadline_h'][1]} h. "
        f"Ratings: on-time {cfg['rating_on_time']}, ~15 min late {cfg['rating_late']}.\n"
        "- Hidden truth in data/truth/s3_da_01_truth.json (evaluation only; models must not read it).\n"
    )
    from synthetic_s3 import S3_CARD_MARKER, replace_section
    existing = card.read_text(encoding="utf-8") if card.exists() else ""
    card.write_text(replace_section(existing, S3_CARD_MARKER, section), encoding="utf-8")


def _vec_haversine(lat, lng, lats, lngs):
    r = 6371.0
    dlat = np.radians(lats - lat)
    dlng = np.radians(lngs - lng)
    x = (np.sin(dlat / 2) ** 2
         + math.cos(math.radians(lat)) * np.cos(np.radians(lats)) * np.sin(dlng / 2) ** 2)
    return 2 * r * np.arcsin(np.sqrt(x))


def _share(products: pd.DataFrame, cat: str) -> float:
    total = products["base_daily_demand"].sum()
    return float(products.loc[products["category_id"] == cat, "base_daily_demand"].sum() / total)


def _season_active(season: str, day: datetime) -> bool:
    if season == "none":
        return False
    return ((season == "monsoon" and day.month in (7, 8, 9))
            or (season == "winter" and day.month in (11, 12, 1, 2))
            or (season == "summer" and day.month in (3, 4, 5, 6)))


def _draw_items(products: pd.DataFrame, day: datetime, rng, max_weight_g: int):
    base = products["base_daily_demand"].to_numpy(dtype=float)
    boost = np.array([1.5 if _season_active(s, day) else 1.0 for s in products["seasonality"]])
    weights = base * boost
    probs = weights / weights.sum()
    n = int(rng.integers(1, 5))  # 1-4 SKUs
    picks = rng.choice(len(products), size=n, replace=False, p=probs)
    items, total = [], 0
    for p in picks:
        row = products.iloc[int(p)]
        if bool(row["needs_prescription"]):
            continue  # prescription items are not auto-ordered in synthetic history
        qty = int(rng.integers(1, min(4, int(row["max_qty_per_order"])) + 1))
        w = int(row["weight_g"]) * qty
        if total + w > max_weight_g:
            continue
        total += w
        items.append({"product_sku": row["sku"], "qty": qty,
                      "unit_price_paise": int(row["price_paise"]), "weight_g": int(row["weight_g"])})
    return items


def _plots(orders_df: pd.DataFrame) -> None:
    ts = pd.to_datetime(orders_df["created_at"])
    by_hour = ts.dt.hour.value_counts().sort_index()
    fig, ax = plt.subplots(figsize=(8, 4))
    ax.bar(by_hour.index, by_hour.values, color="#1659D6")
    ax.set(xlabel="Hour of day", ylabel="Orders", title="Orders by hour (two peaks) - Simulated")
    fig.savefig(DOCS / "orders_hourly.png", dpi=120, bbox_inches="tight")
    plt.close(fig)

    names = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
    by_dow = ts.dt.dayofweek.value_counts().sort_index()
    fig, ax = plt.subplots(figsize=(8, 4))
    colors = ["#1659D6"] * 5 + ["#FF9F1C"] * 2
    ax.bar([names[i] for i in by_dow.index], by_dow.values, color=[colors[i] for i in by_dow.index])
    ax.set(ylabel="Orders", title="Orders by weekday (weekend effect) - Simulated")
    fig.savefig(DOCS / "orders_weekday.png", dpi=120, bbox_inches="tight")
    plt.close(fig)


def _readme(cfg, n_orders: int, per_day: float) -> None:
    from synthetic_s3 import replace_section
    marker = "\n## Synthetic orders (S1-DA-05)"
    path = ROOT / "data" / "README.md"
    section = (
        marker + "\n"
        f"- Window {cfg['start_date']}..{cfg['end_date']}, seed {cfg['seed']} (reproducible).\n"
        f"- {n_orders:,} orders (~{per_day:.0f}/day). data_source='simulated' on every row.\n"
        "- Assumptions: cell rate = pop + pharmacies + hospitals (weighted); two daily peaks "
        "(08-10, 19-22); weekend +30% groceries; monsoon +25% medicines; Diwali week +50% "
        "groceries; heavy rain (>=7.6 mm/h) drops ~15% of that hour's orders; orders over "
        "2.5 kg are dropped; prescription items excluded from synthetic history.\n"
    )
    text = path.read_text(encoding="utf-8") if path.exists() else ""
    path.write_text(replace_section(text, marker, section), encoding="utf-8")


if __name__ == "__main__":
    main()
