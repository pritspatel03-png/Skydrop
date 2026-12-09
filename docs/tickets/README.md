# Ticket index

One file per Jira ticket. Read the ticket file before building it. Sprints 0-6 are the MVP.

| Sprint | Ref | Layer | Points | Summary |
| --- | --- | --- | --- | --- |
| SKY Sprint 0 | [S0-BE-01](S0-BE-01.md) | Backend | 3 | Node/Express API skeleton with API conventions, error format, OpenAPI and health endpoint |
| SKY Sprint 0 | [S0-BE-02](S0-BE-02.md) | Backend | 2 | Python ML service and simulator skeletons, and the Node-to-ML client |
| SKY Sprint 0 | [S0-DO-01](S0-DO-01.md) | DevOps | 1 | Create GitHub monorepo with folder structure and branch rules |
| SKY Sprint 0 | [S0-DO-02](S0-DO-02.md) | DevOps | 1 | Set up Jira project, board, sprints and import this backlog |
| SKY Sprint 0 | [S0-DO-03](S0-DO-03.md) | DevOps | 3 | Local development with Docker Compose (Postgres+PostGIS, Redis, API, simulator) |
| SKY Sprint 0 | [S0-DO-04](S0-DO-04.md) | DevOps | 2 | CI pipeline: lint, test and build for API, apps and dashboard |
| SKY Sprint 0 | [S0-DO-05](S0-DO-05.md) | DevOps | 3 | Staging hosting and auto-deploy on merge |
| SKY Sprint 0 | [S0-DO-06](S0-DO-06.md) | DevOps | 2 | EAS Build setup: development builds and installable APKs for phones |
| SKY Sprint 0 | [S0-DS-01](S0-DS-01.md) | Design | 2 | Design system in Stitch: colours, type, components |
| SKY Sprint 0 | [S0-DS-02](S0-DS-02.md) | Design | 3 | Generate all customer app screens in Stitch and export to Figma |
| SKY Sprint 0 | [S0-DS-03](S0-DS-03.md) | Design | 2 | Generate hub app screens in Stitch and export to Figma |
| SKY Sprint 0 | [S0-DS-04](S0-DS-04.md) | Design | 3 | Generate ops dashboard screens in Stitch and export to Figma |
| SKY Sprint 0 | [S0-DS-05](S0-DS-05.md) | Design | 2 | Clickable Figma prototype of the demo path |
| SKY Sprint 0 | [S0-FE-01](S0-FE-01.md) | Frontend | 3 | React Native (Expo) customer app skeleton: navigation, state, theme, API client |
| SKY Sprint 0 | [S0-FE-02](S0-FE-02.md) | Frontend | 2 | React Native (Expo) hub app skeleton sharing the common packages |
| SKY Sprint 0 | [S0-FE-03](S0-FE-03.md) | Frontend | 3 | Shared packages: API client and types, error messages, design tokens, React Native components |
| SKY Sprint 0 | [S0-FE-04](S0-FE-04.md) | Frontend | 3 | React ops dashboard skeleton with sidebar layout and map |
| SKY Sprint 0 | [S0-PM-01](S0-PM-01.md) | Pitch | 2 | Write one-page scope: use case, users, MVP list |
| SKY Sprint 1 | [S1-BE-01](S1-BE-01.md) | Backend | 5 | Database schema and Prisma migrations for all core tables |
| SKY Sprint 1 | [S1-BE-02](S1-BE-02.md) | Backend | 3 | Seed loader: hubs, drop points, products, inventory, drones, synthetic orders |
| SKY Sprint 1 | [S1-BE-03](S1-BE-03.md) | Backend | 5 | Own phone OTP login: request OTP, verify, refresh tokens, profile |
| SKY Sprint 1 | [S1-BE-04](S1-BE-04.md) | Backend | 2 | Role-based access control dependency for all routes |
| SKY Sprint 1 | [S1-BE-05](S1-BE-05.md) | Backend | 3 | Drop points API: nearest drop points with walking distance |
| SKY Sprint 1 | [S1-BE-06](S1-BE-06.md) | Backend | 3 | Catalog API: categories, product search and product detail with hub stock |
| SKY Sprint 1 | [S1-BE-07](S1-BE-07.md) | Backend | 5 | Cart quote API with payload, stock and serviceability checks |
| SKY Sprint 1 | [S1-BE-08](S1-BE-08.md) | Backend | 5 | Create order with idempotency and stock reservation |
| SKY Sprint 1 | [S1-DA-01](S1-DA-01.md) | Data | 2 | Pull Ahmedabad points of interest and city boundary from OpenStreetMap |
| SKY Sprint 1 | [S1-DA-02](S1-DA-02.md) | Data | 3 | H3 hexagon grid of Ahmedabad with population per cell |
| SKY Sprint 1 | [S1-DA-03](S1-DA-03.md) | Data | 2 | Product catalog seed of about 100 SKUs |
| SKY Sprint 1 | [S1-DA-04](S1-DA-04.md) | Data | 2 | Seed 3 hubs, 20 drop points and 6 drones |
| SKY Sprint 1 | [S1-DA-05](S1-DA-05.md) | Data | 5 | Synthetic order generator for 6 months of Ahmedabad orders |
| SKY Sprint 1 | [S1-FE-01](S1-FE-01.md) | Frontend | 3 | Customer login with phone OTP and language choice |
| SKY Sprint 1 | [S1-FE-02](S1-FE-02.md) | Frontend | 3 | Choose drop point on a map |
| SKY Sprint 1 | [S1-FE-03](S1-FE-03.md) | Frontend | 3 | Home screen with drop point header, categories and popular products |
| SKY Sprint 1 | [S1-FE-04](S1-FE-04.md) | Frontend | 3 | Search, product list and product detail |
| SKY Sprint 1 | [S1-FE-05](S1-FE-05.md) | Frontend | 3 | Cart with live payload meter and blocking messages |
| SKY Sprint 1 | [S1-FE-06](S1-FE-06.md) | Frontend | 3 | Checkout and place order (demo payment until Sprint 5) |
| SKY Sprint 1 | [S1-QA-01](S1-QA-01.md) | QA | 2 | Sprint 1 test pass: API tests and manual order flow |
| SKY Sprint 2 | [S2-BE-01](S2-BE-01.md) | Backend | 3 | Get order, my orders list, timeline and cancel |
| SKY Sprint 2 | [S2-BE-02](S2-BE-02.md) | Backend | 5 | Dispatch v1: assign nearest available drone and start flight |
| SKY Sprint 2 | [S2-BE-03](S2-BE-03.md) | Backend | 3 | Telemetry ingest and automatic order/drone status updates |
| SKY Sprint 2 | [S2-BE-04](S2-BE-04.md) | Backend | 3 | WebSocket gateway for live tracking, hub and fleet channels |
| SKY Sprint 2 | [S2-BE-05](S2-BE-05.md) | Backend | 3 | Delivery handoff: OTP/QR for customer and locker open |
| SKY Sprint 2 | [S2-BE-06](S2-BE-06.md) | Backend | 3 | Ops APIs: fleet drones, active flights, order list and KPIs |
| SKY Sprint 2 | [S2-DA-01](S2-DA-01.md) | Data | 2 | Data validation notebook and data card |
| SKY Sprint 2 | [S2-DO-01](S2-DO-01.md) | DevOps | 2 | Error tracking and logs (Sentry free tier) for API, apps and dashboard |
| SKY Sprint 2 | [S2-FE-01](S2-FE-01.md) | Frontend | 2 | Dashboard login for dispatcher and admin |
| SKY Sprint 2 | [S2-FE-02](S2-FE-02.md) | Frontend | 5 | Customer live tracking screen with moving drone and ETA |
| SKY Sprint 2 | [S2-FE-03](S2-FE-03.md) | Frontend | 3 | Collect order screen with OTP, QR and rating |
| SKY Sprint 2 | [S2-FE-04](S2-FE-04.md) | Frontend | 2 | Order history screen with reorder |
| SKY Sprint 2 | [S2-FE-05](S2-FE-05.md) | Frontend | 5 | Dashboard live map: hubs, drop points, moving drones and routes |
| SKY Sprint 2 | [S2-FE-06](S2-FE-06.md) | Frontend | 3 | Dashboard orders table with filters and detail drawer |
| SKY Sprint 2 | [S2-FE-07](S2-FE-07.md) | Frontend | 2 | KPI cards in dashboard top bar (live) |
| SKY Sprint 2 | [S2-FE-08](S2-FE-08.md) | Frontend | 2 | Locker simulator page for demo handoff |
| SKY Sprint 2 | [S2-QA-01](S2-QA-01.md) | QA | 2 | Sprint 2 end-to-end test: 3 orders to delivered at once |
| SKY Sprint 2 | [S2-SIM-01](S2-SIM-01.md) | Backend | 5 | Drone simulator service: flight state machine, movement and battery model |
| SKY Sprint 2 | [S2-SIM-02](S2-SIM-02.md) | Backend | 2 | Simulator control API (internal) and service authentication |
| SKY Sprint 3 | [S3-BE-01](S3-BE-01.md) | Backend | 3 | Insights API: hotspots, demand forecast and staffing |
| SKY Sprint 3 | [S3-BE-02](S3-BE-02.md) | Backend | 5 | Hub order APIs: list, accept, reject, pick list, packed, loaded |
| SKY Sprint 3 | [S3-BE-03](S3-BE-03.md) | Backend | 2 | Hub WebSocket events for new and changed orders |
| SKY Sprint 3 | [S3-DA-01](S3-DA-01.md) | Data | 3 | Synthetic data upgrade: riders, order leg times, cash vs prepaid, address errors, batches, sample deadlines |
| SKY Sprint 3 | [S3-DA-02](S3-DA-02.md) | Data | 3 | Medicine master: brand to salt mapping, Jan Aushadhi list, synthetic prescriptions |
| SKY Sprint 3 | [S3-FE-01](S3-FE-01.md) | Frontend | 3 | Hub app: staff login and incoming orders board with live alerts |
| SKY Sprint 3 | [S3-FE-02](S3-FE-02.md) | Frontend | 3 | Hub app: pick list and pack with weight check |
| SKY Sprint 3 | [S3-FE-03](S3-FE-03.md) | Frontend | 3 | Hub app: load drone by scanning box QR |
| SKY Sprint 3 | [S3-FE-04](S3-FE-04.md) | Frontend | 5 | Dashboard demand screen: H3 hotspot heatmap with hour slider |
| SKY Sprint 3 | [S3-FE-05](S3-FE-05.md) | Frontend | 3 | Dashboard peak-time screen: weekday x hour heatmap, 24h forecast and staffing |
| SKY Sprint 3 | [S3-ML-01](S3-ML-01.md) | ML | 3 | Build ML feature tables: hourly orders per city, hub and H3 cell |
| SKY Sprint 3 | [S3-ML-02](S3-ML-02.md) | ML | 3 | Demand hotspots: orders per H3 cell and DBSCAN clusters |
| SKY Sprint 3 | [S3-ML-03](S3-ML-03.md) | ML | 2 | Peak-time baseline forecast and evaluation method |
| SKY Sprint 3 | [S3-ML-04](S3-ML-04.md) | ML | 5 | Peak-time model: LightGBM hourly demand forecast with intervals |
| SKY Sprint 3 | [S3-ML-05](S3-ML-05.md) | ML | 3 | Nightly ML job: refresh hotspots, 7-day forecast and staffing suggestion |
| SKY Sprint 3 | [S3-ML-06](S3-ML-06.md) | ML | 1 | Model card for hotspot and peak-time models |
| SKY Sprint 3 | [S3-ML-07](S3-ML-07.md) | ML | 3 | Self-hosted road routing (OSRM) for bike travel times |
| SKY Sprint 3 | [S3-QA-01](S3-QA-01.md) | QA | 2 | Sprint 3 test: hub flow and ML screens with fresh data |
| SKY Sprint 4 | [S4-BE-01](S4-BE-01.md) | Backend | 3 | Hub inventory APIs and restock requests |
| SKY Sprint 4 | [S4-BE-02](S4-BE-02.md) | Backend | 2 | Stock forecast insights API for the dashboard |
| SKY Sprint 4 | [S4-BE-03](S4-BE-03.md) | Backend | 3 | Airspace zones: seed airport zones and red zones, read and edit APIs |
| SKY Sprint 4 | [S4-BE-04](S4-BE-04.md) | ML | 5 | Route planner v2 in the ML service: avoid restricted zones, check range and energy |
| SKY Sprint 4 | [S4-BE-05](S4-BE-05.md) | Backend | 2 | Serviceability: block drop points and orders inside restricted zones |
| SKY Sprint 4 | [S4-BE-06](S4-BE-06.md) | Backend | 5 | Node dispatch integration: modes, riders, re-planning loop and drones-off setting |
| SKY Sprint 4 | [S4-FE-01](S4-FE-01.md) | Frontend | 3 | Hub app: inventory with low-stock alerts, AI restock suggestion and requests |
| SKY Sprint 4 | [S4-FE-02](S4-FE-02.md) | Frontend | 3 | Dashboard stock forecast screen |
| SKY Sprint 4 | [S4-FE-03](S4-FE-03.md) | Frontend | 2 | Customer app: unavailable drop points and route preview around zones |
| SKY Sprint 4 | [S4-FE-04](S4-FE-04.md) | Frontend | 3 | Dashboard: drones-off switch and before/after dispatch comparison |
| SKY Sprint 4 | [S4-ML-01](S4-ML-01.md) | ML | 2 | SKU demand dataset: daily units per hub and product |
| SKY Sprint 4 | [S4-ML-02](S4-ML-02.md) | ML | 5 | SKU demand forecast per hub for the next 7 days |
| SKY Sprint 4 | [S4-ML-03](S4-ML-03.md) | ML | 3 | Inventory policy: safety stock, reorder point, restock quantity and risk |
| SKY Sprint 4 | [S4-ML-04](S4-ML-04.md) | ML | 1 | Add stock job to nightly ML run |
| SKY Sprint 4 | [S4-ML-05](S4-ML-05.md) | ML | 3 | Mode choice engine: drone, bike or walk per order (with drones-off switch) |
| SKY Sprint 4 | [S4-ML-06](S4-ML-06.md) | ML | 5 | Rider routing with time windows and batching (OR-Tools VRP) |
| SKY Sprint 4 | [S4-QA-01](S4-QA-01.md) | QA | 2 | Sprint 4 test: zones, routing and stock |
| SKY Sprint 4 | [S4-SIM-01](S4-SIM-01.md) | Backend | 3 | Simulator: multi-waypoint routes, charging and re-route command |
| SKY Sprint 4 | [S4-SIM-02](S4-SIM-02.md) | Backend | 3 | Rider simulator: bikes move along OSRM roads and send positions |
| SKY Sprint 5 | [S5-BE-01](S5-BE-01.md) | Backend | 3 | Weather service and automatic go/no-go holds |
| SKY Sprint 5 | [S5-BE-02](S5-BE-02.md) | Backend | 3 | Card payments with Stripe (test mode) and webhook |
| SKY Sprint 5 | [S5-BE-03](S5-BE-03.md) | Backend | 2 | Prescription upload for prescription medicines |
| SKY Sprint 5 | [S5-BE-04](S5-BE-04.md) | Backend | 3 | Ops control actions: reassign drone, hold/release order, drone commands |
| SKY Sprint 5 | [S5-BE-05](S5-BE-05.md) | Backend | 3 | Node: use promise ETA in quote and order, re-estimate on each status change |
| SKY Sprint 5 | [S5-BE-06](S5-BE-06.md) | Backend | 3 | Node: prescription review queue for pharmacists |
| SKY Sprint 5 | [S5-FE-01](S5-FE-01.md) | Frontend | 3 | Customer checkout with Stripe Payment Sheet (test mode) |
| SKY Sprint 5 | [S5-FE-02](S5-FE-02.md) | Frontend | 3 | Gujarati, Hindi and English in customer app |
| SKY Sprint 5 | [S5-FE-03](S5-FE-03.md) | Frontend | 2 | Customer safety banner and drone vs bike ETA |
| SKY Sprint 5 | [S5-FE-04](S5-FE-04.md) | Frontend | 2 | Prescription upload in cart |
| SKY Sprint 5 | [S5-FE-05](S5-FE-05.md) | Frontend | 3 | Dashboard fleet and safety screen: drone table, weather, holds, kite mode |
| SKY Sprint 5 | [S5-FE-06](S5-FE-06.md) | Frontend | 2 | Dashboard dispatch actions: reassign, hold, return to hub |
| SKY Sprint 5 | [S5-FE-07](S5-FE-07.md) | Frontend | 2 | Customer app: show delivery mode (drone, bike or walk) in tracking |
| SKY Sprint 5 | [S5-FE-08](S5-FE-08.md) | Frontend | 2 | Customer app: show ETA range and live updates |
| SKY Sprint 5 | [S5-FE-09](S5-FE-09.md) | Frontend | 2 | Dashboard: ETA accuracy screen (promised vs actual) |
| SKY Sprint 5 | [S5-FE-10](S5-FE-10.md) | Frontend | 3 | Hub app: pharmacist review screen (photo next to AI-read medicines) |
| SKY Sprint 5 | [S5-FE-11](S5-FE-11.md) | Frontend | 3 | Customer app: upload prescription, see read medicines and generic offer |
| SKY Sprint 5 | [S5-ML-01](S5-ML-01.md) | ML | 5 | Promise-ETA engine: 4 leg models with ranges |
| SKY Sprint 5 | [S5-ML-02](S5-ML-02.md) | ML | 5 | Prescription reading: OCR, medicine matching and confidence (PaddleOCR + fallback) |
| SKY Sprint 5 | [S5-ML-03](S5-ML-03.md) | ML | 2 | Generic medicine suggestions (same salt and strength, Jan Aushadhi first) |
| SKY Sprint 5 | [S5-QA-01](S5-QA-01.md) | QA | 2 | Sprint 5 test: payments, languages, safety holds |
| SKY Sprint 6 | [S6-BE-01](S6-BE-01.md) | Backend | 3 | Demo mode: speed control and scripted scenarios |
| SKY Sprint 6 | [S6-BE-02](S6-BE-02.md) | Backend | 2 | Node: address book with pin check and nearest drop point |
| SKY Sprint 6 | [S6-DA-01](S6-DA-01.md) | Data | 2 | Fixed demo dataset and one-command reset |
| SKY Sprint 6 | [S6-DO-01](S6-DO-01.md) | DevOps | 2 | Offline demo setup on a laptop (no internet needed) |
| SKY Sprint 6 | [S6-DO-02](S6-DO-02.md) | DevOps | 2 | Security pass before showing publicly |
| SKY Sprint 6 | [S6-DS-01](S6-DS-01.md) | Design | 1 | Record backup demo video |
| SKY Sprint 6 | [S6-FE-01](S6-FE-01.md) | Frontend | 3 | Customer app: add address with pin warning and drop point suggestion |
| SKY Sprint 6 | [S6-ML-01](S6-ML-01.md) | ML | 3 | Address parsing and geocoding for Indian addresses (self-hosted Photon) |
| SKY Sprint 6 | [S6-ML-02](S6-ML-02.md) | ML | 2 | Demand sensing: festivals, Uttarayan and weather in forecasts with SHAP reasons |
| SKY Sprint 6 | [S6-PM-01](S6-PM-01.md) | Pitch | 3 | Pitch deck with demo, metrics and honest limits |
| SKY Sprint 6 | [S6-PM-02](S6-PM-02.md) | Pitch | 2 | Q&A sheet for judges and investors |
| SKY Sprint 6 | [S6-PM-03](S6-PM-03.md) | Pitch | 1 | Metrics sheet pulled from the system |
| SKY Sprint 6 | [S6-QA-01](S6-QA-01.md) | QA | 3 | Full regression on 2 phones, 1 tablet and dashboard |
| SKY Sprint 6 | [S6-QA-02](S6-QA-02.md) | QA | 2 | Load test: 30 drones and 100 orders per hour |
| SKY Sprint 7 | [S7-BE-01](S7-BE-01.md) | Backend | 3 | Battery and range aware dispatch |
| SKY Sprint 7 | [S7-BE-02](S7-BE-02.md) | Backend | 2 | Kite season (Uttarayan) safety mode |
| SKY Sprint 7 | [S7-BE-03](S7-BE-03.md) | Backend | 2 | Node: assistant endpoint (auth, rate limit, cart updates, audio storage) |
| SKY Sprint 7 | [S7-BE-04](S7-BE-04.md) | Backend | 3 | Batches, expiry alerts and FEFO picking |
| SKY Sprint 7 | [S7-FE-01](S7-FE-01.md) | Frontend | 5 | Dashboard airspace layer and temporary zone editor |
| SKY Sprint 7 | [S7-FE-02](S7-FE-02.md) | Frontend | 3 | Customer app: voice and chat ordering screen |
| SKY Sprint 7 | [S7-FE-03](S7-FE-03.md) | Frontend | 3 | Dashboard: 'Ask your data' copilot panel and daily summary card |
| SKY Sprint 7 | [S7-FE-04](S7-FE-04.md) | Frontend | 2 | Hub app: expiry alerts screen |
| SKY Sprint 7 | [S7-ML-01](S7-ML-01.md) | ML | 3 | Speech in and out for Gujarati, Hindi, English (Sarvam or IndicConformer) |
| SKY Sprint 7 | [S7-ML-02](S7-ML-02.md) | ML | 5 | Ordering assistant agent with tools and medical-advice guardrail |
| SKY Sprint 7 | [S7-ML-03](S7-ML-03.md) | ML | 5 | Ops copilot: safe text-to-SQL with guardrails |
| SKY Sprint 7 | [S7-ML-04](S7-ML-04.md) | ML | 2 | Automatic daily incident summary |
| SKY Sprint 7 | [S7-ML-05](S7-ML-05.md) | ML | 3 | Failed-delivery and fraud risk score per order |
| Backlog | [BL-BE-01](BL-BE-01.md) | Backend | 5 | Drone vs bike comparison: time, cost and CO2 with editable assumptions |
| Backlog | [BL-FE-01](BL-FE-01.md) | Frontend | 3 | Dashboard drone vs bike comparison screen |
| Backlog | [BL-FE-02](BL-FE-02.md) | Frontend | 3 | Dashboard hub placement planner screen |
| Backlog | [BL-ML-01](BL-ML-01.md) | ML | 5 | Hub placement optimizer (maximal coverage with OR-Tools) |
| Backlog | [BL-ML-02](BL-ML-02.md) | ML | 2 | Refill prediction and reminders for chronic medicines |
| Backlog | [BL-ML-03](BL-ML-03.md) | ML | 5 | Lab-sample routing with time-to-lab deadlines |
| Backlog | [BL-ML-04](BL-ML-04.md) | ML | 3 | Cold-chain excursion prediction for 2-8 C boxes |
| Backlog | [BL-ML-05](BL-ML-05.md) | ML | 5 | Shelf counting from photos in the hub app |
| Backlog | [BL-ML-06](BL-ML-06.md) | ML | 3 | Proof-of-delivery photo check |
| Backlog | [BL-ML-07](BL-ML-07.md) | ML | 5 | Address mismatch classifier (IndicBERT) replacing the rule |
