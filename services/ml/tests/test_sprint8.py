import io
from datetime import date, timedelta

import h3
import numpy as np
import pytest
from fastapi.testclient import TestClient
from PIL import Image, ImageDraw

from app import address, coldchain, pod, refill
from app.hubplan import plan_hubs
from app.main import app

HERE = {"lat": 23.03, "lng": 72.55}
NOW = "2026-12-01T10:00:00+00:00"


def city(k, **extra):
    centre = h3.latlng_to_cell(HERE["lat"], HERE["lng"], 8)
    cells = [{"h3": c, "orders_per_day": 1 + i % 7}
             for i, c in enumerate(sorted(h3.grid_disk(centre, 10)))]
    return {"k": k, "range_km": 2.0, "cells": cells, "keep_existing_hubs": True,
            "exclude_yellow": True, "zones": [],
            "hubs": [{"id": "hub_1", **HERE}], **extra}


def test_increasing_k_never_decreases_coverage_and_solves_under_5s():
    runs = [plan_hubs(city(k)) for k in range(1, 7)]
    pct = [r["coverage_pct"] for r in runs]
    assert pct == sorted(pct) and pct[-1] > pct[0]
    assert all(r["solve_time_ms"] < 5000 for r in runs)


def test_k3_with_existing_hubs_reproduces_at_least_current_coverage():
    out = plan_hubs(city(3))
    assert out["coverage_pct"] >= out["current"]["coverage_pct"]
    assert any(h["existing_hub_id"] == "hub_1" for h in out["hubs"])


def test_suggested_hubs_are_never_inside_red_zones():
    red = {"zone_type": "red", "geometry": {"type": "Polygon", "coordinates": [[
        [72.56, 23.00], [72.60, 23.00], [72.60, 23.06], [72.56, 23.06], [72.56, 23.00]]]}}
    out = plan_hubs(city(4, zones=[red]))
    for hub in out["hubs"]:
        c = hub["center"]
        assert not (72.56 <= c["lng"] <= 72.60 and 23.00 <= c["lat"] <= 23.06)


def orders(*gaps):
    day, out = date(2026, 9, 1), [{"date": "2026-09-01", "qty": 1}]
    for gap in gaps:
        day += timedelta(days=gap)
        out.append({"date": str(day), "qty": 1})
    return out


def test_below_3_orders_the_baseline_is_used_and_labelled():
    out = refill.predict(orders(30))
    assert out["method"] == "baseline" and out["regular"] is False


def test_irregular_products_return_not_regular():
    assert refill.predict(orders(7, 80, 12))["status"] == "NOT_REGULAR"


def test_regular_history_gives_a_date_range_from_the_model():
    out = refill.predict(orders(30, 29, 31))
    assert out["method"] == "model" and out["runout_from"] < out["runout_to"]
    assert set(out) == {"status", "regular", "method", "orders", "interval_days",
                        "runout_from", "runout_to"}


def test_model_never_recommends_less_protection_than_the_physics_baseline():
    order = list(coldchain.BOXES)
    for route in (3, 10, 27, 45, 90):
        for outside in (12, 25, 34, 44):
            for mode in ("bike", "drone"):
                out = coldchain.risk(route, outside, mode)
                newton = {b: coldchain.physics(b, route, outside, mode) for b in order}
                assert order.index(out["recommended"]) >= order.index(coldchain._pick(newton))


def test_drone_is_paused_above_the_temperature_limit():
    assert coldchain.risk(10, 41, "drone", drone_limit_c=38)["drone_paused"]


def test_shadow_mode_returns_the_rule_and_logs_both(caplog):
    row = {"distance_m": 500, "landmark_match": 1, "pincode_match": 1, "area_match": 1,
           "confidence": 0.8}
    with caplog.at_level("INFO", logger="uvicorn.error"):
        out = address.classify(row)
    assert out["method"] == "rule_v1" and out["flag"] is True and "shadow" in out
    assert "address_shadow" in caplog.text


def photo(colour=(90, 120, 150), at=100):
    img = Image.new("RGB", (480, 360), colour)
    ImageDraw.Draw(img).rectangle([at, 150, at + 150, 260], fill=(176, 130, 82))
    out = io.BytesIO()
    img.save(out, "JPEG")
    return out.getvalue()


def test_reused_photo_is_caught_and_every_review_has_a_reason():
    first, _ = pod.check(photo(), [], HERE, HERE, NOW, NOW)
    again, _ = pod.check(photo(), [{"id": "pod_1", "phash": first["phash"]}], HERE, HERE, NOW, NOW)
    assert again["result"] == "REVIEW" and "REUSED_PHOTO" in again["reasons"]


def test_far_late_and_dark_photos_get_reason_codes():
    far = {"lat": 23.06, "lng": 72.55}
    out, _ = pod.check(photo((3, 3, 3), at=0), [], far, HERE, "2026-12-01T12:00:00+00:00", NOW)
    assert {"FAR_FROM_DROP", "TIME_MISMATCH"} <= set(out["reasons"])
    assert out["result"] == "REVIEW"


def test_faces_are_blurred_before_saving(monkeypatch):
    # A drawn image has no face, so the detector's answer is injected; the blur is real.
    rng = np.random.default_rng(1)
    noisy = rng.integers(0, 255, (200, 200, 3), dtype=np.uint8)
    out = pod.blur_faces(noisy, [(60, 60, 80, 80)])
    assert out[60:140, 60:140].std() < noisy[60:140, 60:140].std()
    assert np.array_equal(out[:40], noisy[:40])
    monkeypatch.setattr(pod, "find_faces", lambda _image: [(100, 100, 80, 80)])
    result, saved = pod.check(photo(), [], HERE, HERE, NOW, NOW)
    assert result["faces_blurred"] == 1 and saved[:2] == b"\xff\xd8"


@pytest.mark.parametrize("path", ["/ml/v1/hubs/plan", "/ml/v1/pod/check", "/ml/v1/coldchain/risk",
                                  "/ml/v1/refill/predict", "/ml/v1/address/mismatch"])
def test_new_endpoints_need_the_service_token(path, monkeypatch):
    monkeypatch.setenv("ML_SERVICE_TOKEN", "t")
    client = TestClient(app)
    assert client.post(path, json={}).status_code == 401
    assert client.post(path, json={}, headers={"X-Service-Token": "t"}).status_code == 422


def test_coldchain_endpoint_returns_probabilities(monkeypatch):
    monkeypatch.setenv("ML_SERVICE_TOKEN", "t")
    out = TestClient(app).post("/ml/v1/coldchain/risk", headers={"X-Service-Token": "t"},
                               json={"route_min": 27, "outside_c": 34, "mode": "bike"}).json()
    assert [o["box"] for o in out["options"]] == list(coldchain.BOXES)


def test_a_huge_image_is_refused_before_it_is_decoded():
    from PIL import Image

    buf = io.BytesIO()
    Image.new("1", (5000, 5000)).save(buf, "PNG")  # 25 million pixels, a few KB on the wire
    assert len(buf.getvalue()) < 100_000
    with pytest.raises(ValueError):
        pod.decode(buf.getvalue())


def test_service_token_is_checked_and_wrong_or_empty_tokens_are_refused(monkeypatch):
    monkeypatch.setenv("ML_SERVICE_TOKEN", "a-long-test-token")
    client = TestClient(app)
    body = {"items": []}
    assert client.post("/ml/v1/refill/predict", json=body, headers={"X-Service-Token": "a-long-test-tokeX"}).status_code == 401
    assert client.post("/ml/v1/refill/predict", json=body, headers={"X-Service-Token": ""}).status_code == 401
    assert client.post("/ml/v1/refill/predict", json=body).status_code == 401
    assert client.post("/ml/v1/refill/predict", json=body, headers={"X-Service-Token": "a-long-test-token"}).status_code != 401


def test_even_gaps_are_not_stretched_by_the_model():
    # Four orders exactly 20 days apart: the model once said "every 33 days" with a 41-day window.
    out = refill.predict([{"date": str(date(2027, 1, 1) + timedelta(days=20 * i)), "qty": 1} for i in range(4)])
    assert out["status"] == "OK"
    assert out["interval_days"] == 20
    gap = (date.fromisoformat(out["runout_to"]) - date.fromisoformat(out["runout_from"])).days
    assert gap <= 8
