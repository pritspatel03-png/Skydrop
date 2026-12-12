"""S3-ML-02: demand hotspots — orders per H3 cell (overall + per hour) and
DBSCAN clusters of order locations.

    .venv/Scripts/python ml/hotspots/build_hotspots.py [--days 30]

Writes hotspot_cells (one row per cell per view: overall + 24 hour slices),
hotspot_clusters (centre/radius/size), and logs the run in ml_runs with the
top-5 areas + share% in metrics. Runs in < 1 min. Simulated data.
"""
from __future__ import annotations

import argparse
import json
import re
import sys
import time
from pathlib import Path

import h3
import numpy as np
import pandas as pd
from sklearn.cluster import DBSCAN

ROOT = Path(__file__).resolve().parents[2]
H3_RES = 8
EARTH_M = 6371_000.0
PLOT = ROOT / "data" / "features" / "hotspot_hours.png"

# Approximate Ahmedabad area centroids for naming top cells (no OSM place layer is
# downloaded here). shortcut: built-in list, not OSM place=suburb; swap for an OSM
# reverse lookup if we ever ship real geocoding.
AREAS = {
    "Navrangpura": (23.0375, 72.560), "Satellite": (23.030, 72.512), "Maninagar": (22.996, 72.601),
    "Bopal": (23.033, 72.470), "Vastrapur": (23.040, 72.527), "Bodakdev": (23.039, 72.507),
    "Paldi": (23.012, 72.568), "Naranpura": (23.060, 72.558), "Chandkheda": (23.108, 72.581),
    "Maninagar East": (22.990, 72.620), "Gota": (23.100, 72.540), "SG Highway": (23.045, 72.508),
    "Ellisbridge": (23.023, 72.571), "Ashram Road": (23.045, 72.573), "Thaltej": (23.052, 72.506),
    "Nikol": (23.045, 72.660), "Vatva": (22.960, 72.630),
}
_AREA_NAMES = list(AREAS)
_AREA_LL = np.radians(np.array([AREAS[a] for a in _AREA_NAMES]))


def db_url() -> str:
    import os
    if os.getenv("DATABASE_URL"):
        return os.environ["DATABASE_URL"]
    return re.search(r"DATABASE_URL=(\S+)", (ROOT / ".env").read_text(encoding="utf-8")).group(1)


def load_orders(days: int) -> tuple[pd.DataFrame, pd.Timestamp, pd.Timestamp]:
    import psycopg2
    with psycopg2.connect(db_url()) as conn:
        df = pd.read_sql_query(
            'SELECT o."createdAt" AS created_at, '
            'ST_Y(dp.location::geometry) AS lat, ST_X(dp.location::geometry) AS lng '
            'FROM orders o JOIN drop_points dp ON dp.id = o."dropPointId"', conn)
    ts = pd.to_datetime(df["created_at"], utc=True).dt.tz_convert("Asia/Kolkata")
    hi = ts.max()
    lo = hi - pd.Timedelta(days=days)
    df, ts = df[ts >= lo].copy(), ts[ts >= lo]
    df["hour"] = ts.dt.hour
    df["cell"] = [h3.latlng_to_cell(a, b, H3_RES) for a, b in zip(df["lat"], df["lng"])]
    return df, lo, hi


def cell_counts(df: pd.DataFrame) -> pd.DataFrame:
    """Overall (hour=None) and per-hour cell counts, with intensity 0-1 per view."""
    rows = []
    overall = df.groupby("cell").size().rename("orders").reset_index()
    overall["hour"] = pd.NA
    rows.append(overall)
    for h in range(24):
        g = df[df["hour"] == h].groupby("cell").size().rename("orders").reset_index()
        g["hour"] = h
        rows.append(g)
    out = pd.concat(rows, ignore_index=True)
    # intensity relative to the busiest cell within each view (overall / each hour)
    out["intensity"] = out.groupby(out["hour"].fillna(-1))["orders"].transform(lambda s: s / s.max())
    return out


def dbscan_clusters(df: pd.DataFrame) -> list[dict]:
    pts = np.radians(df[["lat", "lng"]].to_numpy())
    min_samples = max(20, int(0.01 * len(df)))
    labels = DBSCAN(eps=400 / EARTH_M, min_samples=min_samples, metric="haversine").fit(pts).labels_
    clusters = []
    for lab in sorted(set(labels) - {-1}):
        m = labels == lab
        ll = df.loc[m, ["lat", "lng"]].to_numpy()
        center = ll.mean(axis=0)
        d = _haversine_m(np.radians(ll), np.radians(center))
        clusters.append({"lat": float(center[0]), "lng": float(center[1]),
                         "radius_m": int(np.percentile(d, 90)), "orders": int(m.sum())})
    return clusters


def _haversine_m(a: np.ndarray, b: np.ndarray) -> np.ndarray:
    dlat = a[:, 0] - b[0]
    dlng = a[:, 1] - b[1]
    h = np.sin(dlat / 2) ** 2 + np.cos(a[:, 0]) * np.cos(b[0]) * np.sin(dlng / 2) ** 2
    return 2 * EARTH_M * np.arcsin(np.sqrt(h))


def area_for_cell(cell: str) -> str:
    lat, lng = h3.cell_to_latlng(cell)
    p = np.radians([lat, lng])
    d = _haversine_m(_AREA_LL, p)
    return _AREA_NAMES[int(d.argmin())]


def top_areas(df: pd.DataFrame, n: int = 5) -> list[dict]:
    total = len(df)
    by_cell = df.groupby("cell").size().sort_values(ascending=False)
    out, seen = [], {}
    for cell, orders in by_cell.items():
        area = area_for_cell(cell)
        seen[area] = seen.get(area, 0) + int(orders)
    for area, orders in sorted(seen.items(), key=lambda kv: -kv[1])[:n]:
        out.append({"area": area, "orders": orders, "share_pct": round(100 * orders / total, 1)})
    return out


def save_hour_plot(cells: pd.DataFrame) -> None:
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt
    fig, axes = plt.subplots(1, 2, figsize=(11, 4), sharey=True)
    for ax, h in zip(axes, (9, 19)):
        s = cells[cells["hour"] == h].sort_values("orders", ascending=False).head(10)
        ax.bar([area_for_cell(c) for c in s["cell"]], s["orders"], color="#E8A500")
        ax.set_title(f"{h:02d}:00 IST"); ax.tick_params(axis="x", rotation=60)
    fig.suptitle("Hotspot cells by hour (Simulated data)"); fig.tight_layout()
    PLOT.parent.mkdir(parents=True, exist_ok=True)
    fig.savefig(PLOT, dpi=110); plt.close(fig)


def write_tables(conn, cells: pd.DataFrame, clusters: list[dict], lo, hi) -> None:
    """Replace hotspot_cells + hotspot_clusters (no ml_runs — caller logs the run)."""
    with conn.cursor() as cur:
        cur.execute("DELETE FROM hotspot_cells"); cur.execute("DELETE FROM hotspot_clusters")
        pf, pt = lo.date().isoformat(), hi.date().isoformat()
        cur.executemany(
            'INSERT INTO hotspot_cells ("h3Cell","periodFrom","periodTo",hour,orders,intensity,"generatedAt")'
            " VALUES (%s,%s,%s,%s,%s,%s,now())",
            [(r.cell, pf, pt, (None if pd.isna(r.hour) else int(r.hour)), int(r.orders), float(r.intensity))
             for r in cells.itertuples()])
        cur.executemany(
            'INSERT INTO hotspot_clusters (center,"radiusM",orders,"generatedAt")'
            " VALUES (ST_SetSRID(ST_MakePoint(%s,%s),4326)::geography,%s,%s,now())",
            [(c["lng"], c["lat"], c["radius_m"], c["orders"]) for c in clusters])


def hotspots_job(conn, days: int = 30) -> dict:
    """Compute hotspots and replace the tables; return metrics. No ml_runs here —
    the caller (CLI or nightly) owns the ml_runs row. Model version 'hotspots-v1'."""
    df, lo, hi = load_orders(days)
    cells = cell_counts(df)
    clusters = dbscan_clusters(df)
    areas = top_areas(df)
    save_hour_plot(cells)
    write_tables(conn, cells, clusters, lo, hi)
    return {"period_from": lo.date().isoformat(), "period_to": hi.date().isoformat(),
            "orders": len(df), "n_cells": int(cells["cell"].nunique()),
            "n_clusters": len(clusters), "top_areas": areas, "plot": str(PLOT),
            "model_version": "hotspots-v1"}


def main() -> None:
    import psycopg2
    ap = argparse.ArgumentParser()
    ap.add_argument("--days", type=int, default=30)
    days = ap.parse_args().days
    t0 = time.time()
    with psycopg2.connect(db_url()) as conn:
        with conn.cursor() as cur:
            cur.execute('INSERT INTO ml_runs (job,status,"startedAt") VALUES (\'hotspots\',\'running\',now()) RETURNING id')
            run_id = cur.fetchone()[0]
        m = hotspots_job(conn, days)
        with conn.cursor() as cur:
            cur.execute('UPDATE ml_runs SET status=\'done\',"finishedAt"=now(),metrics=%s,"modelVersion"=\'hotspots-v1\' WHERE id=%s',
                        (json.dumps(m), run_id))
    dt = time.time() - t0
    print(f"hotspots: {m['orders']:,} orders, {m['n_cells']} cells, {m['n_clusters']} clusters in {dt:.1f}s")
    print("top areas:", ", ".join(f"{a['area']} {a['share_pct']}%" for a in m["top_areas"]))
    if dt > 60:
        print("WARNING: hotspots job exceeded the 1-minute budget", file=sys.stderr)


if __name__ == "__main__":
    main()
