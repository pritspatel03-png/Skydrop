"""Seeded synthetic data, models and reports for S8 refill, cold chain, address and photo checks.

    python ml/train/sprint8.py

All data here is simulated. Real files are used when present:
data/real/coldchain/*.csv (dummy-load runs) and data/real/address_handchecked.csv.
"""

from __future__ import annotations

import csv
import io
import math
import sys
from datetime import date, datetime, timedelta, timezone
from pathlib import Path

import lightgbm as lgb
import numpy as np
from PIL import Image, ImageDraw, ImageEnhance

ROOT = Path(__file__).resolve().parents[2]
APP = ROOT / "services/ml/app"
REPORTS = ROOT / "ml/reports"
sys.path.insert(0, str(ROOT / "services/ml"))

from app import address, coldchain, pod, refill  # noqa: E402

SEED = 42
PARAMS = {"verbose": -1, "seed": SEED, "deterministic": True, "force_row_wise": True,
          "num_leaves": 15, "learning_rate": 0.05, "min_data_in_leaf": 20}


def save(booster: lgb.Booster, name: str) -> None:
    (APP / name).write_bytes(booster.model_to_string().encode())


def report(name: str, text: str) -> None:
    (REPORTS / name).write_text(text, encoding="utf-8", newline="\n")


# --- refill ------------------------------------------------------------------

def histories(rng) -> list[dict]:
    """20% of 6,000 customers take a regular product, 10% buy irregularly, some stop early."""
    out = []
    for customer in range(6000):
        roll = rng.random()
        if roll >= 0.30:
            continue
        regular = roll < 0.20
        cycle = float(rng.uniform(28, 32))
        qty = int(rng.integers(1, 3))
        day, days = date(2026, 1, 1) + timedelta(days=int(rng.integers(0, 60))), []
        for _ in range(int(rng.integers(3, 11))):
            days.append(day)
            gap = rng.normal(cycle, 2.0) if regular else rng.uniform(7, 90)
            day += timedelta(days=max(5, round(gap)))
        out.append({"customer": customer, "qty": qty, "days": days})
    return out


def refill_rows(items: list[dict]):
    x, y, meta = [], [], []
    for h in items:
        gaps = [(b - a).days for a, b in zip(h["days"], h["days"][1:])]
        for n in range(2, len(gaps)):
            row = refill.features(gaps[:n], h["qty"])
            if row[4] < refill.MAX_CV:
                x.append(row)
                y.append(gaps[n])
                meta.append(h["customer"])
    return np.array(x), np.array(y), meta


def train_refill(rng) -> None:
    items = histories(rng)
    train = [h for h in items if h["customer"] % 5]
    held = [h for h in items if not h["customer"] % 5]
    x, y, _ = refill_rows(train)
    xt, yt, _ = refill_rows(held)
    preds = {}
    for name, alpha in (("p20", 0.2), ("p50", 0.5), ("p80", 0.8)):
        booster = lgb.train({**PARAMS, "objective": "quantile", "alpha": alpha},
                            lgb.Dataset(x, y), 200)
        save(booster, f"refill_{name}.txt")
        preds[name] = booster.predict(xt)
    mae = float(np.mean(np.abs(preds["p50"] - yt)))
    base = float(np.mean(np.abs(xt[:, 0] - yt)))
    in_time = float(np.mean(preds["p20"] - 3 < yt)) * 100
    report("refill.md", f"""# Refill prediction (S8-ML-02)

Simulated data. {len(train)} training and {len(held)} held-out customers (split by customer).

| Method | MAE (days) |
| --- | --- |
| LightGBM median | {mae:.2f} |
| Customer's median interval (baseline) | {base:.2f} |

{'The model beats the baseline.' if mae < base else 'The model does not beat the baseline on this data: synthetic cycles are stationary, so a median is already near the best possible.'}

Reminders sent 3 days before the predicted start that arrive before the next order: {in_time:.1f}%.
Below 3 past orders the baseline is used and labelled. Irregular histories (CV >= {refill.MAX_CV}) get no date.
Censoring (customers who stop) is not modelled: a stopped customer only ever gets one reminder per cycle.
""")


# --- cold chain --------------------------------------------------------------

def cold_runs(rng, n: int):
    """One row per dummy-load run: Newton cooling with noise in the box time constant."""
    x, y = [], []
    for _ in range(n):
        box = list(coldchain.BOXES)[int(rng.integers(0, 3))]
        mode = "drone" if rng.random() < 0.5 else "bike"
        route, outside = float(rng.uniform(3, 90)), float(rng.uniform(10, 45))
        tau = coldchain.BOXES[box] * coldchain.MODE_FACTOR[mode] * math.exp(rng.normal(0, coldchain.SIGMA))
        temp = outside + (coldchain.START_C - outside) * math.exp(-route / tau) + rng.normal(0, 0.3)
        x.append(coldchain.features(box, route, outside, mode))
        y.append(int(temp > coldchain.LIMIT_C))
    return np.array(x), np.array(y)


def real_runs():
    x, y = [], []
    for path in sorted((ROOT / "data/real/coldchain").glob("*.csv")):
        for r in csv.DictReader(path.open(encoding="utf-8")):
            x.append(coldchain.features(r["box"], float(r["route_min"]), float(r["outside_c"]), r["mode"]))
            y.append(int(float(r["max_c"]) > coldchain.LIMIT_C))
    return np.array(x), np.array(y)


def train_coldchain(rng) -> None:
    rx, ry = real_runs()
    source = "real dummy-load runs" if len(ry) >= 200 else "synthetic Newton-cooling runs (no real runs yet)"
    x, y = (rx, ry) if len(ry) >= 200 else cold_runs(rng, 6000)
    cut = int(len(y) * 0.8)
    booster = lgb.train({**PARAMS, "objective": "binary",
                         "monotone_constraints": [-1, 1, 1, 1]}, lgb.Dataset(x[:cut], y[:cut]), 300)
    save(booster, "coldchain.txt")
    p, t = booster.predict(x[cut:]), y[cut:]
    lines = []
    for lo, hi in ((0, .05), (.05, .2), (.2, .5), (.5, .8), (.8, 1.01)):
        sel = (p >= lo) & (p < hi)
        if sel.any():
            lines.append(f"| {lo:.2f}-{min(hi, 1):.2f} | {int(sel.sum())} | {p[sel].mean():.3f} | {t[sel].mean():.3f} |")
    report("coldchain.md", f"""# Cold-chain excursion risk (S8-ML-04)

Research only, not packaging certification. Data: {source}. Whole runs are held out ({len(t)} runs).

Brier score: {float(np.mean((p - t) ** 2)):.4f}

| Predicted | Runs | Mean predicted | Observed |
| --- | --- | --- | --- |
{chr(10).join(lines)}

Box time constants (minutes, TEAM ASSUMPTION until measured): {coldchain.BOXES}.
The recommendation never gives less protection than the physics baseline asks for.
""")


# --- address -----------------------------------------------------------------

def address_rows(rng, n: int):
    """A wrong pin is far from the geocoded text AND/OR disagrees with its words."""
    x, y = [], []
    for _ in range(n):
        wrong = rng.random() < 0.12
        conf = float(rng.uniform(0.3, 0.95))
        noise = float(rng.exponential(90 if conf > 0.6 else 320))
        dist = noise + (float(rng.uniform(250, 2500)) if wrong else 0.0)
        match = lambda good: int(rng.random() < (good if not wrong else good * 0.35))  # noqa: E731
        x.append([dist, match(0.8), match(0.95), match(0.9), conf])
        y.append(int(wrong))
    return np.array(x), np.array(y)


def f1(pred, truth) -> float:
    tp = int(np.sum(pred & (truth == 1)))
    return 2 * tp / max(1, int(pred.sum()) + int(truth.sum()))


def train_address(rng) -> None:
    x, y = address_rows(rng, 1500)
    cut = 1200
    booster = lgb.train({**PARAMS, "objective": "binary"}, lgb.Dataset(x[:cut], y[:cut]), 120)
    save(booster, "address.txt")

    def scores(rows, truth):
        rules = np.array([address.rule(dict(zip(address.FEATURES, r))) for r in rows])
        return f1(booster.predict(rows) >= 0.5, truth), f1(rules, truth)

    model, rules = scores(x[cut:], y[cut:])
    hand = ROOT / "data/real/address_handchecked.csv"
    if hand.exists():
        rows = list(csv.DictReader(hand.open(encoding="utf-8")))
        hm, hr = scores(np.array([[float(r[f]) for f in address.FEATURES] for r in rows]),
                        np.array([int(r["wrong_pin"]) for r in rows]))
        checked = f"Hand-checked set ({len(rows)}): model F1 {hm:.2f}, 300 m rule F1 {hr:.2f}."
    else:
        checked = ("**Not evaluated on a hand-checked set: none exists yet** "
                   "(`data/real/address_handchecked.csv`). So the model is not claimed to beat the "
                   "rule on real addresses and stays in shadow mode.")
    report("address.md", f"""# Address mismatch classifier (S8-ML-05)

Simulated data: 1,500 labelled synthetic addresses, 300 held out.

| Method | F1 |
| --- | --- |
| Gradient boosting | {model:.2f} |
| Rule: > 300 m and confidence > 0.6 | {rules:.2f} |

{checked}

The synthetic labels were written with these features in mind, so the model's lead here is expected
and proves little. The app keeps using the rule; both decisions are logged.
""")


# --- proof-of-delivery photos ------------------------------------------------

def placeholder_photo(rng, box: bool = True) -> Image.Image:
    """A drawn stand-in for the staged team-box photos."""
    img = Image.new("RGB", (480, 360), tuple(int(v) for v in rng.integers(60, 200, 3)))
    d = ImageDraw.Draw(img)
    for _ in range(14):
        x, y = int(rng.integers(0, 440)), int(rng.integers(0, 320))
        d.rectangle([x, y, x + int(rng.integers(30, 180)), y + int(rng.integers(30, 180))],
                    fill=tuple(int(v) for v in rng.integers(0, 255, 3)))
    if box:
        x, y = int(rng.integers(90, 250)), int(rng.integers(120, 200))
        d.rectangle([x, y, x + 140, y + 100], fill=(176, 130, 82), outline=(90, 60, 30), width=4)
    return img


def jpeg(img: Image.Image, quality: int = 90) -> bytes:
    out = io.BytesIO()
    img.save(out, "JPEG", quality=quality)
    return out.getvalue()


def eval_photos(rng) -> None:
    here = {"lat": 23.03, "lng": 72.55}
    now = datetime(2026, 12, 1, tzinfo=timezone.utc).isoformat()
    originals = [placeholder_photo(rng) for _ in range(200)]
    recent = [{"id": f"pod_{i}", "phash": pod.phash(pod.decode(jpeg(o)))} for i, o in enumerate(originals)]
    caught = 0
    for i, o in enumerate(originals):
        again = ImageEnhance.Brightness(o.resize((400, 300))).enhance(float(rng.uniform(0.9, 1.1)))
        out, _ = pod.check(jpeg(again, 60), [recent[i]], here, here, now, now)
        caught += "REUSED_PHOTO" in out["reasons"]
    false = 0
    for _ in range(200):
        out, _ = pod.check(jpeg(placeholder_photo(rng)), recent, here, here, now, now)
        false += "REUSED_PHOTO" in out["reasons"]
    report("pod.md", f"""# Proof-of-delivery photo check (S8-ML-03)

**Placeholder images** (drawn shapes), not the staged team-box photos. These rates say the
plumbing works, not how good it is on real photos.

| Check | Held-out | Rate |
| --- | --- | --- |
| Reused photo (re-encoded, resized, re-lit) caught | 200 | {caught / 2:.1f}% |
| New photo wrongly called reused | 200 | {false / 2:.1f}% |

Thresholds: Hamming <= {pod.REUSED_BITS}/64, distance > {pod.FAR_M} m, time gap > {pod.LATE_MIN} min.
The package check uses CLIP when `transformers` is installed; otherwise it reports "not run"
(a very dark photo still fails it). CLIP false accept/reject has **not** been measured.
Faces are found with YuNet and blurred before anything is stored; detection has not been
measured on real faces.
""")


if __name__ == "__main__":
    rng = np.random.default_rng(SEED)
    train_refill(rng)
    train_coldchain(rng)
    train_address(rng)
    eval_photos(rng)
    print("done")
