# [S4-SIM-01] Simulator: multi-waypoint routes, charging and re-route command

| Field | Value |
| --- | --- |
| Sprint | SKY Sprint 4 |
| Layer | Backend |
| App / surface | Simulator |
| Epic | Drone simulator, dispatch and live tracking |
| Priority | High |
| Points | 3 |
| Owner | Backend dev |
| Depends on | S2-SIM-01 |

### Goal
Simulated drones follow the bent routes and recharge realistically.

### Details
- Follow waypoint list in order, turning at each waypoint.
- Charging state at hub from landed until 100% or next flight.
- New command 'reroute' with new waypoints for in-flight drones (used when a temporary zone appears).

### Acceptance criteria
1. Drone visibly bends around the airport zone on the dashboard.
1. Reroute mid-flight changes path within 2 ticks.
1. Charging matches the configured rate.

### API contract
POST/GET /sim/v1/flights ; /sim/v1/drones ; /sim/v1/drones/{id}/command ; /sim/v1/config  (internal, header X-Service-Token)

*Request:*
```
[POST/GET /sim/v1/flights ; /sim/v1/drones ; /sim/v1/drones/{id}/command ; /sim/v1/config  (internal, header X-Service-Token)]
POST /sim/v1/flights {"flight_id": "flt_0456", "drone_id": "drn_03", "start": {"lat": 23.0365, "lng": 72.5611}, "waypoints": [{"lat": 23.0350, "lng": 72.5700, "alt_m": 55}, {"lat": 23.0341, "lng": 72.5862, "alt_m": 55}], "return_waypoints": [...], "cruise_speed_mps": 15, "lower_seconds": 30}. POST /sim/v1/drones/{id}/command {"action": "pause" | "resume" | "return_to_hub" | "emergency_land"}. POST /sim/v1/config {"speed_multiplier": 5}
```
*Response:*
```
[POST/GET /sim/v1/flights ; /sim/v1/drones ; /sim/v1/drones/{id}/command ; /sim/v1/config  (internal, header X-Service-Token)]
POST flights -> 202 {"accepted": true}. GET /sim/v1/drones -> {"items": [{"drone_id": "drn_03", "state": "cruise_out", "lat": 23.03, "lng": 72.58, "alt_m": 55, "battery_pct": 71.5}]}. Telemetry is published every 1 s (simulated time) to Redis channel "telemetry" as JSON: {"flight_id", "drone_id", "ts", "lat", "lng", "alt_m", "heading_deg", "speed_mps", "battery_pct", "phase"}. Phases: takeoff, cruise_out, lowering, cruise_back, landing, landed, charging, holding, emergency_landing.
```
*Errors:*
```
[POST/GET /sim/v1/flights ; /sim/v1/drones ; /sim/v1/drones/{id}/command ; /sim/v1/config  (internal, header X-Service-Token)]
401 BAD_SERVICE_TOKEN; 409 DRONE_BUSY; 422 INVALID_ROUTE (fewer than 1 waypoint or over range)
```
Conventions: same as S0-BE-01 (Bearer auth, paise, IST, standard error format). 

### Depends on
S2-SIM-01

_Main API: Node/Express/Prisma. /ml/v1 = internal Python FastAPI service._
