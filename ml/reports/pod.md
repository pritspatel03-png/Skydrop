# Proof-of-delivery photo check (S8-ML-03)

**Placeholder images** (drawn shapes), not the staged team-box photos. These rates say the
plumbing works, not how good it is on real photos.

| Check | Held-out | Rate |
| --- | --- | --- |
| Reused photo (re-encoded, resized, re-lit) caught | 200 | 100.0% |
| New photo wrongly called reused | 200 | 0.0% |

Thresholds: Hamming <= 6/64, distance > 150 m, time gap > 30 min.
The package check uses CLIP when `transformers` is installed; otherwise it reports "not run"
(a very dark photo still fails it). CLIP false accept/reject has **not** been measured.
Faces are found with YuNet and blurred before anything is stored; detection has not been
measured on real faces.
