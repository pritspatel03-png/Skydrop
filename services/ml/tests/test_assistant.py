from app.assistant import respond

CATALOG = [{"id": "p1", "name": "Paracetamol 500mg", "rx": False}, {"id": "p2", "name": "Metformin 500mg", "rx": True}]


def ask(text, monkeypatch):
    monkeypatch.setenv("LLM_PROVIDER", "rules")
    return respond({"text": text, "catalog": CATALOG})


def test_medical_questions_are_refused_without_cart_changes(monkeypatch):
    out = ask("how much paracetamol should I take", monkeypatch)
    assert out["refused"] and out["needs_pharmacist"] and out["cart_changes"] == []


def test_prescription_items_are_never_added(monkeypatch):
    out = ask("add metformin 500mg", monkeypatch)
    assert out["cart_changes"] == [] and "UPLOAD_PRESCRIPTION" in out["actions"]


def test_every_tool_call_is_logged(monkeypatch):
    out = ask("2 paracetamol 500mg", monkeypatch)
    assert [c["tool"] for c in out["tool_log"]] == ["search_catalog", "add_to_cart"]
