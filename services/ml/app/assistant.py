"""S7-ML-02: talk-to-order. The LLM may only act through the tools below, and a rule
guardrail answers medical questions before any model sees them."""

from __future__ import annotations

import json
import re

from rapidfuzz import fuzz, process, utils

from . import llm

REFUSAL = (
    "I can't give advice about doses, symptoms, side effects or which medicine to take. "
    "A pharmacist can help you. Would you like me to connect you?"
)
_UNSAFE = re.compile(
    r"\b(dose|dosage|overdose|symptoms?|side[- ]?effects?|interact(ion|s)?|pregnan\w*|breast ?feed\w*|allerg\w+ to)\b"
    r"|how (many|much|often).{0,30}\b(take|give|should)\b"
    r"|\b(can|should|may) (i|he|she|we|they|my \w+) (take|give|use|have|mix|stop)\b"
    r"|\b(is it|is this|are these) (safe|ok|okay|fine) "
    r"|\b(what|which) (medicine|tablet|drug|syrup|one)s?\b.{0,40}\b(should|for|is best|is better|works)\b"
    r"|\b(something|anything|medicine) (for|to cure|to treat)\b"
    r"|\b(i|he|she) (have|has|am|is) (a )?(fever|headache|cough|cold|pain|rash|dizzy|nause\w+|vomiting)\b",
    re.I,
)
_NUMBERS = {w: i for i, w in enumerate("one two three four five six seven eight nine ten".split(), 1)} | {"a": 1, "an": 1}
_FILLER = re.compile(
    r"\b(please|pls|can you|could you|i need|i want|i would like|add|order|get|buy|send|me|some|of|the|to|my|cart|"
    r"packs?|packets?|strips?|boxes|box|bottles?|tubes?|and also|also|hey|hi|hello)\b",
    re.I,
)


def is_unsafe(text: str) -> bool:
    return bool(_UNSAFE.search(text))


def search_catalog(query: str, catalog: list[dict], limit: int = 5) -> list[dict]:
    names = [p["name"] for p in catalog]
    hits = process.extract(query, names, scorer=fuzz.WRatio, processor=utils.default_process, limit=40, score_cutoff=70)
    # Best score first.
    hits.sort(key=lambda h: (-round(h[1] / 5), h[2]))  # ties: earlier SKUs are the everyday items
    return [catalog[i] for _, _, i in hits[:limit]]


class Turn:
    """Tool calls made while answering one message."""

    def __init__(self, req: dict):
        self.catalog = req.get("catalog", [])
        self.last_order = req.get("last_order", [])
        self.order_status = req.get("order_status")
        self.cart = {c["product_id"]: c["qty"] for c in req.get("cart", [])}
        self.changes: list[dict] = []
        self.log: list[dict] = []
        self.pharmacist = False
        self.rx_needed: list[str] = []

    def _product(self, product_id: str) -> dict | None:
        return next((p for p in self.catalog if p["id"] == product_id), None)

    def run(self, name: str, args: dict):
        result = self._dispatch(name, args)
        self.log.append({"tool": name, "args": args, "result": result})
        return result

    def _dispatch(self, name: str, args: dict):
        if name == "search_catalog":
            found = search_catalog(str(args.get("query", "")), self.catalog)
            return [{"product_id": p["id"], "name": p["name"], "needs_prescription": p.get("rx", False)} for p in found]
        if name == "add_to_cart":
            return self.add(args.get("product_id"), args.get("qty", 1))
        if name == "remove_from_cart":
            product_id = args.get("product_id")
            if product_id not in self.cart and not any(c["product_id"] == product_id for c in self.changes):
                return {"error": "not in cart"}
            self.cart.pop(product_id, None)
            self.changes.append({"op": "remove", "product_id": product_id, "qty": 0})
            return {"ok": True}
        if name == "reorder_last":
            if not self.last_order:
                return {"error": "no earlier order"}
            return [self.add(i["product_id"], i["qty"]) for i in self.last_order]
        if name == "get_order_status":
            return {"status": self.order_status or "no order yet"}
        if name == "handoff_to_pharmacist":
            self.pharmacist = True
            return {"ok": True}
        return {"error": "unknown tool"}

    def add(self, product_id, qty):
        product = self._product(product_id)
        if not product:
            return {"error": "unknown product_id"}
        if product.get("rx"):
            self.rx_needed.append(product["name"])
            return {"error": "needs a prescription: the customer must upload one; a pharmacist approves it"}
        qty = max(1, min(int(qty), product.get("max_qty", 10)))
        self.changes.append({"op": "add", "product_id": product_id, "qty": qty})
        return {"ok": True, "name": product["name"], "qty": qty}


def _tool(name: str, description: str, **properties) -> dict:
    return {"type": "function", "function": {"name": name, "description": description,
            "parameters": {"type": "object", "properties": properties, "required": list(properties)}}}


TOOLS = [
    _tool("search_catalog", "Find products by name", query={"type": "string"}),
    _tool("add_to_cart", "Add a product found by search_catalog", product_id={"type": "string"}, qty={"type": "integer"}),
    _tool("remove_from_cart", "Remove a product", product_id={"type": "string"}),
    _tool("reorder_last", "Add everything from the customer's last order"),
    _tool("get_order_status", "Status of the latest order"),
    _tool("handoff_to_pharmacist", "Ask a pharmacist to talk to the customer"),
]
SYSTEM = (
    "You take pharmacy orders for SkyDrop. Use only the tools. Never give advice about doses, symptoms, "
    "side effects or which medicine to choose: call handoff_to_pharmacist instead. Never claim a prescription "
    "item was added. Reply in one or two short English sentences."
)


def _with_llm(turn: Turn, req: dict) -> str:
    messages = [{"role": "system", "content": SYSTEM}, *req.get("history", [])[-8:], {"role": "user", "content": req["text"]}]
    for _ in range(6):
        message = llm.chat(messages, TOOLS)
        calls = message.get("tool_calls") or []
        if not calls:
            return (message.get("content") or "").strip() or _summary(turn)
        messages.append(message)
        for call in calls:
            try:
                args = json.loads(call["function"].get("arguments") or "{}")
                result = turn.run(call["function"]["name"], args)
            except (ValueError, TypeError, KeyError) as exc:
                result = {"error": f"bad call: {exc}"}
            messages.append({"role": "tool", "tool_call_id": call.get("id", ""), "content": json.dumps(result)})
    return _summary(turn)


def _summary(turn: Turn) -> str:
    parts = []
    added = [f"{c['qty']} × {turn._product(c['product_id'])['name']}" for c in turn.changes if c["op"] == "add"]
    if added:
        parts.append("Added " + ", ".join(added) + ".")
    if any(c["op"] == "remove" for c in turn.changes):
        parts.append("Removed it from your cart.")
    if turn.rx_needed:
        parts.append(", ".join(turn.rx_needed) + " needs a prescription. Please upload one and a pharmacist will check it.")
    return " ".join(parts) or "I didn't find that. Which product would you like?"


def _with_rules(turn: Turn, text: str) -> str:
    """No model available: handles the common orders, and says so when it can't."""
    low = text.lower()
    if re.search(r"\b(where|status|track)\b.*\border\b|\border\b.*\b(status|where)\b", low):
        return f"Your latest order is {turn.run('get_order_status', {})['status'].replace('_', ' ')}."
    if re.search(r"\bpharmacist\b", low):
        turn.run("handoff_to_pharmacist", {})
        return "I'll ask a pharmacist to help you."
    if re.search(r"same as (last|before)|repeat (my )?(last )?order|reorder|last (month|time)", low):
        result = turn.run("reorder_last", {})
        return _summary(turn) if isinstance(result, list) else "I couldn't find an earlier order."
    removing = bool(re.search(r"\b(remove|delete|take out|cancel)\b", low))
    for part in re.split(r",| and | plus |&", re.sub(r"\b(remove|delete|take out|cancel|from)\b", " ", low)):
        found_qty = re.search(r"\b(\d{1,2})\b(?!\s*(mg|ml|g|gm|mcg)\b)|\b(" + "|".join(_NUMBERS) + r")\b", part)
        qty = 1
        if found_qty:
            qty = int(found_qty.group(1) or _NUMBERS[found_qty.group(3)])
            part = part[: found_qty.start()] + part[found_qty.end():]
        query = " ".join(_FILLER.sub(" ", part).split()).strip(" .!?")
        if len(query) < 3:
            continue
        pool = [p for p in turn.catalog if p["id"] in turn.cart] if removing else turn.catalog
        found = search_catalog(query, pool, 1)
        turn.log.append({"tool": "search_catalog", "args": {"query": query}, "result": [p["id"] for p in found]})
        if found and removing:
            turn.run("remove_from_cart", {"product_id": found[0]["id"]})
        elif found:
            turn.run("add_to_cart", {"product_id": found[0]["id"], "qty": qty})
    return _summary(turn)


def respond(req: dict) -> dict:
    text = str(req.get("text", "")).strip()
    turn = Turn(req)
    refused = is_unsafe(text)
    engine = "guardrail"
    if refused:
        turn.run("handoff_to_pharmacist", {})
        reply = REFUSAL
    else:
        try:
            reply, engine = _with_llm(turn, req), llm.model_name()
        except llm.LLMUnavailable:
            turn = Turn(req)  # drop anything a half-finished model run did
            reply, engine = _with_rules(turn, text), "rules"
    changes = [] if refused else turn.changes
    return {
        "reply_text": reply,
        "cart_changes": changes,
        "actions": (["SHOW_CART"] if changes else []) + (["UPLOAD_PRESCRIPTION"] if turn.rx_needed else []),
        "needs_pharmacist": turn.pharmacist,
        "refused": refused,
        "tool_log": turn.log,
        "engine": engine,
    }
