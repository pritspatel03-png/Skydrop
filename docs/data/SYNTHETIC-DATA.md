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
