"""Fleet manager: runs one state machine per active drone, ticks on a loop,
publishes telemetry to Redis and keeps a recoverable snapshot per drone."""

from __future__ import annotations

import asyncio
import contextlib
import json
import os
from datetime import datetime, timezone

import redis.asyncio as aioredis

from .drone import CRUISE_W, DroneSim, Waypoint
from .geo import haversine_m


class SimError(Exception):
    def __init__(self, status: int, code: str, message: str, details: dict | None = None):
        self.status = status
        self.code = code
        self.message = message
        self.details = details or {}


def _route_len_m(start: tuple[float, float], wps: list[Waypoint]) -> float:
    total = 0.0
    lat, lng = start
    for w in wps:
        total += haversine_m(lat, lng, w.lat, w.lng)
        lat, lng = w.lat, w.lng
    return total


class FleetManager:
    def __init__(self) -> None:
        self.drones: dict[str, DroneSim] = {}
        self.gust_ms: float = 0.0  # fleet-wide weather the failsafes react to
        self.speed_multiplier: float = float(os.environ.get("SIM_SPEED_MULTIPLIER", "1"))
        # Telemetry publishes per simulated second (1 = every tick).
        self.telemetry_hz: float = float(os.environ.get("TELEMETRY_HZ", "1"))
        self._redis: aioredis.Redis | None = None
        self._stop = asyncio.Event()
        self._task: asyncio.Task | None = None

    # ---- lifecycle ------------------------------------------------------
    async def start(self) -> None:
        self._redis = aioredis.from_url(os.environ.get("REDIS_URL", "redis://redis:6379"))
        self._stop.clear()
        self._task = asyncio.create_task(self._loop())

    async def stop(self) -> None:
        self._stop.set()
        if self._task:
            await self._task
        if self._redis:
            await self._redis.aclose()

    # ---- control --------------------------------------------------------
    def start_flight(self, payload: dict) -> None:
        drone_id = payload["drone_id"]
        existing = self.drones.get(drone_id)
        # A charging drone may take off again; the API checks it has enough battery.
        if existing is not None and not existing.done and existing.phase != "charging":
            raise SimError(409, "DRONE_BUSY", f"Drone {drone_id} is already flying")

        start = (payload["start"]["lat"], payload["start"]["lng"])
        out = [Waypoint(w["lat"], w["lng"], w.get("alt_m", 55.0)) for w in payload.get("waypoints", [])]
        back = [
            Waypoint(w["lat"], w["lng"], w.get("alt_m", 55.0))
            for w in payload.get("return_waypoints", [])
        ] or [Waypoint(start[0], start[1], 55.0)]
        if len(out) < 1:
            raise SimError(422, "INVALID_ROUTE", "At least one waypoint is required")

        total_m = _route_len_m(start, out) + _route_len_m((out[-1].lat, out[-1].lng), back)
        range_km = payload.get("range_km")
        if range_km is not None and total_m > float(range_km) * 1000:
            raise SimError(422, "INVALID_ROUTE", "Route is longer than the drone range")

        # AUTONOMY.md pre-flight check: refuse take-off (so the order can move to a
        # bike) unless battery, GPS, holds and kite settings allow it.
        battery_pct = float(payload.get("battery_pct", 100.0))
        battery_wh = float(payload.get("battery_wh", 300.0))
        speed = float(payload.get("cruise_speed_mps", 15.0))
        needed_pct = CRUISE_W * ((total_m / max(speed, 1.0)) / 3600.0) / battery_wh * 100.0
        reason = DroneSim.preflight_check(
            battery_pct=battery_pct, battery_needed_pct=needed_pct,
            gps_ok=bool(payload.get("gps_ok", True)),
            hold_active=bool(payload.get("hold_active", False)),
            kite_allowed=bool(payload.get("kite_allowed", True)),
        )
        if reason is not None:
            raise SimError(409, "PREFLIGHT_FAILED", "Pre-flight check failed", {"reason": reason})

        self.drones[drone_id] = DroneSim(
            drone_id=drone_id,
            flight_id=payload["flight_id"],
            lat=start[0],
            lng=start[1],
            out_waypoints=out,
            return_waypoints=back,
            cruise_speed_mps=float(payload.get("cruise_speed_mps", 15.0)),
            cruise_alt_m=float(out[0].alt_m),
            lower_seconds=float(payload.get("lower_seconds", 30.0)),
            battery_pct=battery_pct,
            battery_wh=battery_wh,
            payload_kg=float(payload.get("payload_kg", 1.0)),
            gust_ms=self.gust_ms,
            kite_mode=bool(payload.get("kite_mode", False)),
        )

    def command(self, drone_id: str, action: str) -> None:
        d = self.drones.get(drone_id)
        if d is None:
            raise SimError(404, "DRONE_NOT_FOUND", f"No active flight for {drone_id}")
        d.command(action)

    def set_weather(self, gust_ms: float) -> None:
        """Set the fleet-wide gust; failsafes react on the next tick."""
        self.gust_ms = float(gust_ms)
        for d in self.drones.values():
            d.gust_ms = self.gust_ms

    def set_fault(self, drone_id: str, *, link: bool | None = None, gps: bool | None = None) -> None:
        """Inject a link/GPS fault (demo + tests). link=False simulates a lost link."""
        d = self.drones.get(drone_id)
        if d is None:
            raise SimError(404, "DRONE_NOT_FOUND", f"No active flight for {drone_id}")
        if link is not None:
            d.link_ok = link
        if gps is not None:
            d.gps_ok = gps

    def replan(self, drone_id: str, waypoints: list[dict]) -> None:
        d = self.drones.get(drone_id)
        if d is None:
            raise SimError(404, "DRONE_NOT_FOUND", f"No active flight for {drone_id}")
        d.replan([Waypoint(w["lat"], w["lng"], w.get("alt_m", 55.0)) for w in waypoints])

    def list_drones(self) -> list[dict]:
        return [
            {
                "drone_id": d.drone_id,
                "state": d.phase,
                "lat": round(d.lat, 6),
                "lng": round(d.lng, 6),
                "alt_m": round(d.alt_m, 1),
                "battery_pct": round(d.battery_pct, 1),
            }
            for d in self.drones.values()
        ]

    def set_config(self, speed_multiplier: float) -> None:
        self.speed_multiplier = max(0.1, float(speed_multiplier))

    # ---- loop -----------------------------------------------------------
    async def _loop(self) -> None:
        tick = 0
        # Publish every Nth simulated second so the stream matches TELEMETRY_HZ.
        every = max(1, round(1.0 / self.telemetry_hz)) if self.telemetry_hz > 0 else 1
        while not self._stop.is_set():
            tick += 1
            ts = datetime.now(timezone.utc).isoformat()
            publish = tick % every == 0
            for d in list(self.drones.values()):
                msg = d.tick(1.0)
                msg["ts"] = ts
                if publish and self._redis is not None:
                    with contextlib.suppress(Exception):
                        await self._redis.publish("telemetry", json.dumps(msg))
                        await self._redis.hset(f"sim:drone:{d.drone_id}", mapping={"state": json.dumps(msg)})
                if d.done:
                    self.drones.pop(d.drone_id, None)
            await asyncio.sleep(1.0 / self.speed_multiplier)
