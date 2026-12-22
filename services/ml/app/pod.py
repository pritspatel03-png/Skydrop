"""S8-ML-03: delivery photo checks. A review suggestion for a person, never a penalty."""

from __future__ import annotations

import io
import threading
from datetime import datetime
from functools import lru_cache
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageOps

from .geo import metres

ROOT = Path(__file__).parent
REUSED_BITS = 6      # Hamming distance out of 64 at or under this is the same picture
FAR_M = 150
LATE_MIN = 30
DARK_MEAN = 25
PACKAGE_MIN = 0.35
_LOCK = threading.Lock()


def phash(image: np.ndarray) -> str:
    small = cv2.resize(cv2.cvtColor(image, cv2.COLOR_BGR2GRAY), (32, 32), interpolation=cv2.INTER_AREA)
    low = cv2.dct(small.astype(np.float32))[:8, :8].flatten()
    bits = "".join("1" if v > np.median(low[1:]) else "0" for v in low)
    return f"{int(bits, 2):016x}"


def hamming(a: str, b: str) -> int:
    return (int(a, 16) ^ int(b, 16)).bit_count()


MAX_PIXELS = 16_000_000  # same limit as the prescription reader


def decode(data: bytes) -> np.ndarray:
    with Image.open(io.BytesIO(data)) as img:
        # The header alone says how big it is; check before decoding a few GB of pixels.
        if img.width * img.height > MAX_PIXELS:
            raise ValueError("image too large")
        img = ImageOps.exif_transpose(img).convert("RGB")
        img.thumbnail((1280, 1280))
        return cv2.cvtColor(np.asarray(img), cv2.COLOR_RGB2BGR)


def find_faces(image: np.ndarray) -> list[tuple[int, int, int, int]]:
    h, w = image.shape[:2]
    with _LOCK:  # the detector keeps state between calls
        detector = cv2.FaceDetectorYN.create(str(ROOT / "face_yunet.onnx"), "", (w, h), 0.6)
        _, faces = detector.detect(image)
    return [] if faces is None else [tuple(int(v) for v in f[:4]) for f in faces]


def blur_faces(image: np.ndarray, boxes: list[tuple[int, int, int, int]]) -> np.ndarray:
    out = image.copy()
    for x, y, w, h in boxes:
        x0, y0 = max(0, x - w // 5), max(0, y - h // 5)
        x1, y1 = min(out.shape[1], x + w + w // 5), min(out.shape[0], y + h + h // 5)
        if x1 <= x0 or y1 <= y0:
            continue
        # Down to a few pixels and back up: nothing recognisable survives.
        tiny = cv2.resize(out[y0:y1, x0:x1], (6, 6), interpolation=cv2.INTER_AREA)
        out[y0:y1, x0:x1] = cv2.resize(tiny, (x1 - x0, y1 - y0), interpolation=cv2.INTER_NEAREST)
    return out


@lru_cache
def _clip():
    """CLIP is optional (large download). Without it the package check is reported as not run."""
    try:
        from transformers import pipeline
    except ImportError:
        return None
    return pipeline("zero-shot-image-classification", model="openai/clip-vit-base-patch32")


def package_score(image: np.ndarray) -> float | None:
    model = _clip()
    if model is None:
        return None
    wanted = "a package at a door or locker"
    labels = [wanted, "an empty floor or wall", "a person", "a blurry dark photo"]
    rgb = Image.fromarray(cv2.cvtColor(image, cv2.COLOR_BGR2RGB))
    return next(float(r["score"]) for r in model(rgb, candidate_labels=labels) if r["label"] == wanted)


def check(data: bytes, recent: list[dict], gps: dict, drop: dict, captured_at: str,
          arrived_at: str) -> tuple[dict, bytes]:
    """Returns the result and the face-blurred JPEG, which is the only copy to keep."""
    image = decode(data)
    faces = find_faces(image)
    safe = blur_faces(image, faces)
    digest = phash(safe)
    nearest = min(recent, key=lambda r: hamming(digest, r["phash"]), default=None)
    bits = hamming(digest, nearest["phash"]) if nearest else 64
    reused = bits <= REUSED_BITS
    brightness = float(cv2.cvtColor(image, cv2.COLOR_BGR2GRAY).mean())
    score = package_score(safe)
    if brightness < DARK_MEAN:
        package_ok: bool | None = False
    else:
        package_ok = None if score is None else score >= PACKAGE_MIN
    far = metres(gps["lat"], gps["lng"], drop["lat"], drop["lng"])
    gap = abs((datetime.fromisoformat(captured_at.replace("Z", "+00:00"))
               - datetime.fromisoformat(arrived_at.replace("Z", "+00:00"))).total_seconds()) / 60
    checks = [
        {"code": "REUSED_PHOTO", "passed": not reused, "value": bits,
         "match_id": nearest["id"] if reused else None},
        {"code": "NO_PACKAGE", "passed": package_ok,
         "value": None if score is None else round(score, 2)},
        {"code": "FAR_FROM_DROP", "passed": far <= FAR_M, "value": round(far)},
        {"code": "TIME_MISMATCH", "passed": gap <= LATE_MIN, "value": round(gap, 1)},
    ]
    reasons = [c["code"] for c in checks if c["passed"] is False]
    ok, jpeg = cv2.imencode(".jpg", safe, [cv2.IMWRITE_JPEG_QUALITY, 85])
    if not ok:
        raise ValueError("could not encode")
    return {
        "result": "REVIEW" if reasons else "OK",
        "reasons": reasons,
        "checks": checks,
        "phash": digest,
        "faces_blurred": len(faces),
    }, jpeg.tobytes()
