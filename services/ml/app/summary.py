"""S7-ML-04: a headline and bullets that use only the stored numbers."""

from __future__ import annotations

import json
import re

from . import llm


def _numbers_in(text: str) -> set[str]:
    return set(re.findall(r"\d+(?:\.\d+)?", text))


def template(numbers: dict) -> dict:
    n = numbers
    headline = f"{n['orders']} orders, {n['delivered']} delivered, {n['late']} late" if n["orders"] else "No orders"
    bullets = [
        f"{n['late']} of {n['delivered']} deliveries were later than promised.",
        f"{n['cancelled']} orders were cancelled.",
        f"Safety holds during the day: {n['holds']}.",
        f"Products out of stock at a hub: {n['stockouts']}.",
    ]
    return {"headline": headline, "bullets": bullets, "model": "template"}


def write(date: str, numbers: dict) -> dict:
    prompt = (
        "Write a delivery operations summary for " + date + ". Use ONLY the numbers given, never new ones "
        "and no percentages. Reply as JSON {\"headline\": str, \"bullets\": [3 to 5 str]}.\n" + json.dumps(numbers)
    )
    try:
        content = llm.chat([{"role": "user", "content": prompt}], timeout=45).get("content") or ""
        out = json.loads(content[content.index("{") : content.rindex("}") + 1])
        text = " ".join([out["headline"], *out["bullets"]]).replace(date, "")
        # A model that invents a figure is not trusted: fall back to the fixed wording.
        if 3 <= len(out["bullets"]) <= 5 and _numbers_in(text) <= {str(v) for v in numbers.values()}:
            return {"headline": out["headline"], "bullets": out["bullets"], "model": llm.model_name()}
    except (llm.LLMUnavailable, ValueError, KeyError, TypeError):
        pass
    return template(numbers)
