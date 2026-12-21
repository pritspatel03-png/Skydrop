# Risk score (S7-ML-05)

**Synthetic labels.** Orders and failures are generated from `data/truth/risk_rules.yaml`,
so these numbers show the model recovers those rules, not how it would do on real customers.

Time-based split: first 16000 orders train, last 4000 test. Failure rate 7.5%.

| Scorer | AUC |
|---|---|
| LightGBM risk_v1 | 0.702 |
| Rule count baseline | 0.687 |

## Calibration (test)

| Predicted | Orders | Mean predicted | Actual |
|---|---|---|---|
| 0%-10% | 3029 | 4.9% | 4.9% |
| 10%-20% | 759 | 14.1% | 13.3% |
| 20%-40% | 193 | 24.7% | 22.3% |
| 40%-100% | 19 | 43.1% | 47.4% |

## New vs returning customers

| Segment | Orders | AUC | Flagged high | Actual failures |
|---|---|---|---|---|
| New | 704 | 0.617 | 2.6% | 14.6% |
| Returning | 3296 | 0.675 | 0.0% | 6.0% |

New customers are flagged more often because the synthetic rules make them riskier. With real
data this needs checking: the score only suggests a phone call, and never blocks or cancels.
