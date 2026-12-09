# data/

- `scripts/` — data preparation scripts (OSM pulls, H3 grid, synthetic orders — Sprint 1+).
- `seed/` — small seed files committed to git (hubs, drop points, products).
- `raw/` — large downloaded sources. **Gitignored.**
- `processed/` — generated intermediate data. **Gitignored.**

Keep big files out of git; only small seeds under `seed/` are committed.
