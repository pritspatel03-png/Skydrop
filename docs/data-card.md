# SkyDrop data card (synthetic Ahmedabad dataset)

> **All order data is simulated.** No real customer, patient, order or payment
> data exists anywhere in SkyDrop. This dataset is for building and demoing an
> AI delivery platform for a student project — not a real operation.

Reviewed by: _pending — needs one teammate sign-off (S2-DA-01 AC2)._

## What's in it

| File | Rows | What it is |
| --- | --- | --- |
| `data/processed/orders.parquet` / `.csv` | ~19.3k | 6 months of simulated orders (Jun–Nov 2026), each with time, drop point, hub, H3 cell, location, priority, basket weight, `data_source="simulated"` |
| `data/processed/order_items.parquet` / `.csv` | — | Line items per order (SKU, qty, unit price paise, weight) |
| `data/processed/h3_cells.parquet` | — | H3 resolution-8 grid over Ahmedabad with a population weight |
| `data/seed/{hubs,drop_points,drones,products,categories}.csv` | small | Seed entities loaded by the API seed |
| `data/raw/amc_boundary.geojson` | 1 | Ahmedabad municipal boundary |
| `data/raw/weather_ahmedabad.json` | — | Historical daily weather used to modulate demand |

## Sources

- **OpenStreetMap** (via osmnx / Overpass) — city boundary and the road/POI
  context used to place drop points. _Limitation:_ the full POI pull (S1-DA-01)
  hit repeated public-Overpass outages and is **partial / deferred**; drop points
  were placed from the boundary + manual anchors, not a complete POI set.
- **WorldPop** (population raster, Ahmedabad) — per-H3-cell population weight that
  drives where demand concentrates (S1-DA-02).
- **Open-Meteo** (free historical weather API) — daily temperature/rain over the
  6-month window, used to nudge daily order volume (S1-DA-05).
- Product catalogue, prices and dimensions are **hand-authored** synthetic data
  for pharmacy + daily-essentials categories (S1-DA-03).

## Method (how orders were generated)

1. Population-weighted demand per H3 cell (WorldPop) → a base rate per cell.
2. A daily volume curve shaped by weekday and weather (Open-Meteo).
3. An intraday curve with morning/evening peaks (IST).
4. Each order samples a drop point in a populated cell near a hub, then a basket
   from the catalogue using each product's `base_daily_demand` and `seasonality`,
   capped so most baskets fit the 2500 g drone payload.
5. Every row is tagged `data_source="simulated"`.

Regenerate with `data/scripts/05_generate_orders.py` (config in
`data/scripts/generator.yaml`); see `ml/notebooks/01_eda.ipynb` for the checks.

## Assumptions

- A single synthetic year (2026) and one city (Ahmedabad).
- Demand correlates with population and weather but ignores holidays, promotions
  and real competitor behaviour.
- Prices/weights are plausible but not sourced from real pharmacy pricing.
- Drone payload limit 2500 g; baskets are biased to stay under it.

## Limitations / honesty notes

- **Not real.** Nothing here reflects real demand, people or medicine sales.
- POI coverage is incomplete (Overpass outage); drop-point realism is limited.
- No-fly zones in seed data are approximate — **verify on Digital Sky** before
  any real flight claim.
- Weather effect is a simple multiplier, not a trained relationship.
- Safe to share publicly precisely because it is fully synthetic.

## S3-DA-01 synthetic upgrade (riders, legs, payment, addresses, batches)
All assumptions are team estimates, tuned so the Plan-B models have signal; data_source='simulated' on every row.
- Riders: 4-8 per hub, 40% ev_scooter, shifts [[7, 15], [15, 23]].
- Leg times: pack 2.0-8.0 min (+1.0/item), wait up to 10.0 min, travel = OSRM time x rush/rain/noise, handover 0.5-3.0 min; legs sum to the total.
- Rush hours [8, 9, 18, 19, 20] x1.25; heavy rain x1.25 travel time.
- Payment: 70% prepaid / rest cash; base failure 3%, x2.2 cash, x1.8 new user, x1.6 late night, x2.0 address mismatch (observed: cash 9% vs prepaid 4%).
- Addresses: 12% pins moved 150-500 m (observed 12%).
- Personas: {'student': 0.25, 'family': 0.35, 'elderly': 0.2, 'office': 0.2}, chronic share 15%.
- Inventory batches: expiry 6-24 months, 5% under 60 days; qty per product = 80 + base_daily_demand (matches the API seed).
- Lab samples: 3% of orders, deadline 2-4 h. Ratings: on-time 4.6, ~15 min late 3.2.
- Hidden truth in data/truth/s3_da_01_truth.json (evaluation only; models must not read it).

## Sprint 5 additions (S5-DATA-00)

- **Prescriptions (OCR):** `data/generators/prescriptions.py --n 600 --seed 42`. Seeded PIL-rendered images (printed + handwriting-style), section-6 line grammar (Tab./Cap./Syp./Inj. + brand/salt + strength + dose pattern + duration, 10% misspellings), 70/30 train/test split (`data/prescriptions/split.json`), 10% hard set, 3% Schedule X lines (blocked path). Ground truth per image in the section-6 schema. Fake doctor/patient names only; every image watermarked SYNTHETIC. Real photos (with consent) only in git-ignored `data/real/prescriptions/`.
- **Medicine master & Jan Aushadhi:** reused from S3-DA-02 (`data/seed/medicine_master.csv`, `jan_aushadhi.csv`). Team-curated sample of the PMBJP (janaushadhi.gov.in) product list shape and CDSCO schedule classes (OTC/H/H1/X); download the official PMBJP CSV and CDSCO Schedule lists into `data/raw/` for production and record their URL + date here.
- **Delivery-time legs:** `data/generators/eta_legs.py` joins the S3 order world legs (`data/processed/order_leg_times.parquet`) with hub + hour -> `data/truth/eta_legs.parquet` (truth; models never read it) and `data/truth/eta_baseline.parquet` (mean total per hub x hour, the baseline to beat).
- **Weather:** `data/generators/weather_cache.py` caches the Open-Meteo ERA5 archive (free, no key, https://archive-api.open-meteo.com) for the order-world window -> `data/raw/weather/`. Synthetic storm days force gusts over 16 m/s for demos. Dev override: `scripts/demo/weather.ts`.
- **Payments:** Stripe test-mode webhook fixtures in `services/api/test/fixtures/stripe/` (success, duplicate, decline, bad signature). No live keys.
- **Demo scenarios:** `npm run demo:scenario -- <prescription-to-cart|monsoon-hold|eta-honesty|override>` (definitions in `scripts/demo/scenario.ts`; later tickets attach executable steps).
- **Fixed demo dataset (S6-DA-01):** `make demo-build-dump` builds `skydrop_demo` from the seeded world (the fixed CSVs, effectively seed 42), precomputes the hotspots + demand insight rows (`ml/jobs/run_nightly.py`), adds 3 demo customers (Meena/Arjun/Riya), 2 visible stock-out risks at hub_navrangpura, and Meena's approved prescription history, stamps `meta.data_version` (`2027.02.1`), and writes a compressed `data/demo/skydrop_demo.dump` (git-ignored). `make demo-reset` restores that dump (< 60 s, not a re-seed), clears Redis and resets the simulator; `make demo-verify` resets twice and asserts timing + identical insight hash. ETA and SHAP-reason precomputes arrive with their own Sprint 6 tickets (01 carries hotspots + demand only). All rows stay `simulated`.
- **Drone energy (S7-BE-01, assumed):** 220 W cruise and climb, 300 W hover, 10% more power per kg of payload, 3 m/s climb to 55 m, 30 s lowering, worst-case head and tail wind, charging 80% in 45 min. A drone is assigned only if it keeps 20% after the round trip, and also clears the simulator's 25% pre-flight and 30% return limits. Not measured on real aircraft.

## Sprint 7 assumptions (all simulated)

- **Kite season:** 10–17 January, drones blocked 07:00–19:30. These are settings, not a legal rule or measured kite data.
- **No-fly zones:** airport rings, cantonment and government areas are approximate shapes. Verify on Digital Sky.
- **Risk labels:** generated from `data/truth/risk_rules.yaml` with noise. Demo payment stands in for cash on delivery.
- **Batches:** 1–4 per hub item, summing to stock, expiring 10–400 days out, with one already expired.
- **Speech:** the only speech test so far uses a synthetic voice, not people.

## Sprint 8 assumptions (all simulated, all TEAM ASSUMPTION)

| Assumption | Value |
| --- | --- |
| Drone cost per km / per flight | Rs 3.5 / Rs 15 |
| Drone operator cost, drones per operator | Rs 250 per hour, 5 |
| Bike cost per delivery / per km | Rs 40 / Rs 2.5 |
| CO2 per km, bike / drone | 35 g / 3 g |
| Traffic factor by IST hour | 8: 1.4, 9: 1.5, 18-19: 1.6, 20: 1.4, else 1.0 |
| Bike without OpenRouteService | straight line x 1.4 at 20 km/h, plus 3 min handover |
| Drone trip time | route at 12 m/s + 2 min take-off/landing + 0.5 min lowering + battery wait |
| Cold box time constants | bag 30 min, insulated 150 min, insulated + 2 packs 420 min |
| Cold chain limits | drone paused above 38 C; 34 C used when there is no weather reading |
| Prescription shown as valid for | 180 days after approval |
| Refill history | 20% of synthetic customers regular (28-32 days), 10% irregular |

## Sprint 9: SOS and rentals (all invented)

- Made by `services/api/prisma/s9data.ts` with a fixed seed; the same seed gives the same data.
- 6 rental items, 60 units in 3 hubs, about six months of bookings, 200 SOS requests, 4 invented hospitals.
- Late (12%), damage (4%), loss (1%), cancel (5%) and extension (10%) rates are **assumptions**, not industry numbers.
- A rider trip is assumed to cost Rs 25 in the profit column.
- People, phone numbers and hospital names are not real. No SOS data is used to train any model.
