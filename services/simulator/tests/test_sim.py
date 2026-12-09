"""Unit tests for the drone state machine and geo helpers (no Redis needed)."""

from app.drone import DroneSim, Waypoint
from app.geo import bearing_deg, destination, haversine_m


def test_haversine_and_bearing():
    # ~111 km per degree of latitude.
    assert abs(haversine_m(0, 0, 1, 0) - 111_195) < 500
    assert abs(bearing_deg(0, 0, 1, 0) - 0) < 1      # due north
    assert abs(bearing_deg(0, 0, 0, 1) - 90) < 1     # due east


def _drone(dist_m=4000.0, **kw):
    start_lat, start_lng = 23.03, 72.56
    wlat, wlng = destination(start_lat, start_lng, 90, dist_m)
    return DroneSim(
        drone_id="drn_t", flight_id="flt_t", lat=start_lat, lng=start_lng,
        out_waypoints=[Waypoint(wlat, wlng, 55)],
        return_waypoints=[Waypoint(start_lat, start_lng, 55)],
        **kw,
    )


def test_4km_route_reaches_drop_in_about_4_5_min():
    d = _drone(4000.0)
    ticks = 0
    while d.phase not in ("lowering",) and ticks < 2000:
        d.tick(1.0)
        ticks += 1
    # ~19 s takeoff + 4000/15 = ~267 s cruise.
    assert 250 <= ticks <= 320, ticks


def test_return_to_hub_turns_back_within_two_ticks():
    d = _drone(4000.0)
    while d.phase != "cruise_out":
        d.tick(1.0)
    d.command("return_to_hub")
    d.tick(1.0)
    d.tick(1.0)
    assert d.phase in ("cruise_back", "landing")


def test_battery_never_below_zero_and_emergency_lands():
    d = _drone(4000.0, battery_wh=0.5)  # drains very fast
    saw_emergency = False
    for _ in range(400):
        d.tick(1.0)
        assert d.battery_pct >= 0.0
        if d.phase == "emergency_landing":
            saw_emergency = True
    # low battery while airborne forced an emergency landing
    assert saw_emergency


def test_full_cycle_completes_to_charging():
    d = _drone(1000.0, lower_seconds=5)
    for _ in range(5000):
        d.tick(1.0)
        if d.phase == "charging":
            break
    assert d.phase == "charging"
    assert d.alt_m == 0.0
