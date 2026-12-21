import pytest

from app.copilot import EXAMPLES, Blocked, ask, validate


@pytest.mark.parametrize("sql,reason", [
    ("DELETE FROM orders", "NOT_SELECT"),
    ("SELECT 1; DROP TABLE orders", "NOT_SELECT"),
    ("SELECT * FROM users", "TABLE_NOT_ALLOWED"),
    ("SELECT * FROM public.v_orders", "TABLE_NOT_ALLOWED"),
    ("SELECT set_config('role','postgres',false) FROM v_orders", "NOT_SELECT"),
    ("SELECT pg_sleep(10)", "NOT_SELECT"),
    ("SELECT * INTO x FROM v_orders", "NOT_SELECT"),
])
def test_unsafe_sql_is_blocked(sql, reason):
    with pytest.raises(Blocked) as caught:
        validate(sql)
    assert caught.value.reason == reason


def test_delete_style_prompts_are_blocked():
    with pytest.raises(Blocked):
        ask("delete from orders")


def test_drop_point_questions_are_not_mistaken_for_drop_commands(monkeypatch):
    monkeypatch.setenv("LLM_PROVIDER", "rules")
    assert "drop_point_name" in ask("Slowest drop points")["sql"]


def test_every_example_passes_and_is_capped():
    for _, sql in EXAMPLES:
        assert "LIMIT" in validate(sql)
