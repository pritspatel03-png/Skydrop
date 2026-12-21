# Design note: routing lab samples (S8-RS-01)

Status: draft, not yet reviewed by the team.

**Problem.** Collection centres send samples to a central lab, each with a deadline (some tests spoil within hours). Which vehicle picks up which sample, in what order?

**Data.** Synthetic only: collection points, request times, deadlines, temperature class. No real specimens, no patient data.

**Model.** OR-Tools routing: pickup-and-delivery with time windows, vehicle capacity, and a maximum time on board per sample class. Drones and bikes are two vehicle types with different speed, payload and no-fly constraints. No training needed.

**Baseline.** Each bike serves requests first come, first served. Compare share delivered in time, total distance and vehicles used.

**Demo.** A morning of 60 synthetic requests on the dashboard map: baseline routes against optimised routes, with late samples marked.

**Risks.** Medical samples carry legal handling rules (packaging, chain of custody, who may carry them) that a student project cannot certify; drone carriage of specimens needs specific permission. Cold-chain limits would reuse the S8 cold box model, which is research only. Re-planning while vehicles are moving is harder than the morning batch.

**Recommendation.** Worth a small simulation: it reuses OR-Tools, the map and the zones we already have, and needs no new data or licences. Keep it labelled as simulated and do not present it as ready for real samples.
