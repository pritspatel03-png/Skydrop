# Refill prediction (S8-ML-02)

Simulated data. 1429 training and 380 held-out customers (split by customer).

| Method | MAE (days) |
| --- | --- |
| LightGBM median | 5.67 |
| Customer's median interval (baseline) | 5.89 |

The model beats the baseline.

Reminders sent 3 days before the predicted start that arrive before the next order: 95.2%.
Below 3 past orders the baseline is used and labelled. Irregular histories (CV >= 0.35) get no date.
Censoring (customers who stop) is not modelled: a stopped customer only ever gets one reminder per cycle.
