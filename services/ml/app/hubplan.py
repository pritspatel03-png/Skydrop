"""S8-ML-01: where to open hubs so that the most daily demand is within drone range."""

from __future__ import annotations

import time

import h3
from ortools.linear_solver import pywraplp
from shapely.geometry import LineString, Point, shape

from .geo import metres

MAX_CANDIDATES = 300
SPEED_MPS = 12.0
TIME_LIMIT_S = 20.0


class SolverTimeout(Exception):
    pass


def _union(zones: list[dict], kinds: set[str]):
    return [shape(z["geometry"]) for z in zones if z["zone_type"] in kinds]


def _coverage(hubs: list[dict], cells: list[dict], range_m: float, red: list) -> list[dict]:
    """For every hub, the cells it can fly to: {cell index: metres}."""
    out = []
    for hub in hubs:
        reach = {}
        for i, c in enumerate(cells):
            d = metres(hub["lat"], hub["lng"], c["lat"], c["lng"])
            if d > range_m:
                continue
            line = LineString([(hub["lng"], hub["lat"]), (c["lng"], c["lat"])])
            if any(line.intersects(z) for z in red):
                continue
            reach[i] = d
        out.append(reach)
    return out


def _summary(chosen: list[dict], cells: list[dict]) -> tuple[float, float, set[int]]:
    best: dict[int, float] = {}
    for reach in chosen:
        for i, d in reach.items():
            best[i] = min(d, best.get(i, d))
    total = sum(c["orders_per_day"] for c in cells)
    covered = sum(cells[i]["orders_per_day"] for i in best)
    minutes = sum(cells[i]["orders_per_day"] * d / SPEED_MPS / 60 for i, d in best.items())
    pct = 100 * covered / total if total else 0.0
    return round(pct, 1), round(minutes / covered, 1) if covered else 0.0, set(best)


def plan_hubs(req: dict) -> dict:
    started = time.perf_counter()
    k, range_m = int(req["k"]), float(req["range_km"]) * 1000
    cells = []
    for c in req["cells"]:
        lat, lng = h3.cell_to_latlng(c["h3"])
        cells.append({**c, "lat": lat, "lng": lng})
    red = _union(req.get("zones", []), {"red"})
    banned = red + (_union(req.get("zones", []), {"yellow"}) if req.get("exclude_yellow") else [])
    existing = [{**h, "existing_hub_id": h["id"]} for h in req.get("hubs", [])]
    top = sorted(cells, key=lambda c: -c["orders_per_day"])[:MAX_CANDIDATES]
    fresh = [{"lat": c["lat"], "lng": c["lng"], "h3": c["h3"], "existing_hub_id": None}
             for c in top if not any(z.intersects(Point(c["lng"], c["lat"])) for z in banned)]

    keep = bool(req.get("keep_existing_hubs"))
    # Fewer hubs than we already run: the plan is which of the current ones to keep.
    candidates = existing if keep and k <= len(existing) else existing + fresh if keep else fresh
    reach = _coverage(candidates, cells, range_m, red)

    # Maximal coverage: the LP relaxation is tight, so SCIP proves it far faster than CP-SAT.
    solver = pywraplp.Solver.CreateSolver("SCIP")
    solver.SetTimeLimit(int(TIME_LIMIT_S * 1000))
    open_ = [solver.BoolVar(f"h{i}") for i in range(len(candidates))]
    hit = [solver.NumVar(0, 1, f"c{i}") for i in range(len(cells))]
    for i, cell_var in enumerate(hit):
        solver.Add(cell_var <= sum(open_[j] for j, r in enumerate(reach) if i in r))
    solver.Add(sum(open_) == min(k, len(candidates)))
    if keep and k > len(existing):
        for j in range(len(existing)):
            solver.Add(open_[j] == 1)
    solver.Maximize(sum(c["orders_per_day"] * hit[i] for i, c in enumerate(cells)))
    if solver.Solve() not in (pywraplp.Solver.OPTIMAL, pywraplp.Solver.FEASIBLE):
        raise SolverTimeout

    picked = [j for j, v in enumerate(open_) if v.solution_value() > 0.5]
    coverage, flight, covered = _summary([reach[j] for j in picked], cells)
    now_cov, now_flight, _ = _summary(_coverage(existing, cells, range_m, red), cells)
    hubs = []
    for j in picked:
        h = candidates[j]
        hubs.append({
            "center": {"lat": round(h["lat"], 6), "lng": round(h["lng"], 6)},
            "h3": h.get("h3") or h3.latlng_to_cell(h["lat"], h["lng"], 8),
            "existing_hub_id": h["existing_hub_id"],
            "covered_orders_per_day": round(sum(cells[i]["orders_per_day"] for i in reach[j]), 1),
        })
    hubs.sort(key=lambda h: (h["existing_hub_id"] is None, -h["covered_orders_per_day"]))
    uncovered = sorted((c for i, c in enumerate(cells) if i not in covered),
                       key=lambda c: -c["orders_per_day"])[:5]
    return {
        "hubs": [{"rank": n + 1, **h} for n, h in enumerate(hubs)],
        "coverage_pct": coverage,
        "avg_flight_min": flight,
        "current": {"coverage_pct": now_cov, "avg_flight_min": now_flight},
        "uncovered_top_cells": [{"h3": c["h3"], "orders_per_day": round(c["orders_per_day"], 1)}
                                for c in uncovered],
        "solve_time_ms": round((time.perf_counter() - started) * 1000),
    }
