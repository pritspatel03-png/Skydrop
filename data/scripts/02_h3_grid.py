"""S1-DA-02: H3 res-8 hexagon grid of Ahmedabad with population per cell.

Reads data/raw/amc_boundary.geojson (S1-DA-01) and a WorldPop India population
raster, computes a zonal population sum per H3 cell, plus POI counts and
distance to SVPI airport. Writes data/processed/h3_cells.parquet and a heatmap
to docs/population_heatmap.png.

WorldPop source: Global per-country population counts, 1 km aggregated, 2020
(https://www.worldpop.org/). 1 km is used instead of 100 m to keep the download
practical behind this machine's proxy; the published-total check (AC2) still
applies. Data (c) WorldPop, University of Southampton, CC BY 4.0.

Run (after 01_osm_pois.py):  .venv/Scripts/python data/scripts/02_h3_grid.py
"""
from __future__ import annotations

import math
from pathlib import Path

import geopandas as gpd
import h3
import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt  # noqa: E402
import pandas as pd  # noqa: E402
import rasterio  # noqa: E402
import requests  # noqa: E402
from rasterio.mask import mask as rio_mask  # noqa: E402
from rasterstats import zonal_stats  # noqa: E402
from shapely.geometry import Polygon, mapping  # noqa: E402

ROOT = Path(__file__).resolve().parents[2]
RAW = ROOT / "data" / "raw"
PROCESSED = ROOT / "data" / "processed"
DOCS = ROOT / "docs"
RES = 8
AIRPORT = (23.0772, 72.6347)  # SVPI (lat, lng)

WORLDPOP_URLS = [
    "https://data.worldpop.org/GIS/Population/Global_2000_2020_1km/2020/IND/ind_ppp_2020_1km_Aggregated.tif",
    "https://data.worldpop.org/GIS/Population/Global_2000_2020_1km_UNadj/2020/IND/ind_ppp_2020_1km_Aggregated_UNadj.tif",
]
RASTER = RAW / "worldpop_ind_1km_2020.tif"
RASTER_CLIP = RAW / "worldpop_ahmedabad_1km.tif"


def _haversine_km(a: tuple[float, float], b: tuple[float, float]) -> float:
    r = 6371.0
    dlat = math.radians(b[0] - a[0])
    dlng = math.radians(b[1] - a[1])
    x = (math.sin(dlat / 2) ** 2
         + math.cos(math.radians(a[0])) * math.cos(math.radians(b[0])) * math.sin(dlng / 2) ** 2)
    return 2 * r * math.asin(math.sqrt(x))


def _download_raster() -> None:
    if RASTER.exists():
        print(f"  raster already present: {RASTER.name}")
        return
    for url in WORLDPOP_URLS:
        try:
            print(f"  downloading {url}")
            with requests.get(url, stream=True, timeout=300) as resp:
                resp.raise_for_status()
                with RASTER.open("wb") as fh:
                    for chunk in resp.iter_content(chunk_size=1 << 20):
                        fh.write(chunk)
            print(f"  saved {RASTER.name} ({RASTER.stat().st_size / 1e6:.1f} MB)")
            return
        except Exception as err:  # noqa: BLE001
            print(f"  failed: {err.__class__.__name__}: {err}")
            RASTER.unlink(missing_ok=True)
    raise RuntimeError("could not download any WorldPop raster")


def _cells_for_boundary(boundary: gpd.GeoDataFrame) -> list[str]:
    cells: set[str] = set()
    geom = boundary.to_crs(4326).geometry.union_all()
    polys = list(geom.geoms) if geom.geom_type == "MultiPolygon" else [geom]
    for poly in polys:
        outer = [(lat, lng) for lng, lat in poly.exterior.coords]
        holes = [[(lat, lng) for lng, lat in ring.coords] for ring in poly.interiors]
        shape = h3.LatLngPoly(outer, *holes)
        cells.update(h3.polygon_to_cells(shape, RES))
    return sorted(cells)


def _cell_polygon(cell: str) -> Polygon:
    # h3 v4 returns (lat, lng); shapely wants (lng, lat).
    return Polygon([(lng, lat) for lat, lng in h3.cell_to_boundary(cell)])


def main() -> None:
    PROCESSED.mkdir(parents=True, exist_ok=True)
    DOCS.mkdir(parents=True, exist_ok=True)

    boundary = gpd.read_file(RAW / "amc_boundary.geojson")
    print(f"Boundary loaded ({len(boundary)} polygon[s]). Building H3 res-{RES} grid ...")
    cells = _cells_for_boundary(boundary)
    print(f"  {len(cells)} cells")

    grid = gpd.GeoDataFrame(
        {"h3_cell": cells, "geometry": [_cell_polygon(c) for c in cells]}, crs=4326
    )
    grid["centroid_lat"] = grid.geometry.centroid.y
    grid["centroid_lng"] = grid.geometry.centroid.x

    print("Fetching WorldPop raster ...")
    _download_raster()
    # Clip raster to the boundary to keep zonal stats light.
    with rasterio.open(RASTER) as src:
        shapes = [mapping(boundary.to_crs(src.crs).geometry.union_all())]
        clipped, transform = rio_mask(src, shapes, crop=True)
        meta = src.meta.copy()
    meta.update(height=clipped.shape[1], width=clipped.shape[2], transform=transform)
    with rasterio.open(RASTER_CLIP, "w", **meta) as dst:
        dst.write(clipped)

    print("Zonal population sum per cell ...")
    stats = zonal_stats(
        grid.to_json(), str(RASTER_CLIP), stats=["sum"], nodata=meta.get("nodata"), all_touched=False
    )
    grid["pop"] = [max(0.0, (s["sum"] or 0.0)) for s in stats]
    grid["uninhabited"] = grid["pop"] <= 0

    _add_poi_counts(grid)
    grid["distance_to_airport_km"] = [
        round(_haversine_km((lat, lng), AIRPORT), 3)
        for lat, lng in zip(grid["centroid_lat"], grid["centroid_lng"])
    ]

    out = grid.drop(columns="geometry")
    out["data_source"] = "worldpop+osm"
    PROCESSED.mkdir(parents=True, exist_ok=True)
    out.to_parquet(PROCESSED / "h3_cells.parquet", index=False)

    total = grid["pop"].sum()
    print(f"\nCells: {len(grid)}  total population: {total:,.0f}")
    print(f"  inhabited cells: {(~grid['uninhabited']).sum()}")
    _heatmap(grid)
    _readme_note(len(grid), total)
    print("Done. Heatmap: docs/population_heatmap.png")


def _add_poi_counts(grid: gpd.GeoDataFrame) -> None:
    pois_path = RAW / "osm_pois.geojson"
    counts = {k: [0] * len(grid) for k in
              ("n_pharmacies", "n_hospitals", "n_labs", "n_residential_buildings")}
    if pois_path.exists():
        pois = gpd.read_file(pois_path).to_crs(4326)
        pois["pt"] = pois.geometry.representative_point()
        pts = gpd.GeoDataFrame(pois[["poi_class"]], geometry=pois["pt"], crs=4326)
        joined = gpd.sjoin(pts, grid[["h3_cell", "geometry"]], how="left", predicate="within")
        idx = {c: i for i, c in enumerate(grid["h3_cell"])}
        bucket = {
            "amenity=pharmacy": "n_pharmacies", "shop=chemist": "n_pharmacies",
            "amenity=hospital": "n_hospitals", "amenity=clinic": "n_hospitals",
            "amenity=doctors": "n_hospitals", "healthcare=laboratory": "n_labs",
            "landuse=residential": "n_residential_buildings",
            "building=apartments": "n_residential_buildings",
        }
        for _, r in joined.iterrows():
            cell = r.get("h3_cell")
            key = bucket.get(r["poi_class"])
            if isinstance(cell, str) and key:
                counts[key][idx[cell]] += 1
    for k, v in counts.items():
        grid[k] = v


def _heatmap(grid: gpd.GeoDataFrame) -> None:
    fig, ax = plt.subplots(figsize=(9, 9))
    grid.plot(column="pop", cmap="YlOrRd", legend=True, ax=ax,
              legend_kwds={"label": "Population per H3 cell (WorldPop 1km, 2020)"})
    ax.set_title("Ahmedabad population by H3 res-8 cell (Simulated project data)")
    ax.set_axis_off()
    fig.savefig(DOCS / "population_heatmap.png", dpi=120, bbox_inches="tight")
    plt.close(fig)


def _readme_note(n_cells: int, total: float) -> None:
    with (ROOT / "data" / "README.md").open("a", encoding="utf-8") as fh:
        fh.write(
            f"\n## H3 grid (S1-DA-02)\n"
            f"- H3 resolution {RES}, {n_cells} cells over the AMC boundary.\n"
            f"- Population: WorldPop 2020 1 km aggregated (CC BY 4.0), zonal sum per cell. "
            f"Total ~ {total:,.0f} (compare to published Ahmedabad urban population).\n"
        )


if __name__ == "__main__":
    main()
