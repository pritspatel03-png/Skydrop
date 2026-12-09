# [BL-FE-01] Dashboard drone vs bike comparison screen

| Field | Value |
| --- | --- |
| Sprint | Backlog |
| Layer | Frontend |
| App / surface | Ops dashboard |
| Epic | Machine learning and insights |
| Priority | Low |
| Points | 3 |
| Owner | Web dev |
| Depends on | BL-BE-01 |

### Goal
As a judge I see the value of drones in time, cost and CO2 at a glance.

### Details
- Three stat pairs (drone vs bike) for time, cost, CO2 from comparison-summary; share of orders where drone was faster.
- Sample trip map: drone path vs bike road path.
- Editable assumptions panel (PUT cost settings) with 'Recalculate'; shows assumptions version.
- Single trip calculator: pick hub, drop point, hour -> POST compare.

### Acceptance criteria
1. Editing an assumption updates the numbers.
1. Assumptions are always visible on the screen.
1. Matches Figma BL-FE-01.

### API contract
POST /api/v1/compare/drone-vs-bike
GET /api/v1/insights/comparison-summary?from=2026-11-01&to=2026-11-30&hub_id=
GET/PUT /api/v1/ops/settings/cost-assumptions

*Request:*
```
[POST /api/v1/compare/drone-vs-bike]
{"hub_id": "hub_01", "drop_point_id": "dp_012", "hour": 19, "payload_g": 1420}

[GET /api/v1/insights/comparison-summary?from=2026-11-01&to=2026-11-30&hub_id=]
Query params: from, to, hub_id optional

[GET/PUT /api/v1/ops/settings/cost-assumptions]
PUT {"drone_cost_per_km_inr": 3.5, "drone_fixed_cost_per_flight_inr": 15, "operator_cost_per_hour_inr": 250, "drones_per_operator": 5, "bike_cost_per_delivery_inr": 40, "bike_cost_per_km_inr": 2.5, "bike_co2_g_per_km": 35, "drone_co2_g_per_km": 3, "traffic_factor_by_hour": {"8": 1.4, "9": 1.5, "18": 1.6, "19": 1.6, "20": 1.4}}
```
*Response:*
```
[POST /api/v1/compare/drone-vs-bike]
{"drone": {"eta_min": 9.2, "distance_km": 4.1, "cost_inr": 38.5, "co2_g": 12}, "bike": {"eta_min": 27.0, "distance_km": 6.3, "cost_inr": 45.0, "co2_g": 220}, "savings": {"minutes": 17.8, "cost_inr": 6.5, "co2_g": 208}, "assumptions_version": 3, "bike_source": "openrouteservice cycling-regular x traffic factor"}

[GET /api/v1/insights/comparison-summary?from=2026-11-01&to=2026-11-30&hub_id=]
{"orders": 3120, "avg": {"drone_min": 10.8, "bike_min": 29.4, "drone_cost_inr": 36.1, "bike_cost_inr": 44.0, "drone_co2_g": 11, "bike_co2_g": 205}, "share_faster_pct": 94.2, "sample_trip": {"order_id": "ord_000123", "drone_route": {GeoJSON LineString}, "bike_route": {GeoJSON LineString}}}

[GET/PUT /api/v1/ops/settings/cost-assumptions]
Same object plus {"version": 4, "updated_by": "usr_09", "updated_at": "..."}
```
*Errors:*
```
[POST /api/v1/compare/drone-vs-bike]
404 HUB_NOT_FOUND; 404 DROP_POINT_NOT_FOUND; 422 ROUTE_NOT_FEASIBLE; 502 ROUTING_PROVIDER_ERROR (falls back to haversine x 1.4 road factor and sets bike_source='fallback')

[GET /api/v1/insights/comparison-summary?from=2026-11-01&to=2026-11-30&hub_id=]
422 RANGE_TOO_LONG

[GET/PUT /api/v1/ops/settings/cost-assumptions]
422 VALUE_OUT_OF_RANGE (all numbers must be >= 0, drones_per_operator 1-50); 403 FORBIDDEN
```
Conventions: same as S0-BE-01 (Bearer auth, paise, IST, standard error format). 

### Stitch prompt

> [Paste the SkyDrop style prompt from S0-DS-01 first, then:] Desktop web screen: Drone vs bike. Three large comparison cards side by side: 'Delivery time 10.8 min vs 29.4 min', 'Cost per delivery Rs 36 vs Rs 44', 'CO2 per delivery 11 g vs 205 g', drone value in blue, bike in grey, savings in green. Below left: map showing one trip with a straight blue drone path and a winding grey road path. Below right: panel 'Assumptions' with editable number fields (Drone cost per km, Operator cost per hour, Drones per operator, Bike cost per delivery, Traffic factor at 7 PM) and button 'Recalculate'. Badge 'Simulated data'.

### Depends on
BL-BE-01

_Main API: Node/Express/Prisma. /ml/v1 = internal Python FastAPI service._
