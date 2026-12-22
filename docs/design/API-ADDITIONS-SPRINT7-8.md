# API fields the Sprint 7–8 designs need

The original tickets do not return these. Add them in the backend prompt named here, **after checking the real code**: if something equivalent already exists, use it. Put the contract in the OpenAPI/Zod schema and test it. Names are proposals. If a field cannot be provided honestly, hide that part of the screen; never invent a value.

| Screen | Add | In prompt |
| --- | --- | --- |
| S7x-02 battery | On the order: `drone_wait {drone_id, charge_pct, charge_needed_pct, takeoff_at}`; `POST /orders/{id}/switch-to-bike` (owner only, only before take-off, returns the new time range) | S7-BE-01 |
| S7x-02 kite, S7x-06 | `/safety/status`: `blocked_until`, `orders_moved_to_bike_today`, `kite_reports {count, area}`; drop points: `route_km` | S7-BE-02 |
| S7x-03 | Per affected flight: `before` and `after` `{distance_km, flight_min, energy_wh}`; live `alt_m` | S7-FE-01 (API part) |
| S7x-04 | Daily summary: `holds [{reason, start, end, late_orders}]` | S7-ML-04 |
| S7x-05 | Score: `base_value`, `reasons [{code, text, contribution}]`; order: `typed_location`, `pin_location`, `pin_distance_m`; `POST /ops/orders/{id}/confirm-check` (audited) | S7-ML-05, S7-FE-07 |
| S7x-07, S7x-08 | Alert: `discount_pct`, `target_hub {id, name}`; actions move / discount / return and `undo` (5 s window, audited) | S7-BE-04 |
| S8x-01 | Summary: `avg_km` per mode | S8-BE-01 |
| S8x-02 | `today {coverage_pct, avg_flight_min}`, `solved [{hubs, coverage_pct}]`, area names for uncovered cells | S8-ML-01 |
| S8x-03 | Past order dates per medicine, and irregular medicines with `status: NOT_REGULAR` | S8-BE-02 |
| S8x-04 | `matched_order_id`, a short-lived signed URL for the matched photo, `similarity` | S8-ML-03 |
| S8x-05 | On the order: `cold_box {box, ice_packs_placed, confirmed_by, confirmed_at}` | S8-ML-04, S8-FE-05 |

## States not drawn (build them in the same style)
Voice: too noisy, no connection, too long, last 5 seconds. Kite mode: the confirmation when switching off. Airspace: the Look and Check route tools. Cold box on the hub phone. For each, follow docs/design/DESIGN-RULES.md, then show it to me before calling it done.
