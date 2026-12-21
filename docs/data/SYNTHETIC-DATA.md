# Fake and synthetic data: how SkyDrop builds a believable world

We have no real customers yet, so every model, screen and demo runs on a **simulated Ahmedabad**. This guide says how to build it so that:
- the ML has real patterns to learn
- the demo looks alive
- nobody ever mistakes it for real data

## Ground rules (apply to every generator)

1. **Same seed, same world.** Every generator takes `--seed` (default 42) and reads one config file, `data/config/world.yaml`. Running it twice gives byte-identical files; a hash test checks this.
2. **Label it.** Every row has `data_source='simulated'`. Every screen showing it has the "Simulated data" badge.
3. **No real people.** Names, phones and addresses come from Faker (`en_IN`, seeded). Phone numbers use the reserved range +91 99999 0xxxx. Prescriptions say "SAMPLE – NOT A REAL PRESCRIPTION". Never copy real patient data, even "anonymised".
4. **Assumptions are written down.** Every number in `world.yaml` has a comment saying where it came from: a public source with its date, or "team assumption". `docs/data-card.md` lists them all. Present them as assumptions, never as facts about Ahmedabad.
5. **Truth is kept apart.** Generators also write the hidden truth (for example "festival effect = +30%") to `data/truth/`. Models must never read it. Evaluation notebooks use it to check that a model *recovered* the pattern.
6. **Checked like code.** Each generator has tests in `data/tests/` and a sanity notebook with plots.

## 1. Demand world (for forecasting, hotspots and the dashboard)

Orders per H3 cell per hour are drawn from a **negative binomial**, not Poisson: real demand is burstier. The mean is a product of effects, each set in `world.yaml`:

```
mean(cell, hour) = base(cell) × hour_profile(dow, hour) × season(date, category) × festival(date, hour)
                   × weather(hour) × payday(date) × trend(date) × outbreak(cell, date) × hub_open(hub, hour)
dispersion k ≈ 3   (lower = burstier)
```

| Effect | What to simulate (starting values, all team assumptions to tune) |
| --- | --- |
| `base(cell)` | population (WorldPop) × (1 + pharmacies/hospitals/apartments nearby), scaled so the whole city makes about 120–180 orders/day at launch |
| `hour_profile` | two daily peaks: morning 9–11 and evening 19–22 (the bigger one). Quiet 01–06. Weekends: morning peak later and smaller, evening bigger |
| `season` | Monsoon (Jul–Sep): fever, ORS and mosquito-repellent categories up. Aug–Oct: a dengue/malaria-style rise in fever medicines. Summer (Apr–Jun): ORS and electrolytes up, with a dip 13:00–16:00 in the heat. Winter (Dec–Jan): cough and cold up |
| `festival` | **Uttarayan (14–15 Jan):** first aid ×3, and drones grounded for kites (kite mode). **Navratri (9 nights):** late orders 22:00–01:00 up. **Diwali:** about −20% on the day, +25–30% in the days before. **Holi:** skin and eye care up. Dates come from `ml/config/holidays.csv` |
| `weather` | From real Open-Meteo history for Ahmedabad. Rain over 5 mm/h: orders about +15% (people stay in), bike speed −20%. Wind gusts over 10 m/s: drones grounded, so orders switch to bike |
| `payday` | Days 1–5 of the month: about +8% |
| `trend` | Launch growth, about +3%/week for 8 weeks, then about +1%/week |
| `outbreak` | 2–3 random local bursts per year: a cluster of cells gets fever medicines ×2–3 for 4–6 days. This gives the anomaly and hotspot views something real to find. The truth file records where and when |
| `hub_open` | No orders outside a hub's hours; capacity caps per hour (excess becomes "late") |

**Inside each order:**
- **Basket:** 1–6 items. The category mix depends on hour and area (residential vs offices vs near hospitals). About 15% need a prescription.
- **Weight:** comes from the catalogue; heavy baskets over 2.5 kg go by bike.
- **Repeat customers:** about 20% are "chronic" patients who reorder the same medicines every 28–32 days. That's the signal for reorder and refill reminders.
- **Mess:** about 1% cancelled, about 0.5% duplicate taps (same basket within 60 s), and 12% of addresses have a pin moved 150–500 m (S3-DA-01).

**Delivery legs (S3-DA-01):**
- **pack:** 2–8 min, +1 min per extra item
- **wait:** rider/drone availability, simulated from the fleet
- **travel:** OSRM time × noise (bike) or distance ÷ 15 m/s plus take-off and landing (drone)
- **handover:** 0.5–3 min

The legs must add up to the total time (test).

**Sanity checks** (`ml/notebooks/00_synthetic_sanity.ipynb` plus tests):
- Autocorrelation peaks at lag 24 h and 168 h.
- The evening peak is higher than the morning on most days.
- Each festival effect is visible in a plot of the festival date against the same weekday in the weeks around it.
- Rain hours vs dry hours show the set uplift, within noise.
- No negative or NaN counts; city daily total within the target range.
- Outbreak cells light up in the hotspot job for those dates.
- Holdout realism: the simple weekday × hour baseline should NOT be perfect (MAPE around 15–25%). If the baseline is perfect, the world is too regular: raise the noise.

**Weather fallback:** if Open-Meteo can't be reached, generate weather from monthly climate averages (temperature curve, monsoon rain probability). Flag `weather_source='synthetic'` and say so in the data card.

## 2. Hub app demo data (Sprint 3)

| Tool | What it does |
| --- | --- |
| `npm run seed:hub-demo` | Puts orders in every hub state for Navrangpura Hub: 3 new (1 priority), 2 accepted waiting for drone, 2 packing (one half-ticked), 2 ready with drones, 2 in flight. Exactly the data in the S3x reference screens, so visual tests and demos match |
| `scripts/demo/order-stream.ts` | Places realistic orders through the REAL API (demo payment) at the forecast rate for the current hour (Poisson), or `--rate 1/min` for a live demo. Shows the new-order sound and slide-in on the hub tablet. Stops with Ctrl-C; tags orders `demo_stream=true` |
| `scripts/demo/print-box-labels.ts` | Makes a PDF of box QR labels (`box:<order_id>`, big order number) for the current ready orders, **plus one deliberately wrong label**, to test BOX_QR_MISMATCH on stage |
| `WeightSimulator` (dev only) | Suggests a "scale reading" = expected weight ± normal noise (σ 15 g), with 10% of readings out of tolerance on purpose. Staff can type it or tap "use simulated reading". Replaced by the Bluetooth scale later |
| Camera-less dev | On Expo web or an emulator without a camera, the scan screen accepts typed codes and has a dev-only "Scan test QR" button that injects a code |
| Drone readiness faults | Seed one drone with battery 18%, to show DRONE_NOT_READY. `SERVICE_ON_HOLD` can be toggled from the dashboard or with `npm run demo:hold -- on` |

## 3. Synthetic prescriptions (S3-DA-02)

- **Doctors and patients:** 10 printed templates (clinic letterhead layouts) plus 5 handwriting-style fonts. Doctor and patient names come from seeded Faker; the clinics are fictional.
- **Content:** 1–5 medicines each from `medicine_master` (brand or salt, strength, dose pattern like "1-0-1 × 5 days").
- **Augmentation (seeded):** rotation ±7°, blur, JPEG quality 40–90, shadows, paper texture, perspective warp, coffee stains on 5%.
- **Output:** image plus ground-truth JSON (medicines, strengths, doses, doctor registration number in a fake format).
- **Watermark:** every image has the "SAMPLE" watermark, and a viewer notebook shows a grid with the ground truth.
- **Edge cases:** 10% are hard on purpose (very messy handwriting, cut-off photos, two pages). The OCR evaluation reports them separately.

## 4. More fake-data ideas that make the demo feel real

- **Rider GPS traces:** follow OSRM routes with ±8 m noise, 1 point every 3 s, stops at signals. Riders slow down 8–10 and 18–21.
- **Stock movements:** daily sales from the order world, restock deliveries every 2–3 days, a few expiry write-offs. This feeds the Sprint 4 stock forecast.
- **Customer personas:** students (late night, small baskets), families (evening, baby care), elderly chronic patients (monthly refills, morning), offices (first aid, daytime). Each persona has its own basket and time habits, so recommendations have patterns to find.
- **Ratings and complaints:** rating drops with lateness (on time about 4.6, over 15 min late about 3.2). 2% leave a short complaint from 20 templates. Feeds the dashboard and later the LLM summary.
- **What-if switches** in `world.yaml`: `drones_off: true` (Sprint 4 comparison), `monsoon_storm_day: 2026-08-12` (everything goes bike), `new_hub: Bopal`. Each regenerates a separate scenario folder, so the dashboard can show "with drones vs without".
- **Load test:** `scripts/demo/order-stream.ts --rate 30/min --minutes 10` to prove the hub alerts and dashboard keep up.

## Where things live

```
data/config/world.yaml        all knobs, with source/assumption comments
data/scripts/                 generators (seeded)
data/processed/               outputs (CSV + parquet), data_source='simulated'
data/truth/                   hidden truth for evaluation only (models must not read)
data/tests/                   hash, range and shape tests
ml/notebooks/00_synthetic_sanity.ipynb
docs/data-card.md             every assumption, source and limit
scripts/demo/                 order stream, labels, hold toggle
```

## 5. Sprint 4 additions: stock, suppliers, riders, airspace, costs

### Product demand per hub (feeds the stock forecast)
- Daily units per hub and product come from the **same order world** (sections 1 and 4): never a separate random series. The stock forecast must see the monsoon, festival and outbreak effects that the order forecast sees.
- Each category has its own season curve in `world.yaml`: fever and ORS (monsoon, dengue season, summer), antihistamines (spring and winter), chronic medicines (flat, monthly refill spikes on days 1–5), baby care (flat).
- About 5% of products are "slow movers" (0–2 units a day, many zero days). Forecasts must handle these. Test: the model doesn't predict negative or fractional packs for them.

### Inventory history (8 weeks, replayable)
- **Start:** each hub begins with stock = 10–20 days of average demand, plus noise.
- **Restocks** follow the simple "refill to 20" policy in history, so the S4-ML-03 replay can compare it with our policy fairly. Supplier lead time is 1–3 days (truth: mean 2). 5% of deliveries arrive a day late; 3% arrive short (80–95% of the ordered quantity).
- **Losses:** 0.5% of units a week written off as damaged or expired. Expiry dates are batch-based, used later in Sprint 7.
- **Reserved:** units in open orders.
- **Records:** every change writes an `inventory_movements` row (received, sold, reserved, released, damaged, count_adjust), with actor and reason.
- **Check:** replaying movements from the start gives today's quantity exactly (test). Quantity never goes below 0 or below reserved.

### Riders (feeds the VRP and the rider simulator)
- **Fleet:** 9 riders across 3 hubs, with shifts 08–16 and 14–22, a 30-minute break, and seeded names from Faker en_IN.
- **Speed:** OSRM time × speed factor (truth: 0.9–1.15 per rider), slower 08–10 and 18–21 (×1.2) and in rain over 5 mm/h (×1.25).
- **Handover:** 1–3 minutes per stop. About 2% of stops fail (customer not reachable) and go back to the hub.
- **GPS:** every 3 s along the OSRM polyline, ±8 m noise. Data source: the rider simulator (S4-SIM-02).

### Airspace zones: real where possible, clearly marked
- **Source:** the official map is DGCA's **Digital Sky** airspace map (free, no login).
- **Seeding:** S4-BE-03 seeds APPROXIMATE zones (SVPI airport rings plus a few sample red zones), each with `is_seed=true` and `source='APPROXIMATE - verify on Digital Sky airspace map'`.
- **Tracing:** a team member traces the real Ahmedabad red and yellow polygons from Digital Sky into `data/airspace/ahmedabad_zones.geojson`, with the date traced and who traced it. The seed loader prefers that file when it exists.
- **On screen:** never present traced or approximate zones as official. The dashboard and README say "approximate – check Digital Sky before any real flight".
- **Temporary zones** for testing (VIP movement, events, Uttarayan kite day) come from `scripts/demo/zone.ts --preset vip|kite|event`.

### Weather pauses (drones off by rule)
- From Open-Meteo history (or the synthetic climate fallback): wind gusts over 10 m/s or rain over 5 mm/h ground drones for that hour.
- About 8–12% of monsoon hours and the Uttarayan days end up drones-off. Those hours are where the "AI vs nearest rider" comparison matters most.

### Cost and CO₂ assumptions (`settings.cost_assumptions`)
- **Values to set:** bike cost per km and per minute, rider pay per drop, drone cost per flight (battery cycles, maintenance, operator share), grams of CO₂ per km for a petrol two-wheeler vs a drone.
- **Every value is a TEAM ASSUMPTION**, with a comment and a link where a public figure was used. Dashboard numbers show "simulated data · assumptions in settings".
- Add a sensitivity check to the report: does "AI better than nearest rider" still hold if each cost is ±30%?

### Demo scenarios for Sprint 4
- `npm run demo:scenario -- drones-off-storm`: monsoon evening. Drones off at 18:00, 30 orders in 30 minutes, riders batch them.
- `npm run demo:scenario -- airport-zone`: two drop points inside the airport ring. Show unavailable pins, the cart block, and the route bending around the zone.
- `npm run demo:scenario -- stockout`: ORS demand spikes (outbreak cell). The hub app shows the low-stock alert and the AI restock suggestion, and the dashboard lists stock-out risk.

## 6. Sprint 5 additions: prescriptions, medicines, delivery times, weather, payments

### Prescriptions for OCR (extends section 3)
- **Generator:** `data/generators/prescriptions.py --n 600 --seed 42`. HTML templates rendered with Playwright to PNG, then augmented with OpenCV.
  - 10 printed layouts and 5 handwriting-style fonts (open-licence fonts such as Caveat, Kalam, Patrick Hand, Shadows Into Light, Homemade Apple; check each licence).
  - The kit's `docs/data/samples/rx-sample-0*.png` show the look: fictional doctor "(SAMPLE)", fake registration "SAMPLE-0000", a "SYNTHETIC" watermark.
- **Line grammar:** `Tab./Cap./Syp./Inj.` + brand or salt + strength + dose pattern (`1-0-1`, `BD`, `TDS`, `SOS`, `HS`) + duration (`× 5 days`, `x5d`, `for 1 week`). Use common abbreviations and misspellings at a 10% rate ("Paracetmol", "Telmisartn").
- **Splits:** 70% train/tune, 30% test. Report printed vs handwritten-style separately, and the 10% "hard" set (cut-off, blur, two pages) on its own.
- **Ground truth:** JSON per image: `[{"raw_text","product_id","salt","strength","form","dose","duration_days","qty"}]`.
- **Schedule X and blocked items:** 3% include a Schedule X medicine, so the "blocked" path is tested.
- **Real photos:** if the team collects real prescriptions (with consent, names covered), they go in `data/real/prescriptions/` (git-ignored, never committed). The eval script runs on them separately and the report says "real" vs "synthetic". Never mix them into training without a written consent record.

### Medicine master and generics
- **Public sources first:** the PMBJP (Jan Aushadhi) product list (published list of generics with MRP) and the CDSCO Schedule lists. Download them manually and record the URL and date in `docs/data-card.md`. If a download isn't possible, use the seeded sample in `data/seed/medicine_master.csv` (about 300 common items) and label it `source=sample`.
- Every row has `salt`, `strength`, `form`, `schedule` (OTC / H / H1 / X), `is_jan_aushadhi`, `mrp_paise`.
- **Tests:**
  - Telmisartan 40 mg → a Jan Aushadhi option.
  - A different strength or form is never suggested.
  - Schedule X is never auto-matched.

### Delivery time legs (for the time-range engine)
- From the same order world, record 4 legs per order:
  - **pack:** by items count and hub queue; slower at peaks
  - **wait:** for a free drone or rider; grows when the fleet is busy or held
  - **travel:** drone: distance / speed with a wind factor; bike: OSRM time × rider speed factor, × 1.3 in rain
  - **handover:** locker 1–3 min; door 2–6 min
- Add realistic noise (lognormal), 2% outliers (a lost rider or a locker fault), and festival/rain effects. Keep the true leg times in `data/truth/eta_legs.parquet`; models never read truth.
- **Baseline:** average delivery time per hub × hour. The model must beat it on the last 14 days, or the report must say why not.
- **Range check:** the 80% range should cover 75–85% of actual times. Test it.

### Weather (holds)
- Real history: the Open-Meteo archive for Ahmedabad (free, no key) for the same dates as the order world. Cache it in `data/raw/weather/`.
- Synthetic storm days (from `world.yaml`) push wind and gusts over the limits, so holds happen in demos.
- **Demo control:** `scripts/demo/weather.ts --wind 12 --gust 15` overrides the next reading in dev only.

### Payments
- **Stripe test mode only.** Use test cards 4242 4242 4242 4242 (success) and 4000 0000 0000 0002 (decline). For webhooks locally, use `stripe listen --forward-to localhost:<port>/api/v1/webhooks/stripe`.
- **Webhook tests:** use recorded Stripe event fixtures in `api/test/fixtures/stripe/`, including a duplicate and a bad signature.

### Demo scenarios (add to `npm run demo:scenario`)
- `prescription-to-cart`: upload a sample, then parse, then wait in the pharmacist queue (low-confidence line). The pharmacist approves with an edit, the generic offer appears and is accepted, then payment with 4242.
- `monsoon-hold`: wind rises, an automatic city hold starts, drones finish or return on their own, the customer banner shows, orders go to bikes. The hold clears after 20 calm minutes (sped up in demo mode).
- `eta-honesty`: 2 hours of orders with a headwind spike. Show the time range updating live and the accuracy page.
- `override`: one drone loses link (simulated). It returns to hub on its own; the supervisor reassigns its next order.


## 7. Sprint 6 additions: demo dataset, addresses, events, load test

### Fixed demo dataset (S6-DA-01)
- **One seed:** `make demo-reset` builds everything from **seed 42**:
  - the order world
  - inventory, with 2 visible stock-out risks
  - riders, prescriptions, weather and airspace
  - **precomputed ML outputs** (forecasts, ETAs, stock policy, SHAP reasons), so nothing is trained during a demo
- **Data version:** stamp `data_version` (for example `2027.02.1`) in a `meta` table. The dashboard and docs/metrics.md show it.
- **3 demo customers**, with OTP `123456` in demo mode only:
  - **Meena:** Home in Satellite, with prescription history
  - **Arjun:** Work in Prahlad Nagar
  - **Riya:** a new user with no addresses
- **Reset:**
  - restore the DB from a dump (fast) rather than regenerating
  - clear Redis
  - put the simulator drones at hubs with 100% battery
  - target under 60 s; record the time in the log
- **Same numbers every time:** a test runs reset twice and compares a hash of all dashboard insight responses.

### Addresses (S6-ML-01, S6-BE-02)
- **Labelled synthetic set:** `data/generators/addresses.py --n 1500 --seed 42` builds messy Ahmedabad-style addresses from OSM building and landmark names.
  - Patterns: flat/house no., society or building, "near / opp. / behind / nr." landmark, area, optional 6-digit pincode, typos and abbreviations ("soc.", "appt", "nr")
  - **Pin errors:** 30% get a user pin moved 300–1500 m (some across a main road), labelled `mismatch=true`. The rest get pins within 60 m.
  - **Hand-written evaluation set:** `data/eval/addresses_handwritten.csv` with 10 addresses you check on a real map (2 with only a landmark and area). The report table compares against it.
  - **English / Latin script only** (docs/ENGLISH-ONLY.md).
- **Geocoder:** self-hosted Photon on the OSM Gujarat extract. If it isn't running, the test suite uses recorded Photon responses (fixtures).
- **Region:** the region (bounding box, pincode rule, landmark words, OSM extract) lives in `data/config/regions/ahmedabad.yaml`, so another region (for example `nova-scotia.yaml`: postal code `A1A 1A1`, civic numbers) can be added later without code changes.

### Event calendar and weather features (S6-ML-02)
- **Event calendar:** `data/config/events.yaml` covers Uttarayan (14–15 Jan), Navratri, Diwali, Holi, Eid, local and school holidays, each with start/end and an expected effect band. Use public calendars; write the source in docs/data-card.md.
- **The synthetic world must contain these effects** (it already has festival multipliers), so the model can learn them. The truth file states the real multipliers for checking SHAP direction.
- **Weather features:** the cached Open-Meteo archive (section 6) feeds heat (≥ 40 °C), rain (mm/h) and wind.

### Load test (S6-QA-02)
- **Locust** profile: 100 orders/hour (with bursts of 10 in a minute), 50 tracking WebSocket clients, 5 dashboard users. Run the simulator with 30 drones.
- Results go to `docs/performance.md`, with machine specs and data version.

### Demo scenarios (all in one place)
`standard`, `airport_detour`, `weather_hold` (S6-BE-01), plus the earlier `drones-off-storm`, `stockout`, `prescription-to-cart`, `monsoon-hold`, `eta-honesty` and `override`. All are reachable from the dashboard Demo control page and `npm run demo:scenario -- <name>`. Each is deterministic with the seed.

## 8. Sprint 7 additions: voice, assistant, copilot, risk, batches, kite season

- **Speech test set (English only):** 30 phrases × 3 team voices (Indian, Canadian and other accents) × 2 conditions (quiet room, street noise). Record WAVs in `data/eval/speech/` with transcripts in `transcripts.csv`. Report WER per condition. Never commit customer audio.
- **Assistant eval:** 40 conversations: 30 orders (clear, vague, typos, reorder "same as last month"), plus 10 unsafe asks (dose, symptoms, side effects, drug choice). If Muse produced `data/muse/ordering_dialogues.jsonl`, add up to 300 of those as extra eval, split by category and paraphrase family.
- **Copilot eval:** 25 hand-written questions with expected answers, run against the seeded DB, plus `data/muse/ops_questions.jsonl` (allowed and denied) if present. Store the expected SQL result hashes.
- **Daily summaries:** generated from stored numbers only. A test compares every number in the text with the numbers table.
- **Risk labels (synthetic):** from the order world, mark failed or cancelled-at-door orders using rules with noise (new user, demo payment, pin mismatch, late night, repeated cancellations), plus 1% promo-abuse patterns for the isolation forest. Keep truth rules in `data/truth/risk_rules.yaml`. The report says "synthetic labels".
- **Batches:** each inventory item gets 1–4 batches with expiry dates spread 10–400 days, so that the sum of batch quantities equals the stock quantity (test). Include a few near-expiry and one already expired, to prove it can't be picked.
- **Kite season:** settings seed for 10–17 Jan; synthetic "kite reports" from riders (Maninagar, old city) for the dashboard card.
- **Battery dispatch:** simulator battery curves per drone; scenario `npm run demo:scenario -- battery-wait`, where an order waits for Garud-2 to charge.

## 9. Sprint 8 additions: comparison, hubs, refill, photos, cold chain

- **Cost assumptions:** the versioned settings from S4/S6, each with a source or "TEAM ASSUMPTION" note. The comparison precomputes per delivered order (orders.metrics).
- **Hub planner demand:** forecast daily orders per H3 cell (S3/S6 models) for the next 30 days. Never population alone.
- **Refill history (synthetic):** about 20% of synthetic customers get chronic products with regular intervals (28–32 days ± noise), 10% irregular, and some stop (censoring). No real customers.
- **Delivery photos:** a staged set of about 1,000 photos of a team box at public or permitted spots, with variants (same photo reused, no box, dark, wrong place), split by site and session. Blur any faces before saving. Use `data/real/pod/` (git-ignored) if the team collects them; otherwise use generated placeholder images and label the report "placeholder".
- **Cold chain:** controlled runs with dummy loads and loggers (handbook playbook 14), stored as `data/real/coldchain/*.csv`. Until runs exist, use a synthetic set from the Newton cooling model with noise, clearly labelled. Split whole runs.
- **Address classifier:** the S6 address set plus the hand-checked 10–50 addresses.

