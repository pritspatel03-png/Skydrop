"""SkyDrop ML service (FastAPI), internal only.

/ml/v1/health is open. Every other /ml/v1/* route requires
X-Service-Token == ML_SERVICE_TOKEN, else 401 in the shared error format:
  {"error": {"code": "...", "message": "...", "details": {}}}
"""

import base64
import logging
import os

from fastapi import Depends, FastAPI, Header, Request
from fastapi.responses import JSONResponse

from . import assistant, copilot, eta, llm, risk, speech, summary
from .obs import init_sentry
from .planner import plan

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


@app.on_event("startup")
def load_models() -> None:
    """Load before the first order arrives: the API only waits a few seconds for a score."""
    try:
        risk.score({})
        eta.load()
    except Exception:  # a missing model must not stop the other endpoints
        logging.getLogger("uvicorn.error").exception("Model warm-up failed")


@app.get("/ml/v1/health")
async def health() -> dict:
    return {"status": "ok"}


# Placeholder routers — real work lands in later sprints. All return 501.
PLACEHOLDERS = [
    "/ml/v1/dispatch/mode-choice",
    "/ml/v1/dispatch/plan",
    "/ml/v1/address/parse",
]


def _make_placeholder(path: str):
    async def handler(_token: None = Depends(require_service_token)) -> JSONResponse:
        raise AppError(501, "NOT_IMPLEMENTED", f"{path} is not implemented yet")

    return handler


for _path in PLACEHOLDERS:
    app.post(_path)(_make_placeholder(_path))


@app.post("/ml/v1/routes/plan")
async def plan_route(body: dict, _token: None = Depends(require_service_token)) -> dict:
    try:
        return plan(body)
    except (KeyError, TypeError, ValueError) as exc:
        raise AppError(400, "INVALID_COORDINATES", "from and to need lat and lng") from exc


@app.post("/ml/v1/assistant/turn")
def assistant_turn(body: dict, _token: None = Depends(require_service_token)) -> dict:
    """One message from a customer: typed text or base64 audio."""
    transcript = body.get("text") or ""
    if body.get("audio_b64"):
        try:
            transcript = speech.transcribe(base64.b64decode(body["audio_b64"]))
        except speech.TooLong as exc:
            raise AppError(413, "AUDIO_TOO_LONG", "Voice messages can be up to 30 seconds") from exc
        except (speech.SpeechError, ValueError) as exc:
            raise AppError(502, "SPEECH_PROVIDER_ERROR", "Could not understand the audio") from exc
    if not transcript.strip():
        raise AppError(422, "EMPTY_MESSAGE", "Nothing was said")
    result = assistant.respond({**body, "text": transcript[:500]})
    spoken = speech.speak(result["reply_text"]) if body.get("speak") else None
    return {
        **result,
        "transcript": transcript,
        "reply_audio_b64": base64.b64encode(spoken[0]).decode() if spoken else None,
        "reply_audio_mime": spoken[1] if spoken else None,
    }


@app.post("/ml/v1/copilot/sql")
def copilot_sql(body: dict, _token: None = Depends(require_service_token)) -> dict:
    question = str(body.get("question", "")).strip()[:300]
    try:
        return copilot.ask(question)
    except copilot.Blocked as exc:
        raise AppError(422, "QUERY_BLOCKED", "Only questions that read reports are allowed", {"reason": exc.reason}) from exc
    except llm.LLMUnavailable as exc:
        raise AppError(503, "MODEL_UNAVAILABLE", "The language model is not running. Try one of the suggested questions.") from exc


@app.post("/ml/v1/summary/daily")
def daily_summary(body: dict, _token: None = Depends(require_service_token)) -> dict:
    return summary.write(str(body["date"]), body["numbers"])


@app.post("/ml/v1/risk/score")
def risk_score(body: dict, _token: None = Depends(require_service_token)) -> dict:
    return risk.score(body)


@app.post("/ml/v1/eta/predict")
def eta_predict(body: dict, _token: None = Depends(require_service_token)):
    from .eta import predict

    try:
        if not 1 <= len(body["items"]) <= 500:
            raise ValueError
        return predict(body["items"])
    except (ImportError, FileNotFoundError):
        raise AppError(503, "MODEL_NOT_LOADED", "ETA model unavailable")
    except (TypeError, ValueError, KeyError, AttributeError):
        raise AppError(422, "INVALID_INPUT", "Invalid ETA batch")


@app.post("/ml/v1/medicines/generics")
def lookup(body: dict, _token: None = Depends(require_service_token)):
    from .rx import generics

    try:
        data = generics(body["product_id"], body.get("stock", {}))
    except KeyError:
        raise AppError(404, "NO_SALT_MAPPING", "No mapping")
    if not data["options"]:
        raise AppError(404, "NO_GENERIC_FOUND", "No matching generic")
    return data


@app.post("/ml/v1/prescriptions/parse")
def parse_rx(body: dict, _token: None = Depends(require_service_token)):
    from base64 import b64decode
    from .rx import read_image

    if body.get("mime") not in ("image/jpeg", "image/png", "application/pdf"):
        raise AppError(415, "UNSUPPORTED_TYPE", "Unsupported file")
    try:
        data = b64decode(body["content"], validate=True)
        if len(data) > 5242880:
            raise ValueError
        result = read_image(data, body["mime"])
        if not result["items"] and not result["blocked"]:
            raise ValueError
        return result
    except Exception:
        raise AppError(422, "UNREADABLE_IMAGE", "Manual review required")
