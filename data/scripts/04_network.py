"""S1-DA-04: Seed 3 hubs, 20 drop points and 6 drones.

Writes data/seed/hubs.csv, drop_points.csv, drones.csv and a map preview to
docs/network.png. All points are validated to fall inside the AMC boundary
(data/raw/amc_boundary.geojson, from S1-DA-01). Two drop points sit inside the
airport zone on purpose, to exercise the Sprint 4 no-fly rules.

Run (after 01_osm_pois.py):  .venv/Scripts/python data/scripts/04_network.py
"""
from __future__ import annotations

import csv
import math
from pathlib import Path

import geopandas as gpd
import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt  # noqa: E402
from shapely.geometry import Point  # noqa: E402

ROOT = Path(__file__).resolve().parents[2]
RAW = ROOT / "data" / "raw"
SEED = ROOT / "data" / "seed"
DOCS = ROOT / "docs"
AIRPORT = (23.0772, 72.6347)  # SVPI (lat, lng)

# Hubs: dense areas, outside the airport 5-8 km ring. (id, name, lat, lng, address)
HUBS = [
    ("hub_navrangpura", "Navrangpura Hub", 23.0375, 72.5600, "Navrangpura, Ahmedabad"),
    ("hub_satellite", "Satellite Hub", 23.0300, 72.5120, "Satellite, Ahmedabad"),
    ("hub_maninagar", "Maninagar Hub", 22.9960, 72.6010, "Maninagar, Ahmedabad"),
]

# 20 drop points. (name, type, lat, lng). in_airport flag added for the last two.
DROP_POINTS = [
    ("Shivalik Society Gate", "society_gate", 23.0310, 72.5080),
    ("Vastrapur Lake Society", "society_gate", 23.0390, 72.5290),
    ("Bodakdev Society Gate", "society_gate", 23.0410, 72.5050),
    ("Paldi Society Gate", "society_gate", 23.0120, 72.5700),
    ("Naranpura Society Gate", "society_gate", 23.0560, 72.5660),
    ("Maninagar Society Gate", "society_gate", 22.9980, 72.6030),
    ("Civil Hospital Asarwa", "hospital", 23.0540, 72.6050),
    ("Sterling Hospital Memnagar", "hospital", 23.0490, 72.5420),
    ("Shalby Hospital SG Highway", "hospital", 23.0220, 72.5070),
    ("Apollo Pharmacy Navrangpura", "pharmacy", 23.0360, 72.5610),
    ("Wellness Pharmacy Satellite", "pharmacy", 23.0280, 72.5150),
    ("SkyDrop Locker CG Road", "locker", 23.0330, 72.5650),
    ("SkyDrop Locker Prahladnagar", "locker", 23.0130, 72.5110),
    ("SkyDrop Locker Maninagar", "locker", 22.9990, 72.5990),
    ("SkyDrop Locker Vastrapur", "locker", 23.0400, 72.5270),
    ("Rooftop Pad Iscon Tower", "rooftop_pad", 23.0270, 72.5070),
    ("Rooftop Pad Maninagar Mall", "rooftop_pad", 22.9950, 72.6020),
    ("Thaltej Society Gate", "society_gate", 23.0520, 72.5080),
    # Deliberately inside the airport zone (Sprint 4 no-fly test):
    ("Airport Road Society Gate", "society_gate", 23.0720, 72.6280),
    ("Hansol Rooftop Pad", "rooftop_pad", 23.0690, 72.6210),
]
DRONE_SPEC = dict(max_payload_g=2500, range_km=12, cruise_speed_mps=15, battery_wh=300)


def _haversine_km(a: tuple[float, float], b: tuple[float, float]) -> float:
    r = 6371.0
    dlat = math.radians(b[0] - a[0])
    dlng = math.radians(b[1] - a[1])
    x = (math.sin(dlat / 2) ** 2
         + math.cos(math.radians(a[0])) * math.cos(math.radians(b[0])) * math.sin(dlng / 2) ** 2)
    return 2 * r * math.asin(math.sqrt(x))


def _nearest_hub(lat: float, lng: float) -> str:
    return min(HUBS, key=lambda h: _haversine_km((lat, lng), (h[2], h[3])))[0]


def main() -> None:
    SEED.mkdir(parents=True, exist_ok=True)
    DOCS.mkdir(parents=True, exist_ok=True)

    boundary = gpd.read_file(RAW / "amc_boundary.geojson").to_crs(4326)
    area = boundary.geometry.union_all()

    # Validate every point is inside the service boundary (AC1).
    outside = []
    for hid, name, lat, lng, _addr in HUBS:
        if not area.contains(Point(lng, lat)):
            outside.append(f"hub {name}")
    for name, _t, lat, lng in DROP_POINTS:
        if not area.contains(Point(lng, lat)):
            outside.append(f"drop {name}")
    if outside:
        raise SystemExit("Points outside AMC boundary: " + ", ".join(outside))
    print(f"All {len(HUBS)} hubs and {len(DROP_POINTS)} drop points inside boundary.")

    with (SEED / "hubs.csv").open("w", newline="", encoding="utf-8") as fh:
        w = csv.writer(fh)
        w.writerow(["id", "name", "address", "lat", "lng", "opening_time", "closing_time", "auto_accept"])
        for hid, name, lat, lng, addr in HUBS:
            w.writerow([hid, name, addr, lat, lng, "08:00", "22:00", "true"])

    with (SEED / "drop_points.csv").open("w", newline="", encoding="utf-8") as fh:
        w = csv.writer(fh)
        w.writerow(["id", "name", "type", "lat", "lng", "hub_id", "has_locker",
                    "locker_slots", "serviceable", "unserviceable_reason", "opening_hours",
                    "in_airport_zone"])
        for i, (name, typ, lat, lng) in enumerate(DROP_POINTS, start=1):
            in_airport = _haversine_km((lat, lng), AIRPORT) <= 3.0
            has_locker = typ == "locker"
            w.writerow([
                f"dp_{i:03d}", name, typ, lat, lng, _nearest_hub(lat, lng),
                str(has_locker).lower(), 12 if has_locker else 0,
                "true", "", "06:00-23:00", str(in_airport).lower(),
            ])

    with (SEED / "drones.csv").open("w", newline="", encoding="utf-8") as fh:
        w = csv.writer(fh)
        w.writerow(["id", "name", "hub_id", "model", "max_payload_g", "range_km",
                    "cruise_speed_mps", "battery_wh", "battery_pct", "status"])
        n = 0
        for hid, name, *_ in HUBS:
            for k in range(1, 3):  # 2 drones per hub
                n += 1
                w.writerow([f"drn_{n:03d}", f"{name.split()[0]} Drone {k}", hid, "SkyDrop-X1",
                            DRONE_SPEC["max_payload_g"], DRONE_SPEC["range_km"],
                            DRONE_SPEC["cruise_speed_mps"], DRONE_SPEC["battery_wh"], 100, "idle"])
    print(f"Wrote {len(HUBS)} hubs, {len(DROP_POINTS)} drop points, {n} drones.")

    _preview(boundary)
    print("Done. Map: docs/network.png")


def _preview(boundary: gpd.GeoDataFrame) -> None:
    fig, ax = plt.subplots(figsize=(9, 9))
    boundary.boundary.plot(ax=ax, color="#1659D6", linewidth=1.5)
    ax.scatter([h[3] for h in HUBS], [h[2] for h in HUBS], c="#C62F3A", s=160, marker="*",
               label="Hubs", zorder=3)
    ax.scatter([d[3] for d in DROP_POINTS], [d[2] for d in DROP_POINTS], c="#0B7A5A", s=30,
               label="Drop points", zorder=2)
    ax.scatter([AIRPORT[1]], [AIRPORT[0]], c="#4A5568", s=120, marker="^", label="SVPI airport")
    ax.set_title("SkyDrop network: hubs & drop points (Simulated data)")
    ax.legend()
    ax.set_axis_off()
    fig.savefig(DOCS / "network.png", dpi=120, bbox_inches="tight")
    plt.close(fig)


if __name__ == "__main__":
    main()
