from app.summary import write

NUMBERS = {"orders": 142, "delivered": 130, "late": 10, "cancelled": 4, "holds": 1, "stockouts": 3}


def test_summary_numbers_match_the_stored_numbers_exactly(monkeypatch):
    monkeypatch.setenv("LLM_PROVIDER", "rules")
    out = write("2026-12-01", NUMBERS)
    used = {int(n) for n in __import__("re").findall(r"\d+", out["headline"] + " ".join(out["bullets"]))}
    assert used <= set(NUMBERS.values()) and 3 <= len(out["bullets"]) <= 5


def test_an_invented_number_is_rejected(monkeypatch):
    reply = {"content": '{"headline": "999 orders", "bullets": ["a", "b", "c"]}'}
    monkeypatch.setattr("app.llm.chat", lambda *a, **k: reply)
    assert write("2026-12-01", NUMBERS)["model"] == "template"
