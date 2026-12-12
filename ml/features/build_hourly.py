"""S3-ML-01: hourly demand feature table that every demand model reads from.

Reads orders straight from Postgres (not the parquet) so real and simulated
orders share one path, aggregates to hourly counts per city / hub / H3 cell,
fills missing hours with 0, and adds calendar, festival, weather and lag
features. Leakage-safe: every lag/rolling feature looks at past hours only.

    .venv/Scripts/python ml/features/build_hourly.py
    -> data/features/hourly.parquet   (built in < 3 min for the full history)

Columns are documented in ml/README.md.
"""
from __future__ import annotations

import os
import re
import sys
import time
from pathlib import Path

import h3
import numpy as np
import pandas as pd
import requests

ROOT = Path(__file__).resolve().parents[2]
WEATHER_CACHE = ROOT / "data" / "raw" / "weather_hourly.parquet"
OUT = ROOT / "data" / "features" / "hourly.parquet"
HOLIDAYS = ROOT / "ml" / "config" / "holidays.csv"
IST = "Asia/Kolkata"
WX_LAT, WX_LNG = 23.0225, 72.5714
H3_RES = 8  # ~0.5 km hexes; drop points fall into a handful of cells

# Festival windows (approximate — verify each year against the Gujarat calendar).
FESTIVALS = {
    "is_navratri": [("2026-10-11", "2026-10-19"), ("2027-09-30", "2027-10-08")],
    "is_diwali_week": [("2026-11-05", "2026-11-11"), ("2027-10-25", "2027-10-31")],
    "is_uttarayan": [("2026-01-14", "2026-01-15"), ("2027-01-14", "2027-01-15")],
}


# ---------------------------------------------------------------- orders -----
def db_url() -> str:
    if os.getenv("DATABASE_URL"):
        return os.environ["DATABASE_URL"]
    m = re.search(r"DATABASE_URL=(\S+)", (ROOT / ".env").read_text(encoding="utf-8"))
    if not m:
        raise SystemExit("DATABASE_URL not set and not found in .env")
    return m.group(1)


def read_orders() -> pd.DataFrame:
    import psycopg2  # local import so the leak test needs no driver

    with psycopg2.connect(db_url()) as conn:
        df = pd.read_sql_query(
            'SELECT o."createdAt" AS created_at, o."hubId" AS hub_id, '
            'ST_Y(dp.location::geometry) AS lat, ST_X(dp.location::geometry) AS lng '
            'FROM orders o JOIN drop_points dp ON dp.id = o."dropPointId"',
            conn,
        )
    # Orders are stored UTC; demand is bucketed in local (IST) hours.
    ts = pd.to_datetime(df["created_at"], utc=True).dt.tz_convert(IST)
    df["ts_hour"] = ts.dt.floor("h")
    df["cell"] = [h3.latlng_to_cell(a, b, H3_RES) for a, b in zip(df["lat"], df["lng"])]
    return df


# -------------------------------------------------------------- aggregate ----
def _full_grid(keys: pd.Index, lo: pd.Timestamp, hi: pd.Timestamp) -> pd.DataFrame:
    hours = pd.date_range(lo, hi, freq="h", tz=IST)
    idx = pd.MultiIndex.from_product([keys, hours], names=["key", "ts_hour"])
    return pd.DataFrame(index=idx).reset_index()


def aggregate(df: pd.DataFrame) -> pd.DataFrame:
    lo, hi = df["ts_hour"].min(), df["ts_hour"].max()
    frames = []
    for scope, col in [("city", None), ("hub", "hub_id"), ("cell", "cell")]:
        if col is None:
            g = df.groupby("ts_hour").size().rename("orders").reset_index()
            g["key"] = "ahmedabad"
            keys = pd.Index(["ahmedabad"], name="key")
        else:
            g = df.groupby([col, "ts_hour"]).size().rename("orders").reset_index().rename(columns={col: "key"})
            keys = pd.Index(sorted(df[col].dropna().unique()), name="key")
        # Reindex onto the full hour grid so missing hours become 0 (no gaps -> correct lags).
        grid = _full_grid(keys, lo, hi)
        g = grid.merge(g, on=["key", "ts_hour"], how="left")
        g["orders"] = g["orders"].fillna(0).astype(int)
        g["scope"] = scope
        frames.append(g)
    return pd.concat(frames, ignore_index=True)


# --------------------------------------------------------------- calendar ----
def calendar_features(ts: pd.Series) -> pd.DataFrame:
    local = ts.dt.tz_localize(None)
    out = pd.DataFrame({
        "hour": ts.dt.hour,
        "dow": ts.dt.day_of_week,
        "is_weekend": ts.dt.day_of_week.isin([5, 6]).astype(int),
        "month": ts.dt.month,
    })
    hol = pd.read_csv(HOLIDAYS, parse_dates=["date"])
    out["is_holiday"] = local.dt.normalize().isin(hol["date"]).astype(int)
    for flag, windows in FESTIVALS.items():
        m = pd.Series(False, index=ts.index)
        for a, b in windows:
            m |= (local >= pd.Timestamp(a)) & (local < pd.Timestamp(b) + pd.Timedelta(days=1))
        out[flag] = m.astype(int)
    return out


# ---------------------------------------------------------------- weather ----
def synthetic_weather(hours: pd.DatetimeIndex) -> pd.DataFrame:
    """Deterministic climatology fallback (SYNTHETIC-DATA.md) — no network."""
    h = np.asarray(hours.hour); doy = np.asarray(hours.dayofyear); month = np.asarray(hours.month)
    season = np.cos((doy - 135) / 365 * 2 * np.pi)  # peak heat mid-May
    temp = 29 - 6 * season + 5 * np.sin((h - 15) / 24 * 2 * np.pi)
    monsoon = ((month >= 6) & (month <= 9)).astype(float)
    precip = np.clip(monsoon * (0.6 + 0.8 * np.sin(h / 24 * 2 * np.pi)), 0, None)
    wind = 8 + 3 * np.sin((h - 15) / 24 * 2 * np.pi) + 4 * monsoon
    return pd.DataFrame({
        "ts_hour": hours, "temperature_2m": temp.round(1), "precipitation": precip.round(2),
        "wind_speed_10m": wind.round(1), "wind_gusts_10m": (wind * 1.6).round(1),
        "weather_source": "synthetic",
    })


def get_weather(lo: pd.Timestamp, hi: pd.Timestamp) -> pd.DataFrame:
    hours = pd.date_range(lo, hi, freq="h", tz=IST)
    if WEATHER_CACHE.exists():
        cached = pd.read_parquet(WEATHER_CACHE)
        if cached["ts_hour"].min() <= lo and cached["ts_hour"].max() >= hi:
            return cached
    try:
        r = requests.get("https://archive-api.open-meteo.com/v1/archive", params={
            "latitude": WX_LAT, "longitude": WX_LNG,
            "start_date": lo.date().isoformat(), "end_date": hi.date().isoformat(),
            "hourly": "temperature_2m,precipitation,wind_speed_10m,wind_gusts_10m",
            "timezone": IST,
        }, timeout=20)
        r.raise_for_status()
        hw = r.json()["hourly"]
        wx = pd.DataFrame(hw)
        wx["ts_hour"] = pd.to_datetime(wx.pop("time")).dt.tz_localize(IST)
        wx["weather_source"] = "open-meteo"
    except Exception as e:  # noqa: BLE001 — any failure falls back to climatology
        print(f"  weather: Open-Meteo unreachable ({e}); using synthetic climatology", file=sys.stderr)
        wx = synthetic_weather(hours)
    WEATHER_CACHE.parent.mkdir(parents=True, exist_ok=True)
    wx.to_parquet(WEATHER_CACHE, index=False)
    return wx


# ------------------------------------------------------------------- lags ----
def add_lags(df: pd.DataFrame) -> pd.DataFrame:
    """Lags 1/24/168 h and rolling means 24 h / 7 d, per (scope,key), past-only.

    shift(1) before rolling so the current hour is never part of its own feature.
    """
    df = df.sort_values(["scope", "key", "ts_hour"]).copy()
    g = df.groupby(["scope", "key"])["orders"]
    for lag in (1, 24, 168):
        df[f"orders_lag_{lag}"] = g.shift(lag)
    # transform rolls within each group and stays aligned to df's rows.
    df["orders_roll_mean_24h"] = g.transform(lambda s: s.shift(1).rolling(24, min_periods=1).mean())
    df["orders_roll_mean_7d"] = g.transform(lambda s: s.shift(1).rolling(168, min_periods=1).mean())
    return df


def build() -> pd.DataFrame:
    df = aggregate(read_orders())
    cal = calendar_features(df["ts_hour"])
    df = pd.concat([df, cal], axis=1)
    wx = get_weather(df["ts_hour"].min(), df["ts_hour"].max())
    df = df.merge(wx, on="ts_hour", how="left")
    df["weather_source"] = df["weather_source"].fillna("synthetic")
    return add_lags(df)


def main() -> None:
    t0 = time.time()
    df = build()
    OUT.parent.mkdir(parents=True, exist_ok=True)
    df.to_parquet(OUT, index=False)
    dt = time.time() - t0
    print(f"wrote {len(df):,} rows x {df.shape[1]} cols to {OUT} in {dt:.1f}s "
          f"(scopes: {df.groupby('scope')['key'].nunique().to_dict()})")
    if dt > 180:
        print("WARNING: build exceeded the 3-minute budget", file=sys.stderr)


if __name__ == "__main__":
    main()
