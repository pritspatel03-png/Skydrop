# Cold-chain excursion risk (S8-ML-04)

Research only, not packaging certification. Data: synthetic Newton-cooling runs (no real runs yet). Whole runs are held out (1200 runs).

Brier score: 0.0423

| Predicted | Runs | Mean predicted | Observed |
| --- | --- | --- | --- |
| 0.00-0.05 | 320 | 0.010 | 0.006 |
| 0.05-0.20 | 97 | 0.105 | 0.093 |
| 0.20-0.50 | 79 | 0.340 | 0.316 |
| 0.50-0.80 | 77 | 0.667 | 0.701 |
| 0.80-1.00 | 627 | 0.982 | 0.981 |

Box time constants (minutes, TEAM ASSUMPTION until measured): {'normal': 30.0, 'insulated': 150.0, 'insulated_2_packs': 420.0}.
The recommendation never gives less protection than the physics baseline asks for.
