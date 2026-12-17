"""S5-AUTO-00: one test per AUTONOMY.md failsafe (no Redis needed)."""

from app.drone import DroneSim, Waypoint
from app.geo import destination


def _drone(dist_m=6000.0, **kw):
    s_lat, s_lng = 23.03, 72.56
    wlat, wlng = destination(s_lat, s_lng, 90, dist_m)
    return DroneSim(
        drone_id="drn_t", flight_id="flt_t", lat=s_lat, lng=s_lng,
        out_waypoints=[Waypoint(wlat, wlng, 55)],
        return_waypoints=[Waypoint(s_lat, s_lng, 55)], **kw,
    )


def _airborne(d):
    while d.phase == "takeoff":
        d.tick(1.0)


def test_preflight_blocks_takeoff():
    assert DroneSim.preflight_check(battery_pct=20, battery_needed_pct=10,
                                    gps_ok=True, hold_active=False) == "PREFLIGHT_LOW_BATTERY"
    assert DroneSim.preflight_check(battery_pct=100, battery_needed_pct=10,
                                    gps_ok=False, hold_active=False) == "PREFLIGHT_NO_GPS"
    assert DroneSim.preflight_check(battery_pct=100, battery_needed_pct=10,
                                    gps_ok=True, hold_active=True) == "PREFLIGHT_HOLD_ACTIVE"
    assert DroneSim.preflight_check(battery_pct=100, battery_needed_pct=10, gps_ok=True,
                                    hold_active=False, kite_allowed=False) == "PREFLIGHT_KITE_DISABLED"
    assert DroneSim.preflight_check(battery_pct=100, battery_needed_pct=10,
                                    gps_ok=True, hold_active=False) is None


def test_gusts_over_limit_returns_to_hub():
    d = _drone()
    _airborne(d)
    d.gust_ms = 18.0
    tm = d.tick(1.0)
    assert tm.get("reason") == "GUSTS_OVER_LIMIT" and tm.get("actor") == "system"
    assert d.phase in ("cruise_back", "landing")


def test_low_battery_returns_to_hub():
    d = _drone()
    _airborne(d)
    d.battery_pct = 25.0  # below the 30% return threshold, above the 10% emergency floor
    tm = d.tick(1.0)
    assert tm.get("reason") == "LOW_BATTERY"
    assert d.phase in ("cruise_back", "landing")


def test_lost_link_keeps_flying_then_returns():
    d = _drone()
    _airborne(d)
    d.link_ok = False
    reasons = []
    for _ in range(70):
        tm = d.tick(1.0)
        if tm.get("reason"):
            reasons.append((round(d._link_lost_s), tm["reason"]))
    assert "LINK_DEGRADED" in [r for _, r in reasons]  # >10 s: keeps flying
    assert "LOST_LINK" in [r for _, r in reasons]       # >60 s: returns
    assert d.phase in ("cruise_back", "landing")


def test_gps_lost_lands_at_safe_spot():
    d = _drone()
    _airborne(d)
    d.gps_ok = False
    tm = d.tick(1.0)
    assert tm.get("reason") == "GPS_LOST"
    assert d.phase == "emergency_landing"


def test_replan_around_new_zone():
    d = _drone()
    _airborne(d)
    new = destination(23.03, 72.56, 45, 5000.0)
    d.replan([Waypoint(new[0], new[1], 55)])
    tm = d.tick(1.0)
    assert tm.get("reason") == "REPLAN_NOFLY"
    assert d.phase == "cruise_out"  # still flying, on the new route
