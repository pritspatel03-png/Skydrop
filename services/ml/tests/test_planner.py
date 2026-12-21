import random

from shapely.geometry import LineString, Polygon

from app.planner import plan

SQUARE = [[72.57, 23.03], [72.58, 23.03], [72.58, 23.04], [72.57, 23.04], [72.57, 23.03]]
ZONE = {"id": "zn_test", "zone_type": "red", "geometry": {"type": "Polygon", "coordinates": [SQUARE]}}


def test_no_segment_crosses_a_restricted_polygon():
    rng = random.Random(42)
    wall = Polygon(SQUARE)
    planned = 0
    for _ in range(200):
        a, b = ({"lat": rng.uniform(23.01, 23.06), "lng": rng.uniform(72.55, 72.60)} for _ in range(2))
        out = plan({"from": a, "to": b, "zones": [ZONE]})
        if not out["waypoints"]:
            assert out["reason"] in ("START_IN_RESTRICTED", "END_IN_RESTRICTED")
            continue
        planned += 1
        points = [(p["lng"], p["lat"]) for p in out["waypoints"]]
        assert not any(LineString(s).intersects(wall) for s in zip(points, points[1:]))
    assert planned > 150


def test_destination_inside_red_zone():
    out = plan({"from": {"lat": 23.02, "lng": 72.56}, "to": {"lat": 23.035, "lng": 72.575}, "zones": [ZONE]})
    assert (out["feasible"], out["reason"]) == (False, "END_IN_RESTRICTED")


def test_detour_is_reported():
    out = plan({"from": {"lat": 23.035, "lng": 72.56}, "to": {"lat": 23.035, "lng": 72.59}, "zones": [ZONE]})
    assert out["feasible"] and out["detour_pct"] > 0 and out["zones_avoided"] == ["zn_test"]
