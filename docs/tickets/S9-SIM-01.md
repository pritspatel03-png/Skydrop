# [S9-SIM-01] Simulator: SOS scenarios

| Field | Value |
| --- | --- |
| Sprint | SKY Sprint 9 |
| Layer | Simulator |
| App / surface | Simulator |
| Epic | SOS delivery |
| Priority | High |
| Points | 2 |
| Owner | Backend dev |
| Depends on | S9-BE-02 |

### Goal
Every SOS situation can be shown and tested on demand.

### Details
- Scenarios: `sos-drone-first`, `sos-rider-first`, `sos-weather-rider-only`, `sos-kite-hours`, `sos-drone-aborts`, `sos-nobody-answers`, `sos-cannot-bring`, `sos-two-requests`, `sos-hospital-cold-box`.
- Riders follow road routes; drones fly themselves.
- Runs are repeatable with a seed. Reports are labelled "simulated" and never claim real response times or lives saved.

### Acceptance criteria
1. `npm run demo:scenario -- sos-drone-first` and the others each end in the expected state (test per scenario).

### Depends on
S9-BE-02

_English only. Names here are proposals: check the real code first and follow its conventions. Main API: Node/Express/Prisma. /ml/v1 = internal Python FastAPI service called only by the Node API with X-Service-Token._
