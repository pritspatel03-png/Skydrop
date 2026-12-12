# Self-hosted road routing (OSRM) — S3-ML-07

Real road travel times for riders (two-wheelers), free and offline, so dispatch
and ETA are believable. All distances/times here are **simulated-world** inputs.

## What runs

- **Graph**: Geofabrik `western-zone` (Gujarat) extract, cropped to the Ahmedabad
  bbox `72.45,22.90,72.75,23.20`, built with the OSRM **car** profile as a
  two-wheeler proxy (scooters follow the road network at ~car speeds in traffic —
  far closer than the bicycle profile).
- **Build**: `make osrm-build` (`data/scripts/osrm_prepare.sh`) → `data/osrm/ahmedabad.osrm*`.
- **Serve**: the `osrm` service in `docker-compose.yml` (`osrm-routed --algorithm mld`), port 5000.
- **Use**: `services/ml/app/routing.py` — `travel_time(a, b)` and `table(sources, destinations)`,
  points as `(lat, lng)`, results in seconds, cached in Redis for 24 h.
- **Fallback**: if OSRM is unreachable, a haversine estimate (straight line × 1.4
  at 20 km/h), logged as `osrm_fallback`. So dispatch never blocks on routing.

## RAM and disk

Cropping to the city bbox keeps this small. Measured on this machine (Windows 11,
Docker Desktop) after `make osrm-build`:

| Item | Value |
| --- | --- |
| western-zone pbf (download; deletable after build) | 214 MB |
| cropped `ahmedabad.osm.pbf` | 7.3 MB |
| `ahmedabad.osrm*` graph (served) | 95 MB |
| `osrm-routed` RAM, idle | 60 MB |
| peak RAM during build (`osrm-customize`) | 90 MB |

> The cropped city graph serves in ~60 MB — well under 512 MB — which is why we
> crop to the bbox rather than serve all of western-zone.

## Hand-checked routes

Compared against a consumer map app (driving mode). OSRM here uses **free-flow**
road speeds — it has no live traffic — so it lands near the map app's no-traffic
(late-night) estimate and a bit under the typical-traffic figure, as expected.
Reproduce from `services/ml`:
`py -3.11 -c "from app.routing import travel_time; print(travel_time((23.0375,72.5600),(23.0300,72.5120))/60)"`

| From → To | OSRM road dist | OSRM (car, free-flow) | Map app (driving, typical) |
| --- | --- | --- | --- |
| Navrangpura hub → Satellite hub (23.0375,72.5600 → 23.0300,72.5120) | 6.8 km | 7.6 min | ~12–16 min |
| CG Road locker → Maninagar locker (23.0330,72.5650 → 22.9990,72.5990) | 7.0 km | 8.0 min | ~15–20 min |
| Satellite hub → SVPI airport (23.0300,72.5120 → 23.0772,72.6347) | 19.3 km | 21.2 min | ~28–35 min |

The three ratios (road vs straight-line distance, and time vs a 60 km/h straight
line) are consistent and believable. `test_handchecked_routes_plausible` asserts
OSRM beats a straight-line-at-60 lower bound and stays under the fallback estimate.

> Traffic-aware times come later from the simulated-world speed factors
> (`weather`/`hour_profile` in `SYNTHETIC-DATA.md`), applied on top of these
> free-flow road times. OSRM's job is the road geometry and free-flow baseline.
