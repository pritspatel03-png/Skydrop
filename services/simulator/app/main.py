"""SkyDrop drone simulator.

- A FleetManager runs one state machine per active drone and publishes telemetry
  to Redis channel "telemetry" once per simulated second (speed_multiplier scales
  wall-clock). State per drone is mirrored to a Redis hash sim:drone:{id}.
- Internal FastAPI on port 8200: /sim/v1/health is open; other /sim/v1/* routes
  require X-Service-Token == SIM_SERVICE_TOKEN (shared error format otherwise).
"""

import os

from fastapi import Depends, FastAPI, Header, Request
from fastapi.responses import JSONResponse

from .manager import FleetManager, SimError
from .obs import init_sentry

init_sentry()

_env = os.environ.get("APP_ENV", "dev")
if _env in ("staging", "production") and not os.environ.get("SIM_SERVICE_TOKEN"):
    raise SystemExit(f"SIM_SERVICE_TOKEN is required when APP_ENV={_env}")

app = FastAPI(title="SkyDrop Simulator", version="0.2.0")
manager = FleetManager()


@app.on_event("startup")
async def _start() -> None:
    await manager.start()


@app.on_event("shutdown")
async def _shutdown() -> None:
    await manager.stop()


@app.exception_handler(SimError)
async def sim_error_handler(_request: Request, exc: SimError) -> JSONResponse:
    return JSONResponse(
        status_code=exc.status,
        content={"error": {"code": exc.code, "message": exc.message, "details": exc.details}},
    )


def require_service_token(x_service_token: str | None = Header(default=None)) -> None:
    expected = os.environ.get("SIM_SERVICE_TOKEN")
    if not expected or x_service_token != expected:
        raise SimError(401, "BAD_SERVICE_TOKEN", "Missing or invalid X-Service-Token")


@app.get("/sim/v1/health")
async def health() -> dict:
    return {"status": "ok"}


@app.post("/sim/v1/flights", status_code=202)
async def create_flight(body: dict, _t: None = Depends(require_service_token)) -> dict:
    manager.start_flight(body)
    return {"accepted": True}


@app.get("/sim/v1/drones")
async def list_drones(_t: None = Depends(require_service_token)) -> dict:
    return {"items": manager.list_drones()}


@app.post("/sim/v1/drones/{drone_id}/command")
async def command(drone_id: str, body: dict, _t: None = Depends(require_service_token)) -> dict:
    """Supervisor override (AUTONOMY.md): pause/resume/return_to_hub/emergency_land.

    These are the only human actions. The simulator decides how to carry them out
    safely; there is no manual flight control (no heading/altitude/throttle input).
    """
    action = body.get("action")
    if action not in {"pause", "resume", "return_to_hub", "emergency_land"}:
        raise SimError(422, "BAD_ACTION", "Unknown command action")
    manager.command(drone_id, action)
    return {"accepted": True}


@app.post("/sim/v1/weather")
async def set_weather(body: dict, _t: None = Depends(require_service_token)) -> dict:
    """Set the fleet-wide gust (m/s). Gusts over the limit trigger the return failsafe."""
    manager.set_weather(float(body.get("gust_ms", 0)))
    return {"gust_ms": manager.gust_ms}


@app.post("/sim/v1/drones/{drone_id}/fault")
async def set_fault(drone_id: str, body: dict, _t: None = Depends(require_service_token)) -> dict:
    """Inject a link/GPS fault (demo + tests), e.g. {"link": false} loses the link."""
    manager.set_fault(drone_id, link=body.get("link"), gps=body.get("gps"))
    return {"accepted": True}


@app.post("/sim/v1/drones/{drone_id}/replan")
async def replan(drone_id: str, body: dict, _t: None = Depends(require_service_token)) -> dict:
    """Re-plan the outbound route around a new no-fly zone."""
    manager.replan(drone_id, body.get("waypoints", []))
    return {"accepted": True}


@app.post("/sim/v1/config")
async def set_config(body: dict, _t: None = Depends(require_service_token)) -> dict:
    manager.set_config(body.get("speed_multiplier", 1))
    return {"speed_multiplier": manager.speed_multiplier}
