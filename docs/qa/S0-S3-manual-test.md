# SkyDrop manual-test playbook — Sprint 0 → Sprint 3

Every scenario you can test by hand, with the exact accounts, OTP codes and seeded
IDs. **All order/drone/ML data is simulated** and is labelled "Simulated data"
wherever ML results show.

- Ports: API `:8000`, simulator control `:8200`, dashboard `:5173`, ML internal only.
- Local DB runs in Docker (host port `55432`); `make` targets talk to it for you.
- Money is paise (`13300` = ₹133.00), weight grams, distance km, time stored UTC / shown IST.

---

## 0. One-time setup

**Server (your laptop):**
```bash
cp .env.example .env            # keep OTP_DEV_MODE=true for demos
make up                         # db, redis, api:8000, ml, simulator
make migrate                    # prisma migrate deploy
npm run seed -w services/api    # hubs, drops, products, inventory, drones, 4 test users + 6 months of orders
```
Health check: open `http://localhost:8000/api/v1/health` → `status: ok`, `db: ok`, `redis: ok`.

**Dashboard (web):** `npm run dev -w apps/dashboard` → `http://localhost:5173`

**Customer app (phone):** phone + laptop on the same Wi-Fi; find the laptop LAN IP
(`ipconfig` → IPv4 like `192.168.1.23`).
```bash
cd apps/customer_app
EXPO_PUBLIC_API_BASE_URL=http://<LAN-IP>:8000 npx expo start   # scan QR in Expo Go
```

**Fast drones (optional):** `SIM_SPEED_MULTIPLIER=20` in `.env` before `make up`, or
```bash
curl -X POST http://localhost:8200/sim/v1/config \
  -H "X-Service-Token: dev-sim-service-token" -H "Content-Type: application/json" \
  -d '{"speed_multiplier": 20}'
```

---

## 1. Accounts & credentials

Login is **our own phone OTP** (no Firebase). In dev (`OTP_DEV_MODE=true`) no SMS is
sent — the code comes back in the response as `dev_otp` and shows in each app's dev banner.

| Who | Phone (login) | OTP | Role | Notes |
| --- | --- | --- | --- | --- |
| Demo Customer | `+919999900001` | **`123456`** (fixed) | customer | in `TEST_PHONES` → always 123456 |
| Spare Customer | `+919999900002` | **`123456`** (fixed) | — | in `TEST_PHONES`; no seeded user row |
| Navrangpura Staff | `+919999900010` | read `dev_otp` from response/banner | hub_staff | `is_pharmacist=true`, `hub_navrangpura` |
| Demo Dispatcher | `+919999900020` | read `dev_otp` | dispatcher | dashboard access |
| Demo Admin | `+919999900030` | read `dev_otp` | admin | dashboard + ML trigger |

> The two `TEST_PHONES` accept the fixed code `123456`. The staff/dispatcher/admin
> phones are **not** test phones, so their code is random each time — read it from the
> `dev_otp` field (the dashboard login shows it under the phone box).

**There are no usernames/passwords anywhere** — every app uses phone + OTP. Dashboard
rejects non-dispatcher/admin phones with `ROLE_NOT_ALLOWED` ("You do not have access").

---

## 2. Seed reference (what's in the DB after `npm run seed`)

**Hubs** (`hub_staff` only ever sees their own):

| id | name | auto-accept |
| --- | --- | --- |
| `hub_navrangpura` | Navrangpura Hub | yes |
| `hub_satellite` | Satellite Hub | yes |
| `hub_maninagar` | Maninagar Hub | yes |

**Drop points** (20 total): e.g. `dp_001` Shivalik Society Gate (→ hub_satellite),
`dp_004` Paldi Society Gate (→ hub_navrangpura). Some have lockers; a few are
unserviceable or in an airport no-fly zone — labelled "verify on Digital Sky".

**Products** (~100 SKUs, id = `prd_<SKU>`):
- No prescription: `prd_SKD0001` Paracetamol 500mg (₹25.00, 20 g), `prd_SKD0003` Ibuprofen 400mg.
- **Needs prescription** (pharmacist must approve): `prd_SKD0036` Amoxicillin, `prd_SKD0037` Azithromycin, `prd_SKD0038` Metformin.
- Every product is stocked at every hub; shelf tags like `A3`.

**Drones:** 6 seeded across hubs; `npm run seed:hub-demo` tops Navrangpura up to 10
healthy + 1 at 18 % battery for the hub board.

---

## 3. What is built vs pending (be honest in the demo)

| Area | Built & testable now | Pending ticket |
| --- | --- | --- |
| Sprint 0 infra, health, skeletons | ✅ | — |
| Sprint 1 auth, catalog, cart, order (API + customer app) | ✅ | — |
| Sprint 2 dispatch, telemetry, tracking, handoff, dashboard login/map/orders/KPIs, locker | ✅ | — |
| Sprint 3 **backend**: hub order APIs, hub WS, insights API | ✅ (via curl) | — |
| Sprint 3 **ML**: features, hotspots, baseline, LightGBM, nightly job, OSRM | ✅ (scripts/curl) | — |
| Sprint 3 **components** (S3-UI-01) | ✅ gallery routes | — |
| Sprint 3 hub **app screens** (login board / pick-pack / load) | ⏳ components only | S3-FE-01/02/03 |
| Sprint 3 dashboard **screens** (demand map / peak-time) | ⏳ components only | S3-FE-04/05 |

So Sprint 3 hub & dashboard *screens* are tested through the **component gallery** and
the **API**, not yet as full app flows.

---

## 4. Sprint 0 — foundation

| # | Scenario | Steps | Expect |
| --- | --- | --- | --- |
| 0.1 | API health | `curl localhost:8000/api/v1/health` | `{status:"ok", db:"ok", redis:"ok", ml:"ok"}` |
| 0.2 | Error shape | `curl localhost:8000/api/v1/does-not-exist` | `404` + `{"error":{"code":"NOT_FOUND",...}}` |
| 0.3 | OpenAPI | open `localhost:8000/api/v1/openapi.json` | valid spec; `/auth/otp/request` present |
| 0.4 | ML service guarded | `curl localhost:8000/.. ` internal only; direct ML call needs `X-Service-Token` | 401 without token |
| 0.5 | Apps boot | start customer app / dashboard | skeleton + nav render, no red screen |

---

## 5. Sprint 1 — login, catalog, cart, order

### 5.1 Customer login (S1-FE-01 / S1-BE-03)
Customer app → enter `+919999900001` → **OTP `123456`** → pick language (en/gu/hi) → Home.
- API path: `POST /api/v1/auth/otp/request {phone}` → `{request_id, dev_otp}`; then
  `POST /api/v1/auth/otp/verify {request_id, phone, otp}` → `{access, refresh, user}`.
- Access JWT 15 min, refresh 30 days, **rotated on every refresh** (reusing an old refresh → 401).

### 5.2 Drop point (S1-FE-02 / S1-BE-05)
Home → choose drop point → map shows nearest points with walking distance.
`GET /api/v1/drop-points/nearby?lat=23.03&lng=72.58&limit=5` → sorted by distance,
unserviceable ones flagged.

### 5.3 Catalog (S1-FE-03/04 / S1-BE-06)
Browse categories, search "para", open Paracetamol 500mg → price ₹25.00, hub stock shown.
`GET /api/v1/products?hub_id=hub_navrangpura&q=para&limit=20`.

### 5.4 Cart payload + blockers (S1-FE-05 / S1-BE-07)
Add items → payload meter fills. Business problems are **not errors** — they return in
`blocking_reasons[]` (e.g. over drone payload, out of stock, drop point unserviceable,
prescription required). Add `prd_SKD0036` (Amoxicillin) → blocker `PRESCRIPTION_REQUIRED`.

### 5.5 Place order (S1-FE-06 / S1-BE-08)
Checkout → **demo payment** → order created. Stock reserved; `order_events` + 
`inventory_movements` rows written.
- Idempotency: resend `POST /api/v1/orders` with the **same** `Idempotency-Key` → same
  order back, not a duplicate. Missing key → `MISSING_IDEMPOTENCY_KEY`.

---

## 6. Sprint 2 — flight, tracking, dashboard

### 6.1 Dashboard login (S2-FE-01)
`localhost:5173` → `+919999900020` (dispatcher) → **read `dev_otp` shown under the box** →
verify → dashboard. Try `+919999900001` (customer) → "You do not have access".

### 6.2 Dispatch + flight (S2-BE-02/03, S2-SIM-01/02)
Place/accept an order so a drone is assigned and a flight starts; simulator moves it and
drains battery. Watch telemetry auto-advance order/drone status.
(Seed live load fast: `npm run demo:order-stream -- --rate 20` streams orders through the
real API; use `SIM_SPEED_MULTIPLIER=20` so flights finish in ~15 s.)

### 6.3 Customer live tracking (S2-FE-02, S2-BE-04)
Customer app → order → track: drone moves on the map, ETA counts down, status updates live
over WebSocket (channel `order:<id>`).

### 6.4 Handoff / collect (S2-FE-03, S2-BE-05, S2-FE-08)
On arrival, Collect screen shows **OTP + QR**. Locker drops: open the locker simulator
(`/demo/locker`) and release. Then rate the order.

### 6.5 Dashboard map / orders / KPIs (S2-FE-05/06/07, S2-BE-06)
Live map shows hubs, drop points, moving drones, routes. Orders table filters + detail
drawer. KPI cards update live. Staff/customer phone numbers are **masked to last 4 digits**.

### 6.6 Three-at-once (S2-QA-01)
`npm run demo:order-stream -- --rate 30` → drive 3 orders to **delivered** together; map
and KPIs stay live.

---

## 7. Sprint 3 — hub ops, insights, ML

Prep fresh demo data:
```bash
npm run seed -w services/api            # clean orders
npm run seed:hub-demo -w services/api   # Navrangpura: orders in every state + 10 drones (+1 low battery)
npm run demo:hold -w services/api -- on # optional: a city hold banner; `-- off` to clear
```

### 7.1 Hub order APIs (S3-BE-02) — via curl (app screens pending S3-FE-01/02/03)
Log in as **Navrangpura Staff** (`+919999900010`, read `dev_otp`), use the access token:
- `GET /api/v1/hub/orders?status=new` — only this hub's orders (other hubs → 403).
- `POST /api/v1/hub/orders/<id>/accept` → drone assigned; `.../reject` with a reason.
- `GET /api/v1/hub/orders/<id>/pick-list` → items + shelf tags.
- `POST /api/v1/hub/orders/<id>/packed {weight_g}` → within ±50 g of expected or rejected.
- `POST /api/v1/hub/orders/<id>/loaded {drone_id}`.
- Prescription order stays blocked until a `is_pharmacist=true` staff approves — **AI never approves**.

### 7.2 Hub WebSocket (S3-BE-03)
Subscribe to `hub:hub_navrangpura`. Place a new order (or `demo:order-stream`) → a
`hub_order` event (`event:"new"`) arrives < 1 s; accept/reject/cancel push live updates;
a returning drone pushes `drone_returned`.

### 7.3 Insights API (S3-BE-01) — dispatcher/admin token
- `GET /api/v1/insights/hotspots?hour=19` → H3 cells + DBSCAN clusters + top areas (omit `hour` for all-day).
- `GET /api/v1/insights/demand-forecast?scope=hub&hub_id=hub_navrangpura` → series,
  80 % band, accuracy metrics, weekday×hour heatmap. `scope=city` needs no hub_id.
- `GET /api/v1/insights/staffing` → suggested drones/operators per 4-hour block.
- Every response carries `data_source: "simulated"`. Ranges too long → `422 RANGE_TOO_LONG`;
  no job run yet → `404 NO_FORECAST_YET`.

### 7.4 Nightly ML job (S3-ML-05)
Run it so insights have data:
```bash
# as admin via API:
curl -X POST localhost:8000/api/v1/ml/runs -H "Authorization: Bearer <admin-access>" \
  -H "Content-Type: application/json" -d '{"jobs":["hotspots","demand"]}'   # → 202
# or directly:
.venv/Scripts/python ml/jobs/run_nightly.py --jobs hotspots,demand
```
Each job writes an `ml_runs` row (running → done/failed). Re-run → idempotent (old rows
for the same model/window replaced, not duplicated).

### 7.5 ML models (S3-ML-01…04) — expected numbers
```bash
.venv/Scripts/python ml/features/build_hourly.py     # data/features/hourly.parquet (~1 s)
.venv/Scripts/python ml/hotspots/build_hotspots.py   # hour-9 vs hour-19 clusters differ
.venv/Scripts/python ml/forecast/baseline.py         # ml/reports/peak_baseline.json
.venv/Scripts/python ml/forecast/lgbm_hourly.py      # MAE ~1.07 ≈ baseline, ~84% coverage, ~12 s
```

### 7.6 OSRM bike routing (S3-ML-07)
```bash
make osrm-build           # downloads + crops Ahmedabad graph (few min, ~400 MB)
docker compose up -d osrm
.venv/Scripts/python -m pytest services/ml -k osrm
```
25×25 time matrix < 1 s. **Stop the osrm container** → calls fall back to haversine×1.4 ÷ 20 km/h
(logged `osrm_fallback`), nothing breaks.

### 7.7 Components gallery (S3-UI-01)
- Dashboard: `localhost:5173/dev/gallery/dashboard-components-s3` — KpiTile, HeatGrid,
  ForecastChart, HourSlider, StaffingCard, etc., all on the dark "Night Watch" scale, with
  the "Simulated data" badge.
- Hub app: route `/dev/gallery/hub-components` — buttons, OrderCard (NEW pulse), WeightField
  (shake on out-of-tolerance), NumPad, StepList, CameraScanner (scan line), etc.
- Turn **Reduce Motion** on in the OS → pulses/shake/scan line go static.

---

## 8. Appendix

**Full OTP login by curl (customer):**
```bash
R=$(curl -s -X POST localhost:8000/api/v1/auth/otp/request \
  -H "Content-Type: application/json" -d '{"phone":"+919999900001"}')
echo "$R"                      # has request_id + dev_otp (123456 for test phones)
curl -s -X POST localhost:8000/api/v1/auth/otp/verify \
  -H "Content-Type: application/json" \
  -d "{\"request_id\":\"...\",\"phone\":\"+919999900001\",\"otp\":\"123456\"}"
# → access + refresh; send access as  Authorization: Bearer <access>
```

**Reset to a clean slate:** `npm run seed -w services/api` (truncates + reloads; re-run
`seed:hub-demo` / nightly job after).

**Troubleshooting:**
- Health `db` not ok → `make up` and `make migrate` first.
- Phone can't reach API → same Wi-Fi + `EXPO_PUBLIC_API_BASE_URL=http://<LAN-IP>:8000`.
- `ROLE_NOT_ALLOWED` on dashboard → use the dispatcher/admin phone, not the customer.
- Insights `404 NO_FORECAST_YET` → run the nightly job (7.4) first.
- Python must be **3.11** (3.12 is broken here); use the repo `.venv`.
</content>
