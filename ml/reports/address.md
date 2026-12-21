# Address mismatch classifier (S8-ML-05)

Simulated data: 1,500 labelled synthetic addresses, 300 held out.

| Method | F1 |
| --- | --- |
| Gradient boosting | 0.91 |
| Rule: > 300 m and confidence > 0.6 | 0.56 |

**Not evaluated on a hand-checked set: none exists yet** (`data/real/address_handchecked.csv`). So the model is not claimed to beat the rule on real addresses and stays in shadow mode.

The synthetic labels were written with these features in mind, so the model's lead here is expected
and proves little. The app keeps using the rule; both decisions are logged.
