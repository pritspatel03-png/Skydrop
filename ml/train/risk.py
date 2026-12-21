"""Train the S7-ML-05 risk model on synthetic orders:  python ml/train/risk.py"""

import json
from pathlib import Path

import lightgbm as lgb
import numpy as np
import yaml
from sklearn.metrics import roc_auc_score

REPO = Path(__file__).resolve().parents[2]
APP = REPO / "services/ml/app"
T = yaml.safe_load((REPO / "data/truth/risk_rules.yaml").read_text(encoding="utf-8"))
rng = np.random.default_rng(T["seed"])
n, rates, effects = T["orders"], T["rates"], T["effects"]

# Rows are in time order, so the last fifth is the test period.
new = rng.random(n) < rates["new_user"]
demo = rng.random(n) < rates["demo_payment"]
mismatch = rng.random(n) < rates["pin_mismatch"]
pin_m = np.where(mismatch, rng.integers(300, 1500, n), rng.integers(0, 120, n))
late = rng.random(n) < rates["late_night"]
cancels = np.where(new, 0, np.minimum(rng.poisson(0.25, n), 5))
value = np.round(rng.lognormal(5.6, 0.6, n))
today = 1 + rng.poisson(0.2, n)
abuse = rng.random(n) < T["promo_abuse_share"]
today[abuse] = rng.integers(5, 12, abuse.sum())
cancels[abuse] = rng.integers(3, 8, abuse.sum())

logit = (T["base_logit"] + effects["new_user"] * new + effects["demo_payment"] * demo
         + effects["pin_mismatch"] * mismatch + effects["late_night"] * late
         + effects["prior_cancellation"] * np.minimum(cancels, 3) + effects["new_and_demo"] * (new & demo)
         + rng.normal(0, T["noise_sd"], n))
failed = rng.random(n) < 1 / (1 + np.exp(-logit))

X = np.column_stack([new, demo, pin_m, late, cancels, value, today]).astype(float)
cut = int(n * 0.8)
model = lgb.train(
    {"objective": "binary", "learning_rate": 0.03, "num_leaves": 7, "min_data_in_leaf": 200,
     "seed": T["seed"], "verbosity": -1, "num_threads": 1, "deterministic": True},
    lgb.Dataset(X[:cut], failed[:cut]), num_boost_round=250)
p = model.predict(X[cut:])
y = failed[cut:]
rules = new.astype(int) + demo + mismatch + late + (cancels >= 2)
auc, rules_auc = roc_auc_score(y, p), roc_auc_score(y, rules[cut:])

model.save_model(str(APP / "risk_v1.txt"))
normal = X[:cut][rng.choice(cut, 3000, replace=False)][:, [6, 4, 5]]
np.savetxt(APP / "risk_behaviour.csv", normal, delimiter=",", fmt="%g")
(APP / "risk_v1.json").write_text(json.dumps({"auc": round(float(auc), 3), "rules_auc": round(float(rules_auc), 3)}))

lines = ["# Risk score (S7-ML-05)", "",
         "**Synthetic labels.** Orders and failures are generated from `data/truth/risk_rules.yaml`,",
         "so these numbers show the model recovers those rules, not how it would do on real customers.", "",
         f"Time-based split: first {cut} orders train, last {n - cut} test. Failure rate {y.mean():.1%}.", "",
         "| Scorer | AUC |", "|---|---|", f"| LightGBM risk_v1 | {auc:.3f} |", f"| Rule count baseline | {rules_auc:.3f} |",
         "", "## Calibration (test)", "", "| Predicted | Orders | Mean predicted | Actual |", "|---|---|---|---|"]
for lo, hi in [(0, .1), (.1, .2), (.2, .4), (.4, 1.01)]:
    m = (p >= lo) & (p < hi)
    if m.any():
        lines.append(f"| {lo:.0%}-{min(hi, 1):.0%} | {m.sum()} | {p[m].mean():.1%} | {y[m].mean():.1%} |")
lines += ["", "## New vs returning customers", "",
          "| Segment | Orders | AUC | Flagged high | Actual failures |", "|---|---|---|---|---|"]
for name, m in [("New", new[cut:]), ("Returning", ~new[cut:])]:
    lines.append(f"| {name} | {m.sum()} | {roc_auc_score(y[m], p[m]):.3f} | {(p[m] >= 0.4).mean():.1%} | {y[m].mean():.1%} |")
lines += ["", "New customers are flagged more often because the synthetic rules make them riskier. With real",
          "data this needs checking: the score only suggests a phone call, and never blocks or cancels."]
(REPO / "ml/reports/risk.md").write_text("\n".join(lines) + "\n", encoding="utf-8")
print("\n".join(lines))
