# [BL-FE-02] Dashboard hub placement planner screen

| Field | Value |
| --- | --- |
| Sprint | Backlog |
| Layer | Frontend |
| App / surface | Ops dashboard |
| Epic | Machine learning and insights |
| Priority | Low |
| Points | 3 |
| Owner | Web dev |
| Depends on | BL-ML-01 |

### Goal
As founders we explore where new hubs should go.

### Details
- Controls: number of hubs slider (1-8), range km, exclude yellow toggle, keep existing toggle, 'Run' button with spinner.
- Map: existing hubs solid, suggested hubs dashed markers with range circles, demand hexes underneath, zones on top.
- Results: coverage %, avg flight min, uncovered hotspots list; compare to current network.

### Acceptance criteria
1. Running with k=4 shows 4 hubs and coverage numbers.
1. Suggested hubs never sit inside red zones.
1. Matches Figma BL-FE-02.

### API contract
POST /api/v1/insights/hub-plan
GET /api/v1/airspace/zones?bbox=72.40,22.90,72.80,23.20&active_at=

*Request:*
```
[POST /api/v1/insights/hub-plan]
{"k": 4, "range_km": 5.0, "exclude_yellow": true, "keep_existing_hubs": true}

[GET /api/v1/airspace/zones?bbox=72.40,22.90,72.80,23.20&active_at=]
Query params: bbox = minLng,minLat,maxLng,maxLat (required), active_at optional (default now)
```
*Response:*
```
[POST /api/v1/insights/hub-plan]
{"data_source": "simulated", "k": 4, "hubs": [{"rank": 1, "center": {"lat": 23.0128, "lng": 72.5650}, "h3": "883da1...", "area_name": "Paldi", "covered_orders_per_day": 310, "existing_hub_id": null}], "coverage_pct": 82.4, "avg_flight_min": 6.1, "uncovered_top_cells": [{"h3": "...", "orders_per_day": 22}], "solve_time_ms": 840}

[GET /api/v1/airspace/zones?bbox=72.40,22.90,72.80,23.20&active_at=]
{"type": "FeatureCollection", "features": [{"type": "Feature", "id": "zn_svpi_yellow_8_12", "properties": {"name": "SVPI Airport 8-12 km band", "zone_type": "yellow", "max_alt_m": 60, "source": "APPROXIMATE - verify on Digital Sky", "active_from": null, "active_to": null, "note": "Green up to 200 ft in this band"}, "geometry": {"type": "Polygon", "coordinates": [[[72.55, 23.02], "..."]]}}]}
```
*Errors:*
```
[POST /api/v1/insights/hub-plan]
422 K_OUT_OF_RANGE (1-10); 422 RANGE_OUT_OF_RANGE (1-15 km); 504 SOLVER_TIMEOUT (over 20 s)

[GET /api/v1/airspace/zones?bbox=72.40,22.90,72.80,23.20&active_at=]
400 INVALID_BBOX
```
Conventions: same as S0-BE-01 (Bearer auth, paise, IST, standard error format). 

### Stitch prompt

> [Paste the SkyDrop style prompt from S0-DS-01 first, then:] Desktop web screen: Hub planner. Map with light demand hexagons, 3 solid blue existing hub markers and 2 dashed orange suggested hub markers each with a translucent range circle, airport zone rings in yellow and red. Left panel: slider 'Number of hubs: 5', 'Drone range 5 km', toggles 'Avoid yellow zones' and 'Keep existing hubs', orange button 'Run plan'. Results card: 'Demand covered 82%', 'Avg flight 6.1 min', '+14% vs today', list 'Not covered: Vatva, Naroda'.

### Depends on
BL-ML-01

_Main API: Node/Express/Prisma. /ml/v1 = internal Python FastAPI service._
