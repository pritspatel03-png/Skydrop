import os

from fastapi.testclient import TestClient

os.environ["SIM_SERVICE_TOKEN"] = "test-token"

from app.main import app  # noqa: E402

client = TestClient(app)


def test_health_ok():
    res = client.get("/sim/v1/health")
    assert res.status_code == 200
    assert res.json() == {"status": "ok"}


def test_drones_needs_token():
    res = client.get("/sim/v1/drones")
    assert res.status_code == 401
    assert res.json()["error"]["code"] == "BAD_SERVICE_TOKEN"


def test_flight_on_busy_drone_returns_409():
    h = {"X-Service-Token": "test-token"}
    flight = {
        "flight_id": "flt_h1", "drone_id": "drn_h1",
        "start": {"lat": 23.03, "lng": 72.56},
        "waypoints": [{"lat": 23.034, "lng": 72.585, "alt_m": 55}],
        "cruise_speed_mps": 15, "lower_seconds": 30,
    }
    assert client.post("/sim/v1/flights", json=flight, headers=h).status_code == 202
    assert client.post("/sim/v1/flights", json=flight, headers=h).status_code == 409


def test_route_over_range_returns_422():
    h = {"X-Service-Token": "test-token"}
    flight = {
        "flight_id": "flt_h2", "drone_id": "drn_h2",
        "start": {"lat": 23.03, "lng": 72.56},
        "waypoints": [{"lat": 23.30, "lng": 72.90, "alt_m": 55}],  # ~45 km
        "range_km": 12,
    }
    res = client.post("/sim/v1/flights", json=flight, headers=h)
    assert res.status_code == 422
    assert res.json()["error"]["code"] == "INVALID_ROUTE"
