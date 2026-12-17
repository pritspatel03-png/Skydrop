# ETA legs v1

Run `python ml/train_eta.py` from the repository root to reproduce the four LightGBM regressors.
Synthetic rider orders only. The final 14 days (1458 orders) were held out after 14 days of conformal calibration.
The models use item count, straight-line distance, UTC hour and weekday.
Queue snapshots, aircraft availability and weather were unavailable in the order table.
Use the drone fallback until drone leg data exists.

| Metric | Result |
| --- | ---: |
| Total MAE | 1.99 min |
| Hub-hour training mean MAE | 3.46 min |
| Interval coverage | 80.3% |
| Before upper bound | 88.3% |
| Warm batch of 100 including contributions | 27.7 ms |

Leg MAE in minutes was {'pack_min': 0.507, 'wait_min': 1.629, 'travel_min': 0.607, 'handover_min': 0.626}. Repeated predictions per trip were unavailable for jump measurement.
