"""S7-ML-03: question -> one safe SELECT over the copilot views. This service never runs SQL."""

from __future__ import annotations

import re

import sqlglot
from sqlglot import exp

from . import llm

VIEWS = {
    "v_orders": "order_id, drop_point_name, hub_name, hub_id, status(placed|paid|accepted|packing|ready|in_flight|arrived|delivered|"
    "cancelled|failed|on_hold), order_date(IST date), order_hour(0-23), total_rupees, payment_method(stripe|demo), "
    "mode(drone|bike|walk), priority(bool), late(bool), delivery_minutes",
    "v_order_items": "order_id, hub_name, product_name, category, qty, line_rupees, order_date, status",
    "v_stock": "hub_name, product_name, on_hand, reserved, reorder_point",
    "v_flights": "drone_name, hub_name, status(planned|in_progress|completed|aborted), distance_km, flight_date",
    "v_weather": "weather_date, weather_hour, rain_mm_h, wind_mps, temp_c",
}
TODAY = "(now() AT TIME ZONE 'Asia/Kolkata')::date"
EXAMPLES = [
    ("How many orders did each hub get today?",
     f"SELECT hub_name, count(*) AS orders FROM v_orders WHERE order_date = {TODAY} GROUP BY hub_name ORDER BY orders DESC"),
    ("Which hubs had the most late orders yesterday?",
     f"SELECT hub_name, count(*) AS late_orders FROM v_orders WHERE late AND order_date = {TODAY} - 1 GROUP BY hub_name ORDER BY late_orders DESC"),
    ("What were the top 10 products this week?",
     f"SELECT product_name, sum(qty) AS units FROM v_order_items WHERE order_date > {TODAY} - 7 GROUP BY product_name ORDER BY units DESC LIMIT 10"),
    ("Which products are out of stock?",
     "SELECT hub_name, product_name, on_hand FROM v_stock WHERE on_hand - reserved <= 0 ORDER BY hub_name, product_name"),
    ("How many orders went by drone, bike and walking this week?",
     f"SELECT mode, count(*) AS orders FROM v_orders WHERE order_date > {TODAY} - 7 GROUP BY mode ORDER BY orders DESC"),
    ("What is the average delivery time per hub?",
     "SELECT hub_name, round(avg(delivery_minutes), 1) AS minutes FROM v_orders WHERE status = 'delivered' GROUP BY hub_name ORDER BY minutes"),
    ("How much revenue did we make each day this week?",
     f"SELECT order_date, sum(total_rupees) AS rupees FROM v_orders WHERE status <> 'cancelled' AND order_date > {TODAY} - 7 GROUP BY order_date ORDER BY order_date"),
    ("How many flights did each drone make today?",
     f"SELECT drone_name, count(*) AS flights FROM v_flights WHERE flight_date = {TODAY} GROUP BY drone_name ORDER BY flights DESC"),
    ("Stock-outs this week",
     "SELECT hub_name, count(*) AS out_of_stock FROM v_stock WHERE on_hand - reserved <= 0 GROUP BY hub_name ORDER BY out_of_stock DESC"),
    ("Slowest drop points",
     "SELECT drop_point_name, round(avg(delivery_minutes), 1) AS minutes, count(*) AS orders FROM v_orders WHERE status = 'delivered' GROUP BY drop_point_name ORDER BY minutes DESC LIMIT 10"),
    ("Drone flights by hub",
     "SELECT hub_name, count(*) AS flights FROM v_flights GROUP BY hub_name ORDER BY flights DESC"),
]
# Write requests are refused up front; validate() is what actually protects the data.
_WRITE = re.compile(
    # A command at the start ("delete ..."), or SQL anywhere. "Slowest drop points" is a normal question.
    r"^\s*(please\s+|can you\s+)?(delete|truncate|update|insert|alter|grant|revoke|create|drop(?!\s+points?\b))\b"
    r"|\b(delete\s+from|drop\s+table|insert\s+into)\b",
    re.I,
)
# Functions a report needs. Anything else (set_config, pg_sleep, dblink...) is refused.
_FUNCTIONS = (
    exp.Count, exp.Sum, exp.Avg, exp.Min, exp.Max, exp.Round, exp.Coalesce, exp.Nullif, exp.Cast, exp.Abs,
    exp.Lower, exp.Upper, exp.Extract, exp.TimestampTrunc, exp.DateTrunc, exp.CurrentDate, exp.CurrentTimestamp,
    exp.If, exp.Case, exp.And, exp.Or,
)


class Blocked(Exception):
    def __init__(self, reason: str):
        self.reason = reason


def validate(sql: str) -> str:
    """Returns the SQL to run, with a row cap. Raises Blocked."""
    try:
        statements = [s for s in sqlglot.parse(sql, read="postgres") if s]
    except sqlglot.errors.SqlglotError as exc:
        raise Blocked("NOT_SELECT") from exc
    if len(statements) != 1 or not isinstance(statements[0], (exp.Select, exp.SetOperation)):
        raise Blocked("NOT_SELECT")
    tree = statements[0]
    if tree.find(exp.Insert, exp.Update, exp.Delete, exp.Create, exp.Drop, exp.Command, exp.Into, exp.Lock):
        raise Blocked("NOT_SELECT")
    ctes = {c.alias for c in tree.find_all(exp.CTE)}
    for table in tree.find_all(exp.Table):
        if table.db or table.catalog or (table.name not in VIEWS and table.name not in ctes):
            raise Blocked("TABLE_NOT_ALLOWED")
    for call in tree.find_all(exp.Func):
        if isinstance(call, exp.Anonymous):
            if call.name.lower() != "timezone":
                raise Blocked("NOT_SELECT")
        elif not isinstance(call, _FUNCTIONS) and type(call).__name__ not in ("AtTimeZone",):
            raise Blocked("NOT_SELECT")
    limit = tree.args.get("limit")
    if not limit or not limit.expression.is_int or int(limit.expression.this) > 200:
        tree = tree.limit(200)
    return tree.sql(dialect="postgres")


def _words(text: str) -> set[str]:
    return set(re.findall(r"[a-z]+", text.lower())) - {"the", "a", "of", "how", "many", "what", "were", "did", "is", "are"}


def _from_model(question: str) -> str:
    schema = "\n".join(f"{name}({columns})" for name, columns in VIEWS.items())
    shots = "\n".join(f"Q: {q}\nSQL: {s}" for q, s in EXAMPLES)
    system = (
        "Write one PostgreSQL SELECT for the question, using only these views. Dates are IST; today is "
        f"{TODAY}. Reply with SQL only.\n{schema}\n\n{shots}"
    )
    answer = llm.chat([{"role": "system", "content": system}, {"role": "user", "content": question}], timeout=30)
    return re.sub(r"^```\w*|```$", "", (answer.get("content") or "").strip(), flags=re.M).strip().rstrip(";")


def ask(question: str) -> dict:
    if _WRITE.search(question):
        raise Blocked("NOT_SELECT")
    try:
        return {"sql": validate(_from_model(question)), "engine": llm.model_name()}
    except llm.LLMUnavailable:
        # Without a model only the built-in questions (or close wordings) can be answered.
        asked = _words(question)
        score, sql = max((len(asked & _words(q)) / len(asked | _words(q)), s) for q, s in EXAMPLES)
        if score < 0.7:
            raise
        return {"sql": validate(sql), "engine": "examples"}
