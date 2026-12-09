import os

from fastapi.testclient import TestClient

os.environ["ML_SERVICE_TOKEN"] = "test-token"

from app.main import app  # noqa: E402

client = TestClient(app)


def test_health_ok():
    res = client.get("/ml/v1/health")
    assert res.status_code == 200
    assert res.json() == {"status": "ok"}


def test_placeholder_needs_token():
    res = client.post("/ml/v1/eta/predict")
    assert res.status_code == 401
    assert res.json()["error"]["code"] == "UNAUTHORIZED"


def test_placeholder_not_implemented_with_token():
    res = client.post("/ml/v1/eta/predict", headers={"X-Service-Token": "test-token"})
    assert res.status_code == 501
    assert res.json()["error"]["code"] == "NOT_IMPLEMENTED"
