"""Single-drone flight state machine, movement and battery model.

Phases: takeoff -> cruise_out -> lowering -> cruise_back -> landing -> landed
-> charging. Commands switch to holding / cruise_back / emergency_landing.
One tick advances one simulated second.
"""

from __future__ import annotations

import random
from dataclasses import dataclass, field

from .geo import bearing_deg, destination, haversine_m

CLIMB_MPS = 3.0
CRUISE_W = 220.0
HOVER_W = 300.0
CHARGE_PCT_PER_S = 80.0 / (45 * 60)  # 20% -> 100% in 45 min
WIND_NOISE_M = 2.0
EMERGENCY_BATTERY_PCT = 10.0

# AUTONOMY.md failsafe thresholds. The simulator owns these; overrides are commands.
GUST_LIMIT_MS = 16.0        # gusts over this -> return to hub
RESERVE_PCT = 25.0          # pre-flight needs battery >= needed + this reserve
LOW_BATTERY_RETURN_PCT = 30.0  # below this mid-flight -> return to nearest hub
LINK_DEGRADE_S = 10.0       # lost link over 10 s -> keep flying the approved route
LINK_RETURN_S = 60.0        # lost link over 60 s -> return to hub

MOVING_PHASES = {"takeoff", "cruise_out", "cruise_back", "landing"}
HOVER_PHASES = {"lowering", "holding", "emergency_landing"}


@dataclass
class Waypoint:
    lat: float
    lng: float
    alt_m: float = 55.0


@dataclass
class DroneSim:
    drone_id: str
    flight_id: str
    lat: float
    lng: float
    out_waypoints: list[Waypoint]
    return_waypoints: list[Waypoint]
    cruise_speed_mps: float = 15.0
    cruise_alt_m: float = 55.0
    lower_seconds: float = 30.0
    battery_pct: float = 100.0
    battery_wh: float = 300.0
    payload_kg: float = 1.0

    alt_m: float = 0.0
    phase: str = "takeoff"
    heading_deg: float = 0.0
    speed_mps: float = 0.0
    # Environment / link state the failsafes react to (set by the fleet manager).
    gust_ms: float = 0.0
    link_ok: bool = True
    gps_ok: bool = True
    kite_mode: bool = False
    _wp_i: int = 0
    _lower_left: float = 0.0
    _resume_phase: str = "cruise_out"
    _active_wps: list[Waypoint] = field(default_factory=list)
    _link_lost_s: float = 0.0
    _fired: set[str] = field(default_factory=set)  # reason codes already emitted

    def __post_init__(self) -> None:
        self._active_wps = list(self.out_waypoints)
        self._lower_left = self.lower_seconds

    @staticmethod
    def preflight_check(*, battery_pct: float, battery_needed_pct: float,
                        gps_ok: bool, hold_active: bool, kite_allowed: bool = True) -> str | None:
        """Return a reason code if the drone must NOT take off, else None."""
        if hold_active:
            return "PREFLIGHT_HOLD_ACTIVE"
        if not gps_ok:
            return "PREFLIGHT_NO_GPS"
        if battery_pct < battery_needed_pct + RESERVE_PCT:
            return "PREFLIGHT_LOW_BATTERY"
        if not kite_allowed:
            return "PREFLIGHT_KITE_DISABLED"
        return None

    # ---- commands -------------------------------------------------------
    def command(self, action: str) -> None:
        if action == "pause":
            if self.phase != "holding":
                self._resume_phase = self.phase
                self.phase = "holding"
                self.speed_mps = 0.0
        elif action == "resume":
            if self.phase == "holding":
                self.phase = self._resume_phase
        elif action == "return_to_hub":
            self._active_wps = list(self.return_waypoints)
            self._wp_i = 0
            self.phase = "cruise_back"
        elif action == "emergency_land":
            self.phase = "emergency_landing"
            self.speed_mps = 0.0

    def replan(self, out_waypoints: list[Waypoint]) -> None:
        """Re-plan around a new no-fly zone: swap the remaining outbound route."""
        if self.phase in ("cruise_out", "takeoff"):
            self._active_wps = list(out_waypoints)
            self._wp_i = 0
            self._fired.discard("REPLAN_NOFLY")
            self._pending_replan = True

    _pending_replan: bool = False

    @property
    def done(self) -> bool:
        return self.phase == "charging" and self.battery_pct >= 100.0

    def _return_to_hub(self) -> None:
        self._active_wps = list(self.return_waypoints)
        self._wp_i = 0
        self.phase = "cruise_back"

    def _emit(self, reason: str) -> str | None:
        """Report a failsafe reason once; None if already reported this episode."""
        if reason in self._fired:
            return None
        self._fired.add(reason)
        return reason

    def _failsafes(self, dt: float) -> str | None:
        """Run AUTONOMY.md failsafes; return a reason code if one fired this tick."""
        airborne = self.phase in MOVING_PHASES or self.phase in HOVER_PHASES
        if self._pending_replan:
            self._pending_replan = False
            return self._emit("REPLAN_NOFLY")
        if not airborne:
            return None
        # GPS lost -> land at the nearest safe spot.
        if not self.gps_ok and self.phase != "emergency_landing":
            self.phase = "emergency_landing"
            self.speed_mps = 0.0
            return self._emit("GPS_LOST")
        # Lost link: keep flying the approved route; over 60 s return to hub.
        if not self.link_ok:
            self._link_lost_s += dt
        else:
            self._link_lost_s = 0.0
            self._fired.discard("LINK_DEGRADED")
        if self._link_lost_s > LINK_RETURN_S and self.phase != "cruise_back":
            self._return_to_hub()
            return self._emit("LOST_LINK")
        if self._link_lost_s > LINK_DEGRADE_S:
            return self._emit("LINK_DEGRADED")  # keep flying, just report
        # Gusts over the limit -> return to hub.
        if self.gust_ms > GUST_LIMIT_MS and self.phase not in ("cruise_back", "landing"):
            self._return_to_hub()
            return self._emit("GUSTS_OVER_LIMIT")
        # Low battery -> return to nearest hub (the order moves to a bike, API side).
        if self.battery_pct <= LOW_BATTERY_RETURN_PCT and self.phase not in ("cruise_back", "landing", "emergency_landing"):
            self._return_to_hub()
            return self._emit("LOW_BATTERY")
        return None

    # ---- one simulated second ------------------------------------------
    def tick(self, dt: float = 1.0) -> dict:
        self._drain(dt)
        event = self._failsafes(dt)
        if self.phase in MOVING_PHASES or self.phase in HOVER_PHASES:
            if self.battery_pct <= EMERGENCY_BATTERY_PCT and self.phase != "emergency_landing":
                self.phase = "emergency_landing"
                self.speed_mps = 0.0
                event = event or self._emit("BATTERY_CRITICAL")

        getattr(self, f"_phase_{self.phase}")(dt)
        tm = self.telemetry()
        if event:
            tm["event"] = "failsafe"
            tm["reason"] = event
            tm["actor"] = "system"
        return tm

    # ---- phases ---------------------------------------------------------
    def _phase_takeoff(self, dt: float) -> None:
        self.alt_m = min(self.cruise_alt_m, self.alt_m + CLIMB_MPS * dt)
        self.speed_mps = CLIMB_MPS
        if self.alt_m >= self.cruise_alt_m:
            self.phase = "cruise_out"
            self._wp_i = 0
            self._active_wps = list(self.out_waypoints)

    def _cruise(self, dt: float, on_arrive: str) -> None:
        if self._wp_i >= len(self._active_wps):
            self.phase = on_arrive
            return
        target = self._active_wps[self._wp_i]
        dist = haversine_m(self.lat, self.lng, target.lat, target.lng)
        step = self.cruise_speed_mps * dt
        self.speed_mps = self.cruise_speed_mps
        if step >= dist:
            self.lat, self.lng = target.lat, target.lng
            self._wp_i += 1
            if self._wp_i >= len(self._active_wps):
                self.phase = on_arrive
        else:
            self.heading_deg = bearing_deg(self.lat, self.lng, target.lat, target.lng)
            self.lat, self.lng = destination(self.lat, self.lng, self.heading_deg, step)
            # small wind jitter so tracks look real
            self.lat += random.uniform(-WIND_NOISE_M, WIND_NOISE_M) / 111_320
            self.lng += random.uniform(-WIND_NOISE_M, WIND_NOISE_M) / 111_320

    def _phase_cruise_out(self, dt: float) -> None:
        self._cruise(dt, on_arrive="lowering")
        if self.phase == "lowering":
            self._lower_left = self.lower_seconds

    def _phase_lowering(self, dt: float) -> None:
        self.speed_mps = 0.0
        self._lower_left -= dt
        if self._lower_left <= 0:
            self.phase = "cruise_back"
            self._wp_i = 0
            self._active_wps = list(self.return_waypoints)

    def _phase_cruise_back(self, dt: float) -> None:
        self._cruise(dt, on_arrive="landing")

    def _phase_landing(self, dt: float) -> None:
        self.alt_m = max(0.0, self.alt_m - CLIMB_MPS * dt)
        self.speed_mps = CLIMB_MPS
        if self.alt_m <= 0:
            self.phase = "charging"
            self.speed_mps = 0.0

    def _phase_emergency_landing(self, dt: float) -> None:
        self.alt_m = max(0.0, self.alt_m - CLIMB_MPS * dt)
        if self.alt_m <= 0:
            self.phase = "landed"

    def _phase_holding(self, dt: float) -> None:
        self.speed_mps = 0.0

    def _phase_landed(self, dt: float) -> None:
        self.phase = "charging"

    def _phase_charging(self, dt: float) -> None:
        self.speed_mps = 0.0
        self.alt_m = 0.0
        self.battery_pct = min(100.0, self.battery_pct + CHARGE_PCT_PER_S * dt)

    # ---- battery --------------------------------------------------------
    def _drain(self, dt: float) -> None:
        if self.phase in ("charging", "landed"):
            return
        power = HOVER_W if self.phase in HOVER_PHASES else CRUISE_W
        power *= 1 + 0.10 * self.payload_kg
        # Wh -> J (x3600); drain as a percentage of the pack.
        drain = power * (dt / 3600.0) / self.battery_wh * 100.0
        self.battery_pct = max(0.0, self.battery_pct - drain)

    def telemetry(self) -> dict:
        return {
            "flight_id": self.flight_id,
            "drone_id": self.drone_id,
            "lat": round(self.lat, 6),
            "lng": round(self.lng, 6),
            "alt_m": round(self.alt_m, 1),
            "heading_deg": round(self.heading_deg, 1),
            "speed_mps": round(self.speed_mps, 1),
            "battery_pct": round(self.battery_pct, 1),
            "phase": self.phase,
        }
