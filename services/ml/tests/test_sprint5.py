from fastapi.testclient import TestClient
from app.main import app
from app.rx import match, parse_lines, generics

client = TestClient(app)


def test_eta_batch(monkeypatch):
    monkeypatch.setenv("ML_SERVICE_TOKEN", "local-test")
    item = dict(order_id="sample", items_count=3, distance_km=2, ts="2026-11-02T08:00:00Z")
    res = client.post(
        "/ml/v1/eta/predict",
        headers={"X-Service-Token": "local-test"},
        json={"items": [item] * 100},
    )
    assert res.status_code == 200
    assert len(res.json()["items"]) == 100
    row = res.json()["items"][0]
    assert row["p10_min"] < row["p50_min"] < row["p90_min"]
    assert len(row["legs"]) == 4


def test_generic_strength_and_source():
    option = generics("prd_SKD0041", {"JA0258": ["hub_01"]})["options"][0]
    assert option["source"] == "jan_aushadhi"
    assert option["saving_pct"] > 0 and option["in_stock_hub_ids"] == ["hub_01"]
    assert match("telma4080mg")[0] is None


def test_rx_controlled_and_unreadable():
    result = parse_lines([("1.Fentora100mcg1-0-0x2days", 0.95), ("2.unknown", 0.2)])
    assert result["blocked"][0]["matched"]["schedule"] == "X"
    assert result["items"][0]["matched"] is None
    assert "LOW_CONFIDENCE_LINE_2" in result["warnings"]


def test_fallback_keeps_schedule_x_blocked(monkeypatch):
    import http.client
    import json
    from PIL import Image
    from app.rx import fallback

    monkeypatch.setenv("RX_LOCAL_VISION_MODEL", "test")
    monkeypatch.setattr(http.client.HTTPConnection, "request", lambda *args: None)

    class Reply:
        status = 200

        def read(self, limit):
            return json.dumps({"response": json.dumps({"lines": ["1.Fentora100mcg1-0-0x2days"]})})

    monkeypatch.setattr(http.client.HTTPConnection, "getresponse", lambda self: Reply())
    result = fallback(parse_lines([("1.unreadable", 0.2)]), Image.new("RGB", (8, 8)))
    assert result["fallback_used"] and not result["items"]
    assert result["blocked"][0]["matched"]["schedule"] == "X"
