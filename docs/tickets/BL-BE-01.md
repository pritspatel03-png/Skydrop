# [BL-BE-01] Drone vs bike comparison: time, cost and CO2 with editable assumptions

| Field | Value |
| --- | --- |
| Sprint | Backlog |
| Layer | Backend |
| App / surface | API |
| Epic | Machine learning and insights |
| Priority | Low |
| Points | 5 |
| Owner | Backend dev |
| Depends on | S4-BE-04 |

### Goal
As a judge or investor I see in one number why a drone is better for this trip.

### Details
- Drone: route planner distance and time + 2 min takeoff/landing + 0.5 min lowering + waiting time for drone.
- Bike: OpenRouteService directions API (profile cycling-regular or driving-car as two-wheeler proxy; free key, cache results per hub-drop pair) x traffic factor by hour from settings + 3 min parking/handover. Fallback: straight distance x 1.4 / 20 km/h.
- Cost: drone = fixed per flight + per km x distance + operator cost per hour / drones_per_operator x flight hours. Bike = per delivery + per km x distance.
- CO2: per km factors from settings (clearly labelled assumptions).
- Summary endpoint averages over delivered orders in a range (precompute per order at delivery time and store in orders.metrics jsonb).
- Settings versioned; every result returns assumptions_version.

### Acceptance criteria
1. Changing bike_cost_per_delivery_inr in settings changes results immediately.
1. If ORS fails, response still returns with bike_source='fallback'.
1. Unit tests for cost formulas.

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

### Data fields
```
Tables touched: settings (cost_assumptions), orders (metrics jsonb)
orders: id PK (ord_), user_id FK, hub_id FK, drop_point_id FK, status enum(placed, paid, accepted, packing, ready, in_flight, arrived, delivered, cancelled, failed, on_hold), priority bool, subtotal_paise, delivery_fee_paise, priority_fee_paise, total_paise, total_weight_g, payment_method enum(card, demo), payment_status enum(pending, paid, failed, refunded), prescription_file_id NULL, otp_hash text, otp_attempts int, otp_locked_until NULL, locker_slot NULL, notes text, idempotency_key text (UNIQUE with user_id), hold_reason NULL, cancel_reason NULL, accepted_at, loaded_at, arrived_at, delivered_at, cancelled_at.
settings: key text PK (cost_assumptions, kite_mode, safety_thresholds, payload_limits, fees), value jsonb, version int, updated_by, updated_at.
orders (new columns): mode enum(drone, bike, walk), mode_reason text, promise_p50_min, promise_p10_min, promise_p90_min, promise_by timestamptz, eta_source enum(model, fallback), risk_score float, risk_level enum(low, medium, high), risk_reasons text[], address_id NULL.
```

### Depends on
S4-BE-04

_Main API: Node/Express/Prisma. /ml/v1 = internal Python FastAPI service._
