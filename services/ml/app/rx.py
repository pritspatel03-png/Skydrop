import csv
import re
from functools import lru_cache
from pathlib import Path

from rapidfuzz.fuzz import ratio


def records(name):
    with Path(__file__).with_name(name).open(encoding="utf-8-sig") as source:
        return list(csv.DictReader(source))


MEDS = records("medicine_master.csv")
JAN = records("jan_aushadhi.csv")


def norm(value):
    return re.sub(r"[^a-z0-9+.%]", "", value.lower())


def product(m):
    return "prd_" + m["product_id"] if m["product_id"] else None


def generics(pid, stock):
    med = next((m for m in MEDS if pid in (product(m), m["product_id"]) and pid), None)
    if not med or med["schedule"] == "X":
        raise KeyError
    keys = ("salt", "strength", "form")
    name = " ".join(med[k] for k in keys)
    price = int(med["mrp_paise_per_unit"])
    options = []
    for m in JAN:
        if norm(m["generic_name"]) == norm(name) and m["ja_drug_code"] == med["ja_drug_code"]:
            code = m["ja_drug_code"]
            options.append(
                dict(
                    name=name + " (Jan Aushadhi)",
                    source="jan_aushadhi",
                    drug_code=code,
                    mrp_paise_per_unit=int(m["mrp_paise_per_unit"]),
                    in_stock_hub_ids=stock.get(code, []),
                )
            )
    for m in MEDS:
        if (
            product(m)
            and m != med
            and m["schedule"] != "X"
            and all(m[k] == med[k] for k in keys)
            and stock.get(product(m))
        ):
            options.append(
                dict(
                    name=m["brand"],
                    source="catalog",
                    drug_code=product(m),
                    mrp_paise_per_unit=int(m["mrp_paise_per_unit"]),
                    in_stock_hub_ids=stock[product(m)],
                )
            )
    options = [o for o in options if 0 < o["mrp_paise_per_unit"] < price]
    for o in options:
        o["saving_pct"] = round(100 * (1 - o["mrp_paise_per_unit"] / price), 1)
    options.sort(key=lambda o: (o["source"] != "jan_aushadhi", o["mrp_paise_per_unit"]))
    return {
        **{k: med[k] for k in keys},
        "branded_mrp_paise_per_unit": price,
        "options": options,
        "note": "Same salt and strength. Pharmacist must approve. Customer must agree.",
    }


def match(text):
    candidates = []
    for m in MEDS:
        strength = norm(m["strength"])
        if not strength or not text.endswith(strength):
            continue
        name = text[: -len(strength)]
        for label in (m["brand"], m["salt"]):
            token = norm(label)
            if re.findall(r"\d+", name) != re.findall(r"\d+", token):
                continue
            score = ratio(name, token)
            if score >= 82:
                candidates.append((score, m))
    if not candidates:
        return None, 0
    score, m = max(candidates, key=lambda c: c[0])
    if any(
        s == score
        and (v["salt"], v["form"], v["strength"]) != (m["salt"], m["form"], m["strength"])
        for s, v in candidates
    ):
        return None, 0
    sku = next(
        (
            product(v)
            for v in MEDS
            if product(v)
            and v["schedule"] != "X"
            and all(v[k] == m[k] for k in ("salt", "strength", "form"))
        ),
        None,
    )
    return {
        **{k: m[k] for k in ("brand", "strength", "salt", "schedule", "form")},
        "product_id": product(m),
        "same_salt_id": sku,
    }, score / 100


def parse_lines(rows):
    items, blocked, warnings = [], [], []
    doctor = {}
    for raw, conf in rows:
        if raw.lower().startswith("dr"):
            name, _, reg = raw.partition("Reg")
            doctor = dict(name=name.strip(), reg_no=reg.strip(": "), confidence=conf)
        line = re.match(r"^\s*(\d{1,2})[.)\s:]+(.*)", raw)
        if not line:
            continue
        num = int(line[1])
        text = re.sub(r"^(tab|cap|syp)\.?\s+", "", line[2], flags=re.I).replace(" ", "")
        dose = re.search(r"([01]-[01]-[01]|SOS)", text, re.I)
        duration = re.search(r"[x×](\d+)(day|week|d|w)", text, re.I)
        days = (
            int(duration[1]) * (7 if duration[2].lower().startswith("w") else 1)
            if duration
            else None
        )
        matched, score = match(norm(text[: dose.start()] if dose else text))
        confidence = round(min(score, conf), 3)
        if not dose or not days:
            confidence = min(confidence, 0.5)
        if confidence < 0.6:
            warnings.append("LOW_CONFIDENCE_LINE_" + str(num))
        item = dict(
            line_no=num,
            raw_text=raw,
            matched=matched,
            confidence=confidence,
            dose_text=dose[1] if dose else None,
            duration_days=days,
            suggested_qty=days * dose[1].count("1") if dose and days and "1" in dose[1] else None,
        )
        (blocked if matched and matched["schedule"] == "X" else items).append(item)
    return dict(
        engine="RapidOCR PP-OCR",
        items=items,
        blocked=blocked,
        doctor=doctor,
        warnings=warnings,
        rx_date=None,
        fallback_used=False,
    )


@lru_cache
def engine():
    from rapidocr_onnxruntime import RapidOCR

    return RapidOCR(intra_op_num_threads=3, inter_op_num_threads=1)


def read_image(content, mime):
    if mime == "application/pdf":
        import pypdfium2 as pdf

        with pdf.PdfDocument(content) as doc:
            if len(doc) != 1 or max(doc[0].get_size()) > 2000:
                raise ValueError
            content = doc[0].render(scale=2).to_pil()
    else:
        from PIL import Image
        from io import BytesIO

        image = Image.open(BytesIO(content))
        if image.width * image.height > 16000000:
            raise ValueError
        content = image.convert("RGB")
    rows, _ = engine()(content)
    result = parse_lines([r[1:] for r in rows or []])
    return fallback(result, content)


def fallback(result, image):
    # Opt in to a local vision model only. Never transmit prescriptions to a cloud provider.
    import os
    import json
    import http.client
    from io import BytesIO
    from base64 import b64encode

    model = os.environ.get("RX_LOCAL_VISION_MODEL")
    if not model or not result["warnings"] and (result["items"] or result["blocked"]):
        return result
    body = BytesIO()
    image.thumbnail((1600, 1600))
    image.save(body, format="PNG")
    connection = http.client.HTTPConnection("127.0.0.1", 11434, timeout=5)
    try:
        payload = dict(
            model=model,
            stream=False,
            format="json",
            images=[b64encode(body.getvalue()).decode()],
            prompt="Transcribe numbered medicine lines verbatim into a JSON object with a lines array of strings. Preserve strengths and units. Never infer missing words.",
        )
        connection.request(
            "POST", "/api/generate", json.dumps(payload), {"Content-Type": "application/json"}
        )
        response = connection.getresponse()
        if response.status != 200:
            raise ValueError
        texts = json.loads(json.loads(response.read(65536))["response"])["lines"]
        if not isinstance(texts, list) or not all(isinstance(t, str) for t in texts):
            raise ValueError
        second = parse_lines([(t[:500], 0.59) for t in texts[:100]])
        # Keep both readings for review. Never promote uncertain suggestions to approved items.
        result["fallback_used"] = True
        result["fallback_items"] = second["items"]
        result["blocked"].extend(second["blocked"])
        restricted = {i["line_no"] for i in result["blocked"]}
        result["items"] = [i for i in result["items"] if i["line_no"] not in restricted]
        if not result["items"]:
            result["items"] = [i for i in second["items"] if i["line_no"] not in restricted]
    except (OSError, http.client.HTTPException, ValueError, TypeError, KeyError):
        result["warnings"].append("LOCAL_VISION_UNAVAILABLE")
    finally:
        connection.close()
    return result
