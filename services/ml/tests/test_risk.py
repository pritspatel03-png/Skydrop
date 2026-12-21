import itertools
import json
from pathlib import Path

from app.risk import ROOT, score


def test_auc_is_reported_against_the_rule_baseline():
    meta = json.loads((ROOT / "risk_v1.json").read_text())
    assert meta["auc"] >= meta["rules_auc"] - 0.01
    assert "Rule count baseline" in (Path(__file__).parents[3] / "ml/reports/risk.md").read_text(encoding="utf-8")


def test_every_high_risk_order_has_a_reason_code():
    values = [(0, 1), (0, 1), (0, 900), (0, 1), (0, 3), (100, 3000), (1, 9)]
    names = ["new_user", "demo_payment", "pin_mismatch_m", "late_night", "prior_cancellations", "order_value", "orders_24h"]
    high = 0
    for row in itertools.product(*values):
        out = score(dict(zip(names, row)))
        if out["level"] == "high":
            high += 1
            assert out["reasons"] and out["suggested_action"] != "NONE"
    assert high
