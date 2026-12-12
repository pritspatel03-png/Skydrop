"""S3-DA-02: synthetic prescription images + ground truth (SYNTHETIC-DATA.md s3).

150 images: printed clinic-letterhead templates (PIL-drawn) and handwriting-style
fonts, with seeded augmentation (rotation +-7 deg, blur, JPEG 40-90, shadow,
perspective, 5% coffee stains). Every image carries the SAMPLE watermark and a
matching ground-truth JSON. 10% are a deliberately hard set. Fake doctor/patient
names only (seeded) -- no real patient data.

shortcut: templates are PIL-drawn, not HTML->image (no browser dependency);
upgrade to HTML rendering if pixel-exact clinic layouts are needed. Names use a
seeded curated list instead of Faker (no extra dependency).

Run: .venv/Scripts/python data/scripts/07_prescriptions.py
"""
from __future__ import annotations

import csv
import json
import math
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parents[2]
SEED = ROOT / "data" / "seed"
OUT = ROOT / "data" / "prescriptions"
FONT_DIR = Path("C:/Windows/Fonts")

PRINTED_FONTS = ["arial.ttf", "arialbd.ttf"]
HAND_FONTS = ["segoesc.ttf", "Inkfree.ttf", "comic.ttf", "LHANDW.TTF", "BRADHITC.TTF"]
N_PRINTED_TEMPLATES = 10

FIRST = ["Rajesh", "Priya", "Amit", "Sneha", "Vikram", "Anjali", "Kiran", "Meera",
         "Suresh", "Divya", "Hardik", "Pooja", "Nilesh", "Reena", "Chirag", "Hetal"]
LAST = ["Patel", "Shah", "Mehta", "Desai", "Joshi", "Trivedi", "Bhatt", "Parmar",
        "Chauhan", "Gohil", "Dave", "Modi", "Rana", "Soni", "Vyas", "Thakkar"]
CLINICS = ["Shree Krishna Clinic", "Sanjivani Polyclinic", "Aarogya Medical Centre",
           "Riverside Family Clinic", "Navjeevan Hospital", "Shanti Care Clinic",
           "Lifeline Medicare", "Sunrise Health Centre", "Aastha Clinic", "Vatsalya Clinic"]
DOSES = ["1-0-1", "1-1-1", "0-0-1", "1-0-0", "0-1-0", "1-1-0"]
DURATIONS = ["3 days", "5 days", "7 days", "10 days", "2 weeks"]


def _font(name: str, size: int) -> ImageFont.FreeTypeFont:
    for cand in (FONT_DIR / name, Path(name)):
        try:
            return ImageFont.truetype(str(cand), size)
        except OSError:
            continue
    try:
        return ImageFont.truetype(str(FONT_DIR / "arial.ttf"), size)
    except OSError:
        return ImageFont.load_default()


def _load_medicines() -> list[dict]:
    with (SEED / "medicine_master.csv").open(encoding="utf-8") as fh:
        rows = list(csv.DictReader(fh))
    # Only sellable medicines appear on a prescription (never Schedule X).
    return [r for r in rows if r["schedule"] != "X"]


def _find_coeffs(src, dst):
    m = []
    for s, d in zip(src, dst):
        m.append([d[0], d[1], 1, 0, 0, 0, -s[0] * d[0], -s[0] * d[1]])
        m.append([0, 0, 0, d[0], d[1], 1, -s[1] * d[0], -s[1] * d[1]])
    a = np.array(m, dtype=float)
    b = np.array(src, dtype=float).reshape(8)
    return np.linalg.solve(a, b).tolist()


def _watermark(img: Image.Image) -> Image.Image:
    layer = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    f = _font("arialbd.ttf", 46)
    d.text((img.width * 0.08, img.height * 0.45), "SAMPLE - NOT A REAL PRESCRIPTION",
           font=f, fill=(200, 60, 60, 70))
    layer = layer.rotate(28, expand=False, resample=Image.BICUBIC)
    return Image.alpha_composite(img.convert("RGBA"), layer).convert("RGB")


def _augment(img: Image.Image, rng: np.random.Generator, hard: bool) -> Image.Image:
    angle = float(rng.uniform(-14 if hard else -7, 14 if hard else 7))
    img = img.rotate(angle, expand=True, fillcolor=(245, 244, 240), resample=Image.BICUBIC)
    if hard or rng.random() < 0.6:
        img = img.filter(ImageFilter.GaussianBlur(float(rng.uniform(0.6, 2.2 if hard else 1.2))))
    # Shadow gradient.
    w, h = img.size
    shade = Image.new("L", (w, h), 0)
    sd = ImageDraw.Draw(shade)
    cx = int(rng.uniform(0, w))
    for x in range(0, w, 8):
        sd.rectangle([x, 0, x + 8, h], fill=int(40 * abs(x - cx) / w))
    img = Image.composite(Image.new("RGB", (w, h), (0, 0, 0)), img, shade.point(lambda v: v // 2))
    # Mild perspective.
    dx, dy = w * rng.uniform(0.01, 0.05), h * rng.uniform(0.01, 0.05)
    src = [(dx, dy), (w - dx, 0), (w, h - dy), (0, h)]
    coeffs = _find_coeffs([(0, 0), (w, 0), (w, h), (0, h)], src)
    img = img.transform((w, h), Image.PERSPECTIVE, coeffs, Image.BICUBIC, fillcolor=(245, 244, 240))
    if rng.random() < 0.05:  # coffee stain
        stain = Image.new("RGBA", (w, h), (0, 0, 0, 0))
        st = ImageDraw.Draw(stain)
        r = int(rng.uniform(40, 90))
        px, py = int(rng.uniform(0, w)), int(rng.uniform(0, h))
        st.ellipse([px - r, py - r, px + r, py + r], fill=(120, 80, 40, 60))
        img = Image.alpha_composite(img.convert("RGBA"), stain).convert("RGB")
    return img


def _render(rng: np.random.Generator, meds: list[dict], idx: int):
    hard = idx % 10 == 0  # 10% hard set
    handwritten = rng.random() < 0.35
    template = int(rng.integers(0, N_PRINTED_TEMPLATES))
    W, H = 840, 1160
    img = Image.new("RGB", (W, H), (252, 251, 247))
    d = ImageDraw.Draw(img)

    doctor = f"Dr. {FIRST[int(rng.integers(0, len(FIRST)))]} {LAST[int(rng.integers(0, len(LAST)))]}"
    reg_no = f"GMC/{int(rng.integers(10000, 99999))}"
    clinic = CLINICS[template % len(CLINICS)]
    patient = f"{FIRST[int(rng.integers(0, len(FIRST)))]} {LAST[int(rng.integers(0, len(LAST)))]}"
    age = int(rng.integers(5, 85))
    sex = "M" if rng.random() < 0.5 else "F"

    head = _font("arialbd.ttf", 30)
    sub = _font("arial.ttf", 18)
    body_name = HAND_FONTS[int(rng.integers(0, len(HAND_FONTS)))] if handwritten else "arial.ttf"
    body = _font(body_name, 26 if handwritten else 22)

    # Letterhead (varies a little by template).
    d.rectangle([0, 0, W, 96], fill=(230, 236, 248) if template % 2 else (235, 245, 238))
    d.text((40, 24), clinic, font=head, fill=(20, 40, 90))
    d.text((40, 64), f"{doctor}   Reg: {reg_no}", font=sub, fill=(40, 40, 40))
    d.line([40, 150, W - 40, 150], fill=(120, 120, 120), width=2)
    d.text((40, 118), f"Patient: {patient}   Age/Sex: {age}/{sex}", font=sub, fill=(30, 30, 30))
    d.text((40, 170), "Rx", font=_font("arialbd.ttf", 40), fill=(20, 60, 120))

    n_meds = int(rng.integers(1, 6))
    picks = rng.choice(len(meds), size=min(n_meds, len(meds)), replace=False)
    gt_meds, y = [], 230
    for k, pi in enumerate(picks, start=1):
        m = meds[int(pi)]
        use_salt = rng.random() < 0.4
        label = m["salt"] if use_salt else m["brand"]
        dose = DOSES[int(rng.integers(0, len(DOSES)))]
        dur = DURATIONS[int(rng.integers(0, len(DURATIONS)))]
        line = f"{k}. {label} {m['strength']}    {dose} x {dur}"
        d.text((60, y), line, font=body, fill=(25, 25, 35))
        y += 54 if handwritten else 44
        gt_meds.append({"name": label, "salt": m["salt"], "strength": m["strength"],
                        "dose": dose, "duration": dur, "schedule": m["schedule"]})

    d.text((40, H - 90), f"Signature: {doctor}", font=sub, fill=(30, 30, 30))
    img = _watermark(img)
    img = _augment(img, rng, hard)

    gt = {"doctor": doctor, "reg_no": reg_no, "clinic": clinic, "patient": patient,
          "age": age, "sex": sex, "handwritten": handwritten,
          "template": template, "font": body_name if handwritten else "printed",
          "hard": hard, "medicines": gt_meds, "data_source": "simulated"}
    return img, gt


def generate(n: int = 150, out_dir: Path = OUT, seed: int = 42) -> int:
    img_dir = out_dir / "images"
    gt_dir = out_dir / "ground_truth"
    img_dir.mkdir(parents=True, exist_ok=True)
    gt_dir.mkdir(parents=True, exist_ok=True)
    meds = _load_medicines()
    rng = np.random.default_rng(seed)
    for i in range(1, n + 1):
        rid = f"rx_{i:06d}"
        img, gt = _render(np.random.default_rng(seed + i), meds, i)
        gt["id"] = rid
        quality = int(np.random.default_rng(seed + 1000 + i).integers(40, 91))
        img.save(img_dir / f"{rid}.jpg", quality=quality)
        (gt_dir / f"{rid}.json").write_text(json.dumps(gt, indent=2))
    return n


def main() -> None:
    n = generate()
    meds = _load_medicines()
    hard = sum(1 for i in range(1, n + 1) if i % 10 == 0)
    print(f"{n} prescriptions -> {OUT} ({hard} hard, from {len(meds)} sellable medicines). "
          "Every image watermarked SAMPLE; fake names only.")


if __name__ == "__main__":
    main()
