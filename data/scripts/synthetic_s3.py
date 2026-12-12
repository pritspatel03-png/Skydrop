"""S3-DA-01: synthetic-world upgrade built on top of the S1-DA-05 orders.

Pure, deterministic (own rng seeded from cfg["seed"]+1 so the S1-DA-05 orders
stay byte-identical). Produces the Plan-B tables the later models need:
riders, order_leg_times, order_delivery (payment + failure labels + rider),
users (personas), addresses (with the pin-mismatch trick), inventory_batches,
lab_samples, ratings — plus the hidden truth dict for data/truth/.

Travel legs reuse the S3-ML-07 OSRM helper (with its haversine fallback when the
container is down). Everything is marked data_source='simulated'.
"""

from __future__ import annotations

import math
import sys
from datetime import timedelta
from pathlib import Path

import numpy as np
import pandas as pd

_ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(_ROOT / "services" / "ml"))
from app.routing import travel_time  # noqa: E402  (OSRM helper + fallback)

S3_CARD_MARKER = "\n## S3-DA-01 synthetic upgrade"


def replace_section(text: str, marker: str, section: str) -> str:
    """Idempotently replace the '## ...' section starting at marker (section must
    start with marker). Preserves any following sections; appends if absent."""
    i = text.find(marker)
    if i == -1:
        return text.rstrip() + "\n" + section
    j = text.find("\n## ", i + len(marker))
    tail = text[j:] if j != -1 else ""
    return text[:i].rstrip() + "\n" + section + tail
VEHICLES = ("bike", "ev_scooter", "walker")
PERSONAS = ("student", "family", "elderly", "office")
_COMPLAINTS = [
    "Rider was late.", "Items were warm.", "Hard to reach on phone.",
    "Wrong drop point.", "Packaging torn.", "Long wait at gate.",
]
_SLA_MIN = 40.0  # on-time target for a delivery; lateness measured past this


def _haversine_m(a: tuple[float, float], b: tuple[float, float]) -> float:
    (lat1, lng1), (lat2, lng2) = a, b
    r = 6_371_000.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dphi = math.radians(lat2 - lat1)
    dlmb = math.radians(lng2 - lng1)
    h = math.sin(dphi / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dlmb / 2) ** 2
    return 2 * r * math.asin(math.sqrt(h))


def _move(lat: float, lng: float, dist_m: float, bearing_rad: float) -> tuple[float, float]:
    """Approximate offset of dist_m along a bearing (small distances)."""
    dlat = (dist_m * math.cos(bearing_rad)) / 111_320.0
    dlng = (dist_m * math.sin(bearing_rad)) / (111_320.0 * math.cos(math.radians(lat)))
    return lat + dlat, lng + dlng


def _riders(hubs: pd.DataFrame, cfg: dict, rng: np.random.Generator) -> pd.DataFrame:
    lo, hi = cfg["riders_per_hub"]
    rows = []
    n = 0
    for _, hub in hubs.iterrows():
        for _ in range(int(rng.integers(lo, hi + 1))):
            n += 1
            ev = rng.random() < cfg["rider_ev_share"]
            shift = cfg["shift_windows"][int(rng.integers(0, len(cfg["shift_windows"])))]
            rows.append({
                "id": f"rdr_sim_{n:06d}",
                "name": f"Rider {n:03d}",
                "hub_id": hub["id"],
                "vehicle": "ev_scooter" if ev else "bike",
                "capacity_orders": int(rng.integers(2, 5)),
                "status": "off",
                "last_lat": round(float(hub["lat"]), 6),
                "last_lng": round(float(hub["lng"]), 6),
                "shift_start": f"{shift[0]:02d}:00",
                "shift_end": f"{shift[1]:02d}:00",
                "deliveries_today": 0,
                "data_source": "simulated",
            })
    return pd.DataFrame(rows)


def _users(cfg: dict, rng: np.random.Generator, start) -> pd.DataFrame:
    # shortcut: personas carry a chronic flag but order *timing* still comes from
    # the demand model, not a per-user monthly-refill cadence. Upgrade when the
    # recommender needs refill periodicity (tie chronic users to ~30-day reorders).
    n = cfg["n_users"]
    mix = cfg["persona_mix"]
    personas = list(mix)
    probs = np.array([mix[p] for p in personas], dtype=float)
    probs /= probs.sum()
    rows = []
    for i in range(1, n + 1):
        persona = personas[int(rng.choice(len(personas), p=probs))]
        chronic = persona == "elderly" and rng.random() < 0.6 or rng.random() < cfg["chronic_share"]
        signup_offset = int(rng.integers(0, 150))
        rows.append({
            "id": f"usr_sim_{i:06d}",
            "persona": persona,
            "chronic": bool(chronic),
            "signup_at": (start + timedelta(days=signup_offset)).date().isoformat(),
            "data_source": "simulated",
        })
    return pd.DataFrame(rows)


def _addresses(users: pd.DataFrame, cells: pd.DataFrame, drops: pd.DataFrame,
               cfg: dict, rng: np.random.Generator) -> pd.DataFrame:
    areas = drops["name"].tolist() if "name" in drops else ["Navrangpura"]
    drop_lat = drops["lat"].to_numpy()
    drop_lng = drops["lng"].to_numpy()
    lo_m, hi_m = cfg["mismatch_dist_m"]
    # Exact fraction (not a per-row coin flip) so the rate lands in the 10-14%
    # target with no sampling variance, even for a few hundred users.
    n = len(users)
    n_mismatch = round(cfg["address_mismatch_share"] * n)
    mismatch_set = set(rng.choice(n, size=n_mismatch, replace=False).tolist())
    rows = []
    for i, (idx, u) in enumerate(users.iterrows(), start=1):
        ci = int(rng.integers(0, len(cells)))
        lat = round(float(cells.iloc[ci]["centroid_lat"]), 6)
        lng = round(float(cells.iloc[ci]["centroid_lng"]), 6)
        area = areas[int(rng.integers(0, len(areas)))]
        mismatch = (i - 1) in mismatch_set
        if mismatch:
            dist = float(rng.uniform(lo_m, hi_m))
            slat, slng = _move(lat, lng, dist, float(rng.uniform(0, 2 * math.pi)))
            s_lat, s_lng, dist_m = round(slat, 6), round(slng, 6), int(round(dist))
        else:
            s_lat, s_lng, dist_m = lat, lng, 0
        near = int(np.argmin([_haversine_m((lat, lng), (dl, dn))
                              for dl, dn in zip(drop_lat, drop_lng)]))
        rows.append({
            "id": f"adr_sim_{i:06d}",
            "user_id": u["id"],
            "label": "Home",
            "text": f"{int(rng.integers(1, 99))}, {area}, Ahmedabad",
            "parsed": f'{{"area":"{area}","city":"Ahmedabad"}}',
            "pin_lat": lat, "pin_lng": lng,
            "suggested_pin_lat": s_lat, "suggested_pin_lng": s_lng,
            "mismatch_flag": bool(mismatch),
            "mismatch_distance_m": dist_m,
            "nearest_drop_point_id": drops.iloc[near]["id"],
            "data_source": "simulated",
        })
    return pd.DataFrame(rows)


def _drop_travel_min(hubs: pd.DataFrame, drops: pd.DataFrame) -> dict[str, float]:
    """OSRM travel minutes hub -> each drop point (one call per drop)."""
    hub_loc = {h["id"]: (float(h["lat"]), float(h["lng"])) for _, h in hubs.iterrows()}
    out: dict[str, float] = {}
    for _, d in drops.iterrows():
        src = hub_loc.get(d["hub_id"])
        dst = (float(d["lat"]), float(d["lng"]))
        out[d["id"]] = (travel_time(src, dst) / 60.0) if src else 0.0
    return out


def _legs_and_delivery(orders: pd.DataFrame, items_by_order: dict[str, int],
                       user_ids: list[str], new_user: dict[str, bool],
                       mismatch_user: dict[str, bool], riders: pd.DataFrame,
                       drop_travel: dict[str, float], weather: dict, cfg: dict,
                       rng: np.random.Generator):
    legs, deliv = [], []
    slow = set(cfg["hour_speed_factor"]["slow_hours"])
    slow_factor = cfg["hour_speed_factor"]["slow_factor"]
    riders_by_hub = {h: g["id"].tolist() for h, g in riders.groupby("hub_id")}
    prepaid = cfg["prepaid_share"]
    for _, o in orders.iterrows():
        oid = o["id"]
        ts = pd.Timestamp(o["created_at"])
        hour = int(ts.hour)
        n_items = items_by_order.get(oid, 1)

        pack = cfg["pack_min_base"] + cfg["pack_min_per_item"] * max(0, n_items - 1)
        pack = float(np.clip(pack + rng.normal(0, 0.4), 2.0, cfg["pack_min_max"]))
        wait = float(abs(rng.normal(0, cfg["wait_min_max"] / 3)))
        base_travel = drop_travel.get(o["drop_point_id"], 5.0)
        key = f"{ts:%Y-%m-%d}T{hour:02d}"
        rainy = weather.get(key, 0.0) >= cfg["heavy_rain_mm_per_h"]
        mult = (slow_factor if hour in slow else 1.0) * (cfg["rain_speed_penalty"] if rainy else 1.0)
        travel = float(base_travel * mult * rng.lognormal(0, 0.15))
        hand = float(rng.uniform(*cfg["handover_min"]))
        pack, wait, travel, hand = (round(x, 3) for x in (pack, wait, travel, hand))
        total = round(pack + wait + travel + hand, 3)
        legs.append({"order_id": oid, "pack_min": pack, "wait_min": wait,
                     "travel_min": travel, "handover_min": hand, "total_min": total,
                     "data_source": "simulated"})

        uid = user_ids[int(rng.integers(0, len(user_ids)))]
        rlist = riders_by_hub.get(o["hub_id"]) or [None]
        rider = rlist[int(rng.integers(0, len(rlist)))]
        is_cash = rng.random() >= prepaid
        method = "cash" if is_cash else ("upi" if rng.random() < 0.6 else "card")
        p = cfg["base_fail"]
        if is_cash:
            p *= cfg["fail_mult_cash"]
        if new_user.get(uid):
            p *= cfg["fail_mult_new_user"]
        if hour <= 5 or hour >= 23:
            p *= cfg["fail_mult_late_night"]
        if mismatch_user.get(uid):
            p *= cfg["fail_mult_mismatch"]
        failed = bool(rng.random() < min(p, 0.9))
        deliv.append({"order_id": oid, "user_id": uid, "rider_id": rider,
                      "payment_method": method, "is_cash": bool(is_cash),
                      "is_new_user": bool(new_user.get(uid)), "hour": hour,
                      "delivery_failed": failed, "data_source": "simulated"})
    return pd.DataFrame(legs), pd.DataFrame(deliv)


def _ratings(orders: pd.DataFrame, legs: pd.DataFrame, deliv: pd.DataFrame,
             cfg: dict, rng: np.random.Generator) -> pd.DataFrame:
    total_by = dict(zip(legs["order_id"], legs["total_min"]))
    user_by = dict(zip(deliv["order_id"], deliv["user_id"]))
    on_time, late = cfg["rating_on_time"], cfg["rating_late"]
    rows = []
    for _, o in orders.iterrows():
        oid = o["id"]
        late_min = max(0.0, float(total_by.get(oid, 0.0)) - _SLA_MIN)
        # Linear fall from on_time to late over 15 late minutes, then flat.
        rating = on_time - (on_time - late) * min(late_min, 15.0) / 15.0
        rating = float(np.clip(rating + rng.normal(0, 0.2), 1.0, 5.0))
        complaint = ""
        if rng.random() < cfg["complaint_share"]:
            complaint = _COMPLAINTS[int(rng.integers(0, len(_COMPLAINTS)))]
        rows.append({"order_id": oid, "user_id": user_by.get(oid),
                     "rating": round(rating, 2), "late_min": round(late_min, 1),
                     "complaint": complaint, "data_source": "simulated"})
    return pd.DataFrame(rows)


def _inventory_batches(products: pd.DataFrame, hubs: pd.DataFrame, cfg: dict,
                       rng: np.random.Generator, start) -> pd.DataFrame:
    lo_m, hi_m = cfg["batch_expiry_months"]
    rows = []
    bn = 0
    for _, h in hubs.iterrows():
        for _, p in products.iterrows():
            qty = 80 + int(p["base_daily_demand"])  # mirrors services/api seed.ts
            n_batches = int(rng.integers(1, 4))
            cuts = sorted(rng.choice(range(1, qty), size=min(n_batches - 1, qty - 1),
                                     replace=False)) if n_batches > 1 and qty > 1 else []
            bounds = [0, *cuts, qty]
            for k in range(len(bounds) - 1):
                q = bounds[k + 1] - bounds[k]
                if q <= 0:
                    continue
                bn += 1
                if rng.random() < cfg["batch_short_expiry_share"]:
                    days = int(rng.integers(5, 60))
                else:
                    days = int(rng.integers(lo_m * 30, hi_m * 30))
                rows.append({
                    "hub_id": h["id"], "product_sku": p["sku"],
                    "batch_no": f"B{bn:06d}",
                    "expiry_date": (start + timedelta(days=days)).date().isoformat(),
                    "qty": int(q), "data_source": "simulated",
                })
    return pd.DataFrame(rows)


def _lab_samples(users: pd.DataFrame, orders: pd.DataFrame, cfg: dict,
                 rng: np.random.Generator) -> pd.DataFrame:
    rows = []
    created = pd.to_datetime(orders["created_at"]).tolist()
    for i in range(len(orders)):
        if rng.random() >= cfg["lab_sample_share"]:
            continue
        ts = created[i]
        hrs = int(rng.integers(cfg["lab_deadline_h"][0], cfg["lab_deadline_h"][1] + 1))
        uid = users.iloc[int(rng.integers(0, len(users)))]["id"]
        rows.append({
            "id": f"lab_sim_{len(rows) + 1:06d}", "user_id": uid,
            "requested_at": ts.isoformat(),
            "deadline_at": (ts + pd.Timedelta(hours=hrs)).isoformat(),
            "status": "requested", "data_source": "simulated",
        })
    return pd.DataFrame(rows) if rows else pd.DataFrame(
        columns=["id", "user_id", "requested_at", "deadline_at", "status", "data_source"])


def generate_s3_tables(orders: pd.DataFrame, items: pd.DataFrame, products: pd.DataFrame,
                       hubs: pd.DataFrame, drops: pd.DataFrame, cells: pd.DataFrame,
                       weather: dict, cfg: dict, start):
    """Build all S3-DA-01 tables. Deterministic for a given cfg['seed'] and inputs."""
    rng = np.random.default_rng(cfg["seed"] + 1)

    riders = _riders(hubs, cfg, rng)
    users = _users(cfg, rng, start)
    addresses = _addresses(users, cells, drops, cfg, rng)

    # New-user = order within 30 days of signup is decided per order below; we need
    # a per-user "is this account new" flag for the failure model: signed up in the
    # last 30 days of the window.
    sign = pd.to_datetime(users["signup_at"])
    cutoff = pd.to_datetime(start) + pd.Timedelta(days=120)
    new_user = {u: bool(s >= cutoff) for u, s in zip(users["id"], sign)}
    mismatch_user = dict(zip(addresses["user_id"], addresses["mismatch_flag"]))

    items_by_order = items.groupby("order_id").size().to_dict()
    drop_travel = _drop_travel_min(hubs, drops)
    legs, deliv = _legs_and_delivery(
        orders, items_by_order, users["id"].tolist(), new_user, mismatch_user,
        riders, drop_travel, weather, cfg, rng)
    ratings = _ratings(orders, legs, deliv, cfg, rng)
    batches = _inventory_batches(products, hubs, cfg, rng, start)
    lab = _lab_samples(users, orders, cfg, rng)

    truth = {
        "data_source": "simulated",
        "persona_mix": cfg["persona_mix"],
        "base_fail": cfg["base_fail"],
        "fail_mult_cash": cfg["fail_mult_cash"],
        "fail_mult_new_user": cfg["fail_mult_new_user"],
        "fail_mult_late_night": cfg["fail_mult_late_night"],
        "fail_mult_mismatch": cfg["fail_mult_mismatch"],
        "address_mismatch_share": cfg["address_mismatch_share"],
        "rating_on_time": cfg["rating_on_time"],
        "rating_late": cfg["rating_late"],
        "note": "Hidden truth: models must not read this file; evaluation only.",
    }
    return {
        "riders": riders, "users": users, "addresses": addresses,
        "order_leg_times": legs, "order_delivery": deliv, "ratings": ratings,
        "inventory_batches": batches, "lab_samples": lab,
    }, truth
