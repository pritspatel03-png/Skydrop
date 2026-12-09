# [S2-SIM-01] Drone simulator service: flight state machine, movement and battery model

| Field | Value |
| --- | --- |
| Sprint | SKY Sprint 2 |
| Layer | Backend |
| App / surface | Simulator |
| Epic | Drone simulator, dispatch and live tracking |
| Priority | Highest |
| Points | 5 |
| Owner | Backend dev |
| Depends on | S0-DO-03 |

### Goal
As the team we need drones that behave like real ones so we can demo without hardware.

### Details
- Python asyncio service (services/simulator; Python is kept here because the ML and geo libraries are Python), one task per active drone, tick every 1 s of simulated time (speed_multiplier from config).
- Phases: takeoff (climb 3 m/s to cruise_alt), cruise_out (15 m/s along waypoints, heading from bearing), lowering (hover at drop point, 30 s winch), cruise_back, landing, landed -> charging.
- Battery: drain % per tick = (hover_w or cruise_w x payload factor) x dt / battery_wh x 100. Defaults cruise 220 W, hover 300 W, +10% per kg payload. Charging 20% -> 100% in 45 min.
- Small random wind noise on position (+/- 2 m) so tracks look real.
- Publishes telemetry JSON to Redis channel 'telemetry'; keeps state in memory and in Redis hash sim:drone:{id} so restarts recover.
- Commands: pause (hover in place), resume, return_to_hub, emergency_land (descend at current point).
- Unit tests for distance, bearing, battery drain and phase changes.

### Acceptance criteria
1. A 4 km route at 15 m/s reaches the drop point in about 4.5 min of simulated time (+ takeoff).
1. Telemetry messages arrive once per simulated second with all fields in the Response column.
1. return_to_hub during cruise_out turns the drone back within 2 ticks.
1. Battery never goes below 0; drone in emergency when below 10% lands immediately.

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
S0-DO-03

_Main API: Node/Express/Prisma. /ml/v1 = internal Python FastAPI service._
