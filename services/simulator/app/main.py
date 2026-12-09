"""SkyDrop simulator.

- Background asyncio loop publishes a heartbeat to Redis channel "telemetry"
  every second: {"type": "heartbeat", "ts": "<ISO>"}.
- Internal FastAPI on port 8200: /sim/v1/health is open; other /sim/v1/* routes
  require X-Service-Token == SIM_SERVICE_TOKEN (401 otherwise, shared error format).
"""

import asyncio
import contextlib
import json
import os
from datetime import datetime, timezone

import redis.asyncio as aioredis
from fastapi import Depends, FastAPI, Header, Request
from fastapi.responses import JSONResponse


class AppError(Exception):
    def __init__(self, status: int, code: str, message: str, details: dict | None = None):
        self.status = status
        self.code = code
        self.message = message
        self.details = details or {}


async def heartbeat_loop(stop: asyncio.Event) -> None:
    client = aioredis.from_url(os.environ.get("REDIS_URL", "redis://redis:6379"))
    try:
        while not stop.is_set():
            msg = {"type": "heartbeat", "ts": datetime.now(timezone.utc).isoformat()}
            with contextlib.suppress(Exception):  # keep ticking even if Redis blips
                await client.publish("telemetry", json.dumps(msg))
            await asyncio.sleep(1)
    finally:
        await client.aclose()


app = FastAPI(title="SkyDrop Simulator", version="0.1.0")
_stop = asyncio.Event()
_task: asyncio.Task | None = None


@app.on_event("startup")
async def _start() -> None:
    global _task
    _stop.clear()
    _task = asyncio.create_task(heartbeat_loop(_stop))


@app.on_event("shutdown")
async def _shutdown() -> None:
    _stop.set()
    if _task:
        await _task


@app.exception_handler(AppError)
async def app_error_handler(_request: Request, exc: AppError) -> JSONResponse:
    return JSONResponse(
        status_code=exc.status,
        content={"error": {"code": exc.code, "message": exc.message, "details": exc.details}},
    )


def require_service_token(x_service_token: str | None = Header(default=None)) -> None:
    expected = os.environ.get("SIM_SERVICE_TOKEN")
    if not expected or x_service_token != expected:
        raise AppError(401, "UNAUTHORIZED", "Missing or invalid X-Service-Token")


@app.get("/sim/v1/health")
async def health() -> dict:
    return {"status": "ok"}


@app.get("/sim/v1/status")
async def status(_token: None = Depends(require_service_token)) -> dict:
    return {"running": _task is not None and not _task.done()}
