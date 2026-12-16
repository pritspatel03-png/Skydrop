# data/

- `scripts/` — data preparation scripts (OSM pulls, H3 grid, synthetic orders — Sprint 1+).
- `seed/` — small seed files committed to git (hubs, drop points, products).
- `raw/` — large downloaded sources. **Gitignored.**
- `processed/` — generated intermediate data. **Gitignored.**

Keep big files out of git; only small seeds under `seed/` are committed.

## H3 grid (S1-DA-02)
- H3 resolution 8, 10320 cells over the AMC boundary.
- Population: WorldPop 2020 1 km aggregated (CC BY 4.0), zonal sum per cell. Total ~ 8,718,946 (compare to published Ahmedabad urban population).

## Synthetic orders (S1-DA-05)
- Window 2026-06-01..2026-12-14, seed 42 (reproducible).
- 20,805 orders (~106/day). data_source='simulated' on every row.
- Assumptions: cell rate = pop + pharmacies + hospitals (weighted); two daily peaks (08-10, 19-22); weekend +30% groceries; monsoon +25% medicines; Diwali week +50% groceries; heavy rain (>=7.6 mm/h) drops ~15% of that hour's orders; orders over 2.5 kg are dropped; prescription items excluded from synthetic history.

## Medicine master & Jan Aushadhi (S3-DA-02)
- `data/seed/medicine_master.csv`: brand->salt->strength->form->schedule (otc/H/H1/X), is_jan_aushadhi, ja_drug_code, mrp. Team-curated from public brand/salt references for a student project; not a regulatory source.
- **Schedule X / narcotic / psychotropic** rows are kept ONLY to block them: product_id is empty and they are never sellable.
- `data/seed/jan_aushadhi.csv`: representative sample of the PMBI product list (janaushadhi.gov.in), download_date 2026-12-12. The real list is public; this sample mirrors its shape (generic, drug code, MRP). Replace with the official CSV for production, keeping its licence/attribution.
- Synthetic prescriptions use **fake doctor and patient names only** (seeded); no real patient data is used anywhere.
