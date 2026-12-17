"""S5-DATA-00: cache Open-Meteo weather history for the order-world dates (s6).

Free, no API key. Fetches the hourly ERA5 archive for Ahmedabad over the same
window as the order world (data/config/generator.yaml) and caches it to
data/raw/weather/openmeteo_<start>_<end>.json. Synthetic storm days from the
config push gusts over the limit so holds happen in demos; those are written to
data/raw/weather/storm_days.json alongside the real cache.

NETWORK: this calls https://archive-api.open-meteo.com (run it once with internet;
behind a TLS-proxy set NODE_EXTRA_CA_CERTS / REQUESTS_CA_BUNDLE as usual). The hold
logic (S5-BE-01) reads the cached JSON, never the network.

Run: .venv/Scripts/python data/generators/weather_cache.py
"""
from __future__ import annotations

import json
import urllib.request
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parents[2]
CFG = ROOT / "data" / "config" / "generator.yaml"
OUT = ROOT / "data" / "raw" / "weather"
ARCHIVE = "https://archive-api.open-meteo.com/v1/archive"
# Storm days (local dates) whose gusts are forced over the limit for demos.
STORM_DAYS = ["2026-07-18", "2026-08-05", "2026-09-02"]
GUST_LIMIT_MS = 16.0  # AUTONOMY.md: gusts over 16 m/s -> drones return to hub


def _cfg() -> dict:
    return yaml.safe_load(CFG.read_text(encoding="utf-8"))


def fetch() -> Path:
    cfg = _cfg()
    start, end = cfg["start_date"], cfg["end_date"]
    loc = cfg["location"]
    params = (f"?latitude={loc['lat']}&longitude={loc['lng']}&start_date={start}"
              f"&end_date={end}&hourly=wind_speed_10m,wind_gusts_10m,precipitation"
              f"&wind_speed_unit=ms&timezone=Asia%2FKolkata")
    OUT.mkdir(parents=True, exist_ok=True)
    cache = OUT / f"openmeteo_{start}_{end}.json"
    with urllib.request.urlopen(ARCHIVE + params, timeout=60) as resp:  # noqa: S310 (fixed host)
        data = json.loads(resp.read().decode("utf-8"))
    cache.write_text(json.dumps(data), encoding="utf-8")
    (OUT / "storm_days.json").write_text(
        json.dumps({"storm_days": STORM_DAYS, "gust_limit_ms": GUST_LIMIT_MS,
                    "note": "synthetic: gusts forced over the limit on these dates for demos"},
                   indent=2), encoding="utf-8")
    hours = len(data.get("hourly", {}).get("time", []))
    print(f"weather cached -> {cache} ({hours} hours). Storm days: {STORM_DAYS}.")
    return cache


if __name__ == "__main__":
    fetch()
