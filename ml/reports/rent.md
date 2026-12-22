# Rental demand and late returns (S9-ML-01)

**Simulated data.** The late, damage and loss rates are invented, not industry numbers.

## Demand baseline: average weekly bookings

| Item | Bookings a week |
| --- | --- |
| bp | 4.47 |
| calculator | 3.32 |
| crutches | 4.23 |
| projector | 3.12 |
| tent2 | 3.16 |
| toolkit | 3.08 |

Searches that found nothing free are stored in `rental_misses` and can be added as demand. A person decides what to buy.

## Late-return risk against the same reminders for everyone

Test rows: 136. Late rate: 0.14. AUC: model 0.502, baseline 0.5.
Late share among the riskiest fifth: 0.148.

The model does not beat the baseline: the synthetic data makes lateness random. It is **not** wired into reminders; everyone gets the same ones.
It never changes a price, a deposit or who may rent. SOS has no scoring, ranking or model.
