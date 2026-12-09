"""SkyDrop ML service (FastAPI), internal only.

/ml/v1/health is open. Every other /ml/v1/* route requires
X-Service-Token == ML_SERVICE_TOKEN, else 401 in the shared error format:
  {"error": {"code": "...", "message": "...", "details": {}}}
"""

import os

from fastapi import Depends, FastAPI, Header, Request
from fastapi.responses import JSONResponse

from .obs import init_sentry

init_sentry()

_env = os.environ.get("APP_ENV", "dev")
if _env in ("staging", "production") and not os.environ.get("ML_SERVICE_TOKEN"):
    raise SystemExit(f"ML_SERVICE_TOKEN is required when APP_ENV={_env}")


class AppError(Exception):
    def __init__(self, status: int, code: str, message: str, details: dict | None = None):
        self.status = status
        self.code = code
        self.message = message
        self.details = details or {}


app = FastAPI(title="SkyDrop ML", version="0.1.0")


@app.exception_handler(AppError)
async def app_error_handler(_request: Request, exc: AppError) -> JSONResponse:
    return JSONResponse(
        status_code=exc.status,
        content={"error": {"code": exc.code, "message": exc.message, "details": exc.details}},
    )


def require_service_token(x_service_token: str | None = Header(default=None)) -> None:
    expected = os.environ.get("ML_SERVICE_TOKEN")
    if not expected or x_service_token != expected:
        raise AppError(401, "UNAUTHORIZED", "Missing or invalid X-Service-Token")


@app.get("/ml/v1/health")
async def health() -> dict:
    return {"status": "ok"}


# Placeholder routers — real work lands in later sprints. All return 501.
PLACEHOLDERS = [
    "/ml/v1/dispatch/mode-choice",
    "/ml/v1/dispatch/plan",
    "/ml/v1/eta/predict",
    "/ml/v1/address/parse",
    "/ml/v1/prescriptions/parse",
    "/ml/v1/medicines/generics",
    "/ml/v1/routes/plan",
]


def _make_placeholder(path: str):
    async def handler(_token: None = Depends(require_service_token)) -> JSONResponse:
        raise AppError(501, "NOT_IMPLEMENTED", f"{path} is not implemented yet")

    return handler


for _path in PLACEHOLDERS:
    app.post(_path)(_make_placeholder(_path))
