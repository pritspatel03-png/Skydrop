import os

from fastapi.testclient import TestClient

os.environ["SIM_SERVICE_TOKEN"] = "test-token"

from app.main import app  # noqa: E402

client = TestClient(app)


def test_health_ok():
    res = client.get("/sim/v1/health")
    assert res.status_code == 200
    assert res.json() == {"status": "ok"}


def test_status_needs_token():
    res = client.get("/sim/v1/status")
    assert res.status_code == 401
    assert res.json()["error"]["code"] == "UNAUTHORIZED"
