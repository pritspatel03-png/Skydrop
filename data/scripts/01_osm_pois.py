"""S1-DA-01: Pull Ahmedabad POIs and city boundary from OpenStreetMap.

Outputs (gitignored, under data/raw/):
  - osm_pois.geojson     hospitals, clinics, pharmacies, labs, shops, residential
  - amc_boundary.geojson Ahmedabad administrative boundary polygon
A folium preview is written to docs/osm_pois_preview.html, and per-tag counts
are appended to data/README.md.

Data (c) OpenStreetMap contributors, ODbL. See data/README.md.

Run:  .venv/Scripts/python data/scripts/01_osm_pois.py
"""
from __future__ import annotations

import json
import time
from pathlib import Path

import folium
import geopandas as gpd
import osmnx as ox

# The main Overpass endpoint is often "at capacity" (502); fall back to a mirror.
OVERPASS_MIRRORS = [
    "https://overpass-api.de/api",
    "https://overpass.kumi.systems/api",
]
ox.settings.requests_timeout = 300

PLACE = "Ahmedabad, Gujarat, India"
ROOT = Path(__file__).resolve().parents[2]
RAW = ROOT / "data" / "raw"
DOCS = ROOT / "docs"

# Tag -> values we care about. Each becomes a POI class in the output.
TAGS: dict[str, list[str]] = {
    "amenity": ["hospital", "clinic", "pharmacy", "doctors"],
    "healthcare": ["laboratory"],
    "shop": ["chemist", "supermarket", "convenience"],
    "landuse": ["residential"],
    "building": ["apartments"],
}
KEEP_COLS = ["geometry", "name", *TAGS.keys()]


def _poi_class(row) -> str:
    for key in TAGS:
        val = row.get(key)
        if isinstance(val, str) and val in TAGS[key]:
            return f"{key}={val}"
    return "other"


def main() -> None:
    RAW.mkdir(parents=True, exist_ok=True)
    DOCS.mkdir(parents=True, exist_ok=True)

    print(f"Geocoding boundary for {PLACE!r} ...")
    boundary = ox.geocode_to_gdf(PLACE)
    boundary.to_file(RAW / "amc_boundary.geojson", driver="GeoJSON")
    print(f"  boundary saved ({len(boundary)} polygon[s])")

    print("Downloading POIs (this can take a minute) ...")
    pois = _download_pois()

    # Keep only the columns we need; GeoJSON/Fiona cannot write list-valued cells.
    cols = [c for c in KEEP_COLS if c in pois.columns]
    pois = pois[cols].copy()
    for c in cols:
        if c == "geometry":
            continue
        pois[c] = pois[c].apply(lambda v: v if (v is None or isinstance(v, str)) else str(v))

    pois["poi_class"] = pois.apply(_poi_class, axis=1)
    pois = pois[pois["poi_class"] != "other"].copy()
    pois = pois.to_crs(4326)
    pois.to_file(RAW / "osm_pois.geojson", driver="GeoJSON")
    print(f"  {len(pois)} POIs saved")

    counts = pois["poi_class"].value_counts().sort_index()
    print("\nCounts per tag:")
    for k, v in counts.items():
        print(f"  {k:28s} {v}")

    _append_readme(counts, len(boundary))
    _write_preview(boundary, pois)
    print("\nDone. Preview: docs/osm_pois_preview.html")


def _fetch_group(key: str, values: list[str]):
    """One small Overpass query (a single tag key), retried across mirrors."""
    last_err: Exception | None = None
    for mirror in OVERPASS_MIRRORS:
        ox.settings.overpass_url = mirror
        for attempt in range(1, 4):
            try:
                gdf = ox.features_from_place(PLACE, tags={key: values})
                print(f"  {key}: {len(gdf)} features (via {mirror.split('//')[1]})")
                return gdf
            except Exception as err:  # noqa: BLE001 - retry on any Overpass/HTTP error
                last_err = err
                wait = 8 * attempt
                print(f"  {key} via {mirror.split('//')[1]} attempt {attempt} failed "
                      f"({err.__class__.__name__}); retry in {wait}s")
                time.sleep(wait)
    print(f"  !! {key} skipped after all mirrors failed: {last_err}")
    return None


def _download_pois():
    import pandas as pd

    frames = []
    for key, values in TAGS.items():
        gdf = _fetch_group(key, values)
        if gdf is not None and len(gdf):
            frames.append(gdf)
    if not frames:
        raise RuntimeError("no POI groups could be downloaded from Overpass")
    return gpd.GeoDataFrame(pd.concat(frames, ignore_index=False))


def _append_readme(counts, n_boundary: int) -> None:
    readme = ROOT / "data" / "README.md"
    lines = [
        "\n## OSM POI counts (S1-DA-01)\n",
        "Source: OpenStreetMap via osmnx. Data (c) OpenStreetMap contributors, "
        "licensed ODbL (https://www.openstreetmap.org/copyright).\n",
        f"- boundary polygons: {n_boundary}\n",
        f"- total POIs: {int(counts.sum())}\n",
    ]
    lines += [f"- `{k}`: {int(v)}\n" for k, v in counts.items()]
    with readme.open("a", encoding="utf-8") as fh:
        fh.writelines(lines)


def _write_preview(boundary, pois) -> None:
    centroid = boundary.geometry.iloc[0].centroid
    m = folium.Map(location=[centroid.y, centroid.x], zoom_start=11, tiles="CartoDB positron")
    folium.GeoJson(
        json.loads(boundary.to_json()),
        name="AMC boundary",
        style_function=lambda _f: {"color": "#1659D6", "weight": 2, "fill": False},
    ).add_to(m)

    colors = {"amenity": "#C62F3A", "healthcare": "#0B7A5A", "shop": "#FF9F1C"}
    sample = pois.sample(min(len(pois), 2000), random_state=42)
    for _, r in sample.iterrows():
        pt = r.geometry.centroid if r.geometry.geom_type != "Point" else r.geometry
        key = r["poi_class"].split("=")[0]
        folium.CircleMarker(
            location=[pt.y, pt.x],
            radius=2,
            color=colors.get(key, "#4A5568"),
            fill=True,
            fill_opacity=0.7,
            popup=r["poi_class"],
        ).add_to(m)
    m.save(str(DOCS / "osm_pois_preview.html"))


if __name__ == "__main__":
    main()
