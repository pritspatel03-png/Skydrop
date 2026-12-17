"""S5-DATA-00: synthetic prescription images for OCR (SYNTHETIC-DATA.md section 6).

Extends the Sprint 3 generator (data/scripts/07_prescriptions.py) to 600 seeded
images with the section-6 line grammar, a 70/30 train/test split, a 10% hard set,
3% Schedule X lines (to exercise the blocked path), and per-image ground-truth
JSON in the exact section-6 schema:
    [{"raw_text","product_id","salt","strength","form","dose","duration_days","qty"}]

shortcut: templates are PIL-drawn, not Playwright HTML->PNG + OpenCV, and fonts are
the Windows handwriting fonts the Sprint 3 generator already uses, not the
open-licence web fonts in the spec. This keeps the generator dependency-free (no
browser download, no font fetch). Upgrade to the Playwright/OpenCV pipeline only if
pixel-exact clinic layouts or the exact font set are needed for the OCR model.

Run: .venv/Scripts/python data/generators/prescriptions.py --n 600 --seed 42
Fake doctor/patient names only (seeded); every image watermarked SAMPLE. Real
prescriptions (with consent) live only in the git-ignored data/real/prescriptions/.
"""
from __future__ import annotations

import argparse
import csv
import hashlib
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parents[2]
SEED_DIR = ROOT / "data" / "seed"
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

# Section-6 line grammar. Dose pattern -> doses per day (for qty). SOS = as-needed.
DOSE_PER_DAY = {"1-0-1": 2, "1-1-1": 3, "0-0-1": 1, "1-0-0": 1,
                "BD": 2, "TDS": 3, "OD": 1, "HS": 1, "SOS": 1}
DOSE_PATTERNS = list(DOSE_PER_DAY.keys())
# Duration phrasing -> days.
DURATIONS = [("× 3 days", 3), ("x5d", 5), ("× 5 days", 5), ("for 1 week", 7),
             ("x 7 days", 7), ("× 10 days", 10), ("for 2 weeks", 14), ("x3d", 3)]
FORM_PREFIX = {"tablet": "Tab.", "capsule": "Cap.", "syrup": "Syp.",
               "suspension": "Syp.", "injection": "Inj.", "drops": "Drops"}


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


def _load_medicines() -> tuple[list[dict], list[dict]]:
    with (SEED_DIR / "medicine_master.csv").open(encoding="utf-8") as fh:
        rows = list(csv.DictReader(fh))
    sellable = [r for r in rows if r["schedule"] != "X"]
    blocked = [r for r in rows if r["schedule"] == "X"]  # Schedule X -> blocked path
    return sellable, blocked


def _misspell(rng: np.random.Generator, word: str) -> str:
    """Drop or swap one interior letter (OCR-style noise), 10% of lines."""
    letters = [c for c in word if c.isalpha()]
    if len(letters) < 5:
        return word
    i = int(rng.integers(1, len(word) - 1))
    if not word[i].isalpha():
        return word
    if rng.random() < 0.5:  # drop
        return word[:i] + word[i + 1:]
    return word[:i] + word[i + 1] + word[i] + word[i + 2:]  # swap with next


def _med_line(rng: np.random.Generator, m: dict, k: int) -> tuple[str, dict]:
    form = m["form"]
    prefix = FORM_PREFIX.get(form, "Tab.")
    use_salt = rng.random() < 0.4
    label = m["salt"] if use_salt else m["brand"]
    dose = DOSE_PATTERNS[int(rng.integers(0, len(DOSE_PATTERNS)))]
    dur_text, dur_days = DURATIONS[int(rng.integers(0, len(DURATIONS)))]
    shown = _misspell(rng, label) if rng.random() < 0.10 else label
    raw_text = f"{k}. {prefix} {shown} {m['strength']}    {dose}  {dur_text}"
    per_day = DOSE_PER_DAY[dose]
    qty = max(1, per_day * dur_days)
    gt = {"raw_text": raw_text.strip(), "product_id": m["product_id"] or None,
          "salt": m["salt"], "strength": m["strength"], "form": form,
          "dose": dose, "duration_days": dur_days, "qty": int(qty),
          "schedule": m["schedule"]}
    return raw_text, gt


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
    d.text((img.width * 0.06, img.height * 0.44), "SYNTHETIC - SAMPLE - NOT A REAL PRESCRIPTION",
           font=_font("arialbd.ttf", 40), fill=(200, 60, 60, 70))
    layer = layer.rotate(28, expand=False, resample=Image.BICUBIC)
    return Image.alpha_composite(img.convert("RGBA"), layer).convert("RGB")


def _augment(img: Image.Image, rng: np.random.Generator, hard: bool) -> Image.Image:
    angle = float(rng.uniform(-14 if hard else -7, 14 if hard else 7))
    img = img.rotate(angle, expand=True, fillcolor=(245, 244, 240), resample=Image.BICUBIC)
    if hard or rng.random() < 0.6:
        img = img.filter(ImageFilter.GaussianBlur(float(rng.uniform(0.6, 2.4 if hard else 1.2))))
    w, h = img.size
    dx, dy = w * rng.uniform(0.01, 0.06 if hard else 0.04), h * rng.uniform(0.01, 0.06 if hard else 0.04)
    src = [(dx, dy), (w - dx, 0), (w, h - dy), (0, h)]
    coeffs = _find_coeffs([(0, 0), (w, 0), (w, h), (0, h)], src)
    img = img.transform((w, h), Image.PERSPECTIVE, coeffs, Image.BICUBIC, fillcolor=(245, 244, 240))
    return img


def _render(rng: np.random.Generator, sellable: list[dict], blocked: list[dict],
            idx: int) -> tuple[Image.Image, dict]:
    hard = idx % 10 == 0            # 10% hard set
    handwritten = rng.random() < 0.35
    template = int(rng.integers(0, N_PRINTED_TEMPLATES))
    W, H = 840, 1160
    img = Image.new("RGB", (W, H), (252, 251, 247))
    d = ImageDraw.Draw(img)

    doctor = f"Dr. {FIRST[int(rng.integers(0, len(FIRST)))]} {LAST[int(rng.integers(0, len(LAST)))]} (SAMPLE)"
    reg_no = "SAMPLE-0000"
    clinic = CLINICS[template % len(CLINICS)]
    patient = f"{FIRST[int(rng.integers(0, len(FIRST)))]} {LAST[int(rng.integers(0, len(LAST)))]}"
    age, sex = int(rng.integers(5, 85)), ("M" if rng.random() < 0.5 else "F")

    head, sub = _font("arialbd.ttf", 30), _font("arial.ttf", 18)
    body_font_name = HAND_FONTS[int(rng.integers(0, len(HAND_FONTS)))] if handwritten else "arial.ttf"
    body = _font(body_font_name, 26 if handwritten else 22)

    d.rectangle([0, 0, W, 96], fill=(230, 236, 248) if template % 2 else (235, 245, 238))
    d.text((40, 24), clinic, font=head, fill=(20, 40, 90))
    d.text((40, 64), f"{doctor}   Reg: {reg_no}", font=sub, fill=(40, 40, 40))
    d.line([40, 150, W - 40, 150], fill=(120, 120, 120), width=2)
    d.text((40, 118), f"Patient: {patient}   Age/Sex: {age}/{sex}", font=sub, fill=(30, 30, 30))
    d.text((40, 170), "Rx", font=_font("arialbd.ttf", 40), fill=(20, 60, 120))

    n_meds = int(rng.integers(1, 6))
    picks = rng.choice(len(sellable), size=min(n_meds, len(sellable)), replace=False)
    lines: list[dict] = []
    y = 230
    for k, pi in enumerate(picks, start=1):
        raw, gt = _med_line(rng, sellable[int(pi)], k)
        d.text((60, y), raw, font=body, fill=(25, 25, 35))
        y += 54 if handwritten else 44
        lines.append(gt)
    # 3% of images include a Schedule X medicine (blocked path).
    if blocked and rng.random() < 0.03:
        raw, gt = _med_line(rng, blocked[int(rng.integers(0, len(blocked)))], len(lines) + 1)
        d.text((60, y), raw, font=body, fill=(25, 25, 35))
        lines.append(gt)

    d.text((40, H - 90), f"Signature: {doctor}", font=sub, fill=(30, 30, 30))
    img = _augment(_watermark(img), rng, hard)
    meta = {"doctor": doctor, "reg_no": reg_no, "clinic": clinic, "patient": patient,
            "age": age, "sex": sex, "handwritten": handwritten, "template": template,
            "font": body_font_name if handwritten else "printed", "hard": hard,
            "has_schedule_x": any(l["schedule"] == "X" for l in lines),
            "lines": lines, "data_source": "simulated"}
    return img, meta


def generate(n: int = 600, out_dir: Path = OUT, seed: int = 42) -> dict:
    img_dir, gt_dir = out_dir / "images", out_dir / "ground_truth"
    img_dir.mkdir(parents=True, exist_ok=True)
    gt_dir.mkdir(parents=True, exist_ok=True)
    sellable, blocked = _load_medicines()
    split_rng = np.random.default_rng(seed)
    manifest: dict = {"train": [], "test": [], "printed": 0, "handwritten": 0,
                      "hard": 0, "schedule_x": 0, "n": n, "seed": seed}
    for i in range(1, n + 1):
        rid = f"rx_{i:06d}"
        img, meta = _render(np.random.default_rng(seed + i), sellable, blocked, i)
        meta["id"] = rid
        meta["split"] = "train" if split_rng.random() < 0.70 else "test"
        quality = int(np.random.default_rng(seed + 1000 + i).integers(40, 91))
        img.save(img_dir / f"{rid}.jpg", quality=quality)
        (gt_dir / f"{rid}.json").write_text(json.dumps(meta, indent=2), encoding="utf-8")
        manifest[meta["split"]].append(rid)
        manifest["handwritten" if meta["handwritten"] else "printed"] += 1
        manifest["hard"] += int(meta["hard"])
        manifest["schedule_x"] += int(meta["has_schedule_x"])
    (out_dir / "split.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    return manifest


def truth_hash(out_dir: Path = OUT) -> str:
    """Stable hash of all ground-truth JSON, for the determinism test."""
    gt_dir = out_dir / "ground_truth"
    h = hashlib.sha256()
    for f in sorted(gt_dir.glob("*.json")):
        h.update(f.read_bytes())
    return h.hexdigest()


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--n", type=int, default=600)
    ap.add_argument("--seed", type=int, default=42)
    args = ap.parse_args()
    m = generate(args.n, seed=args.seed)
    print(f"{m['n']} prescriptions -> {OUT}: {m['printed']} printed, "
          f"{m['handwritten']} handwritten, {m['hard']} hard, {m['schedule_x']} with Schedule X. "
          f"Split {len(m['train'])} train / {len(m['test'])} test. Every image watermarked SYNTHETIC.")


if __name__ == "__main__":
    main()
