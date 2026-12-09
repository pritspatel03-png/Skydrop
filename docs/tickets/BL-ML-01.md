# [BL-ML-01] Hub placement optimizer (maximal coverage with OR-Tools)

| Field | Value |
| --- | --- |
| Sprint | Backlog |
| Layer | ML |
| App / surface | ML pipeline |
| Epic | Machine learning and insights |
| Priority | Low |
| Points | 5 |
| Owner | ML/Data |
| Depends on | S3-ML-05,S4-BE-03 |

### Goal
As founders we know WHERE to open the next hubs to cover the most demand.

### Details
- Python in services/ml; Node exposes POST /api/v1/insights/hub-plan and forwards it.
- Demand points = H3 cells with forecast daily orders (weights).
- Candidates = top 300 cells by demand + existing hubs, excluding cells in red zones (and yellow if exclude_yellow).
- Coverage: cell covered if straight distance to hub <= range_km (one-way) and route feasible (approximate with zone-intersection check).
- Maximal coverage location problem: choose k hubs maximising covered demand; OR-Tools CP-SAT or SCIP via pywraplp; keep_existing_hubs forces existing ones in.
- Return coverage %, avg flight min (demand-weighted distance / speed), uncovered top cells.
- Exposed as POST /insights/hub-plan; 20 s solver time limit.

### Acceptance criteria
1. k=3 with existing hubs reproduces at least the current coverage.
1. Increasing k never decreases coverage (test k=1..6).
1. Solve under 5 s for k <= 6.

### API contract
POST /api/v1/insights/hub-plan

*Request:*
```
[POST /api/v1/insights/hub-plan]
{"k": 4, "range_km": 5.0, "exclude_yellow": true, "keep_existing_hubs": true}
```
*Response:*
```
[POST /api/v1/insights/hub-plan]
{"data_source": "simulated", "k": 4, "hubs": [{"rank": 1, "center": {"lat": 23.0128, "lng": 72.5650}, "h3": "883da1...", "area_name": "Paldi", "covered_orders_per_day": 310, "existing_hub_id": null}], "coverage_pct": 82.4, "avg_flight_min": 6.1, "uncovered_top_cells": [{"h3": "...", "orders_per_day": 22}], "solve_time_ms": 840}
```
*Errors:*
```
[POST /api/v1/insights/hub-plan]
422 K_OUT_OF_RANGE (1-10); 422 RANGE_OUT_OF_RANGE (1-15 km); 504 SOLVER_TIMEOUT (over 20 s)
```
Conventions: same as S0-BE-01 (Bearer auth, paise, IST, standard error format). 

### Depends on
S3-ML-05,S4-BE-03

_Main API: Node/Express/Prisma. /ml/v1 = internal Python FastAPI service._
