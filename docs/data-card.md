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
