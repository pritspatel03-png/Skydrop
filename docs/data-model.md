# SkyDrop data model (S1-BE-01)

The single source of truth is `services/api/prisma/schema.prisma` (44 tables,
26 Postgres enums). Geography columns use PostGIS `geography(...,4326)` with GIST
indexes and are queried with `$queryRaw`; CHECK constraints
(`inventory.reserved <= quantity`, `products.weight_g > 0`, `ratings.stars 1-5`)
live in the `core_tables` migration.

## Table groups

- **Identity/auth**: users, otp_requests, refresh_tokens
- **Network**: hubs, drop_points, drones, riders, rider_assignments
- **Catalog/stock**: categories, products, inventory, inventory_movements, inventory_batches
- **Orders**: orders, order_items, order_events, order_leg_times, ratings
- **Flights/airspace**: flights, telemetry, airspace_zones, weather_observations, holds
- **Ops/meta**: settings, payments, uploads, restock_requests(+items), audit_log
- **Addresses/pharmacy**: addresses, medicine_master, prescriptions(+items)
- **ML/assistant**: demand_forecast, hotspot_cells, hotspot_clusters, stock_forecast, ml_runs, assistant_sessions, copilot_queries, daily_summaries

## Exporting the ER diagram to docs/data-model.png

PNG export needs a GUI tool (no headless renderer is installed here):

1. Open <https://dbdiagram.io> → Import → "From Prisma", paste `schema.prisma`, Export → PNG, save as `docs/data-model.png`; **or**
2. In DBeaver connect to the `skydrop` database → right-click the `public` schema → View Diagram → Export as PNG.
