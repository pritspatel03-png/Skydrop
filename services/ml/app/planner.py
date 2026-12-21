"""S4-BE-04: drone route planner. Straight line when clear, else shortest path
round the restricted zones (visibility graph + A*).

The Node API sends the active zones with the request, so this service needs no
database. Distances use a local flat projection: good to well under 1% at city scale.
"""

from __future__ import annotations

import heapq
import math

import shapely
from shapely.geometry import LineString, Point, shape
from shapely.ops import transform, unary_union

BUFFER_M = 100.0
CRUISE_ALT_M = 55
CRUISE_W = 220  # mirrors services/api/src/lib/energy.ts
HOVER_W = 300
LOWER_S = 30
RESERVE_PCT = 20


def _restricted(zone: dict, allow_yellow: bool) -> bool:
    if zone["zone_type"] != "yellow":
        return True
    if allow_yellow:
        return False
    limit = zone.get("max_alt_m")
    return limit is None or limit < CRUISE_ALT_M


def plan(req: dict) -> dict:
    a, b = req["from"], req["to"]
    lat0, lng0 = a["lat"], a["lng"]
    kx = 111_320 * math.cos(math.radians(lat0))
    ky = 110_540

    def to_xy(lng, lat, z=None):
        return (lng - lng0) * kx, (lat - lat0) * ky

    start = to_xy(a["lng"], a["lat"])
    end = to_xy(b["lng"], b["lat"])
    straight = math.dist(start, end)

    def result(path=None, reason=None, avoided=()):
        out = {
            "feasible": reason is None,
            "waypoints": [],
            "distance_km": None,
            "straight_km": round(straight / 1000, 2),
            "detour_pct": None,
            "est_flight_min": None,
            "energy_wh": None,
            "zones_avoided": list(avoided),
            "reason": reason,
        }
        if path is None:
            return out
        length = sum(math.dist(p, q) for p, q in zip(path, path[1:]))
        speed = req.get("speed_mps", 15)
        payload = 1 + 0.1 * req.get("payload_g", 0) / 1000
        wh = payload * (CRUISE_W * 2 * length / speed + HOVER_W * LOWER_S) / 3600
        out.update(
            waypoints=[
                {"lat": round(lat0 + y / ky, 6), "lng": round(lng0 + x / kx, 6), "alt_m": CRUISE_ALT_M}
                for x, y in path
            ],
            distance_km=round(length / 1000, 2),
            detour_pct=round((length / straight - 1) * 100, 1) if straight else 0.0,
            est_flight_min=round((length / speed + 49) / 60, 1),
            energy_wh=round(wh, 1),
        )
        usable = req.get("battery_wh", 300) * (req.get("available_pct", 100) - RESERVE_PCT) / 100
        if wh > usable:
            out.update(feasible=False, reason="OUT_OF_RANGE")
        return out

    blocked, ids = [], []
    for zone in req.get("zones", []):
        if not _restricted(zone, req.get("allow_yellow", False)):
            continue
        core = transform(to_xy, shape(zone["geometry"]))
        if core.intersects(Point(start)):
            return result(reason="START_IN_RESTRICTED")
        if core.intersects(Point(end)):
            return result(reason="END_IN_RESTRICTED")
        wide = core.buffer(BUFFER_M, quad_segs=2)
        # A hub or drop point inside only the safety margin keeps the zone itself as the wall.
        if wide.intersects(Point(start)) or wide.intersects(Point(end)):
            wide = core
        blocked.append(wide)
        ids.append((zone["id"], wide))

    direct = LineString([start, end])
    avoided = [zone_id for zone_id, poly in ids if direct.intersects(poly)]
    if not avoided:
        return result([start, end])

    wall = unary_union(blocked).simplify(5)
    shapely.prepare(wall)
    outline = wall.buffer(15, join_style="mitre")
    nodes = [start, end]
    for poly in getattr(outline, "geoms", [outline]):
        for ring in [poly.exterior, *poly.interiors]:
            nodes.extend(ring.simplify(10).coords[:-1])

    best = {0: 0.0}
    previous: dict[int, int] = {}
    queue = [(straight, 0)]
    done: set[int] = set()
    while queue:
        _, i = heapq.heappop(queue)
        if i == 1:
            path = [1]
            while path[-1] != 0:
                path.append(previous[path[-1]])
            return result([nodes[n] for n in reversed(path)], avoided=avoided)
        if i in done:
            continue
        done.add(i)
        others = [j for j in range(len(nodes)) if j not in done]
        hits = shapely.intersects(wall, [LineString([nodes[i], nodes[j]]) for j in others])
        for j, hit in zip(others, hits):
            if hit:
                continue
            cost = best[i] + math.dist(nodes[i], nodes[j])
            if cost < best.get(j, math.inf):
                best[j] = cost
                previous[j] = i
                heapq.heappush(queue, (cost + math.dist(nodes[j], end), j))
    return result(reason="NO_PATH", avoided=avoided)
