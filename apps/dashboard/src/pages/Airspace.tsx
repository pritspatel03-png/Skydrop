// S7-FE-01 · S7x-03: no-fly zones, temporary zone editor, route check. Motion S7-M7, S7-M8.
import { useEffect, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { TerraDraw, TerraDrawPolygonMode } from 'terra-draw';
import { TerraDrawMapLibreGLAdapter } from 'terra-draw-maplibre-gl-adapter';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { motion } from 'motion/react';
import { tokens } from '@skydrop/shared';
import { api } from '../lib/auth';
import { getFleetFlights } from '../lib/ops';
import { CountUp } from '../motion/CountUp';
import { prefersReduced, useReducedMotion } from '../motion';
import { Empty } from '../components/Scene';

const C = tokens.dashboard;
const BBOX = '72.35,22.88,72.80,23.20';
const STYLE = 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json';

type Zone = GeoJSON.Feature<GeoJSON.Geometry, {
  name: string; zone_type: 'red' | 'yellow' | 'temporary'; note: string | null; is_seed: boolean;
  active_from: string | null; active_to: string | null;
}> & { id: string };
type Affected = {
  flight_id: string; order_id: string | null; drone_name: string; added_km: number; added_min: number;
  action: 'rerouted' | 'returning' | 'recheck_at_takeoff' | 'returning_home';
};
type Plan = {
  feasible: boolean; waypoints: { lat: number; lng: number }[]; distance_km: number | null; straight_km: number;
  detour_pct: number | null; est_flight_min: number | null; energy_wh: number | null; zones_avoided: string[]; reason: string | null;
};
type Form = { id: string | null; name: string; from: string; to: string; note: string; ring: number[][] | null };

const panel = 'rounded-xl border border-d-line bg-d-panel p-[14px]';
const field = 'min-h-12 w-full rounded-lg border border-d-line bg-d-raised px-2.5 text-sm';
const label = 'mb-1 block text-xs font-semibold text-d-muted';
const ghost = 'min-h-12 rounded-full border border-d-line bg-d-panel px-4 text-[13px] font-semibold disabled:opacity-40';
const primary = 'min-h-12 rounded-full bg-accent px-4 text-[13px] font-bold text-ink disabled:opacity-40';

const local = (iso: string | null) =>
  iso ? new Date(Date.parse(iso) - new Date(iso).getTimezoneOffset() * 60000).toISOString().slice(0, 16) : '';
const hhmm = (iso: string) => new Date(iso).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false });

function when(z: Zone) {
  const { active_from: from, active_to: to } = z.properties;
  if (!to) return 'no end';
  const sameDay = from && new Date(from).toDateString() === new Date(to).toDateString();
  return sameDay ? `${hhmm(from!)}–${hhmm(to)}` : 'till ' + new Date(to).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
}

// ---- line animation helpers ----
function resample(line: number[][], n = 60): number[][] {
  const steps = line.slice(1).map((p, i) => Math.hypot(p[0] - line[i][0], p[1] - line[i][1]));
  const total = steps.reduce((a, b) => a + b, 0);
  return Array.from({ length: n }, (_, k) => {
    let rest = (k / (n - 1)) * total;
    for (let i = 0; i < steps.length; i++) {
      if (rest <= steps[i] || i === steps.length - 1) {
        const t = steps[i] ? Math.min(1, rest / steps[i]) : 0;
        return [line[i][0] + (line[i + 1][0] - line[i][0]) * t, line[i][1] + (line[i + 1][1] - line[i][1]) * t];
      }
      rest -= steps[i];
    }
    return line[0];
  });
}
function animate(ms: number, frame: (t: number) => void) {
  if (prefersReduced()) return frame(1);
  const start = performance.now();
  const tick = (now: number) => {
    const t = Math.min(1, (now - start) / ms);
    frame(t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
    if (t < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
const lines = (list: number[][][]): GeoJSON.FeatureCollection => ({
  type: 'FeatureCollection',
  features: list.map((coordinates) => ({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates } })),
});
const setData = (map: maplibregl.Map, id: string, data: GeoJSON.FeatureCollection) =>
  (map.getSource(id) as maplibregl.GeoJSONSource | undefined)?.setData(data);

function hatch(): ImageData {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 12;
  const g = canvas.getContext('2d')!;
  g.strokeStyle = C.marigold;
  g.lineWidth = 2;
  for (const x of [-12, 0, 12]) {
    g.beginPath();
    g.moveTo(x, 12);
    g.lineTo(x + 12, 0);
    g.stroke();
  }
  return g.getImageData(0, 0, 12, 12);
}

export function Airspace() {
  const client = useQueryClient();
  const reduce = useReducedMotion();
  const box = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const drawRef = useRef<TerraDraw | null>(null);
  const drawing = useRef(false);
  const picked = useRef<number[][]>([]);
  const oldRoutes = useRef(new Map<string, number[][]>());
  const [ready, setReady] = useState(false);
  const [yellow, setYellow] = useState(true);
  const [form, setForm] = useState<Form | null>(null);
  const [ends, setEnds] = useState<number[][]>([]);
  const [affected, setAffected] = useState<Affected[] | null>(null);
  const [confirm, setConfirm] = useState<string | null>(null);

  const zones = useQuery({
    queryKey: ['zones'],
    queryFn: () => api.get<{ features: Zone[] }>(`/api/v1/airspace/zones?bbox=${BBOX}`),
    refetchInterval: 30000,
  });
  const flights = useQuery({ queryKey: ['flights', 'airspace'], queryFn: () => getFleetFlights(null), refetchInterval: 5000 });

  const route = useMutation({
    mutationFn: ([a, b]: number[][]) =>
      api.post<Plan>('/api/v1/ops/routes/plan', { from: { lng: a[0], lat: a[1] }, to: { lng: b[0], lat: b[1] } }),
    onSuccess: (plan) => {
      const map = mapRef.current;
      if (!map || !plan.waypoints.length) return;
      const points = resample(plan.waypoints.map((p) => [p.lng, p.lat]));
      animate(500, (t) => setData(map, 'plan', lines([points.slice(0, Math.max(2, Math.round(t * points.length)))])));
    },
  });

  const close = () => {
    drawing.current = false;
    drawRef.current?.clear();
    drawRef.current?.setMode('static');
    if (mapRef.current) setData(mapRef.current, 'draft', lines([]));
    setForm(null);
    save.reset();
  };
  const save = useMutation({
    mutationFn: (f: Form) => {
      const body = {
        name: f.name,
        zone_type: 'temporary',
        ...(f.ring && !f.id ? { geometry: { type: 'Polygon', coordinates: [f.ring] } } : {}),
        active_from: f.from ? new Date(f.from).toISOString() : null,
        active_to: f.to ? new Date(f.to).toISOString() : null,
        note: f.note || null,
      };
      return f.id
        ? api.patch<{ affected?: Affected[] }>('/api/v1/ops/airspace/zones/' + f.id, body)
        : api.post<{ affected?: Affected[] }>('/api/v1/ops/airspace/zones', body);
    },
    onSuccess: (result) => {
      close();
      setAffected(result.affected ?? null);
      void client.invalidateQueries({ queryKey: ['zones'] });
      void client.invalidateQueries({ queryKey: ['flights'] });
    },
  });
  const remove = useMutation({
    mutationFn: (id: string) => api.request('/api/v1/ops/airspace/zones/' + id, { method: 'DELETE' }),
    onSuccess: () => {
      setConfirm(null);
      void client.invalidateQueries({ queryKey: ['zones'] });
    },
  });

  useEffect(() => {
    if (!box.current) return;
    const map = new maplibregl.Map({ container: box.current, style: STYLE, center: [72.575, 23.04], zoom: 11.6 });
    mapRef.current = map;
    map.on('load', () => {
      const empty = { type: 'geojson' as const, data: lines([]) };
      map.addImage('hatch', hatch());
      map.addSource('zones', empty);
      map.addSource('zone-labels', empty);
      for (const id of ['draft', 'old', 'routes', 'plan']) map.addSource(id, empty);
      map.addLayer({ id: 'draft', type: 'fill', source: 'draft', paint: { 'fill-pattern': 'hatch' } });
      map.addLayer({
        id: 'zone-fill', type: 'fill', source: 'zones', filter: ['!=', ['get', 'zone_type'], 'temporary'],
        paint: { 'fill-color': ['match', ['get', 'zone_type'], 'red', C.hold, C.packing], 'fill-opacity': ['match', ['get', 'zone_type'], 'red', 0.22, 0.07] },
      });
      map.addLayer({
        id: 'zone-hatch', type: 'fill', source: 'zones', filter: ['==', ['get', 'zone_type'], 'temporary'],
        paint: { 'fill-pattern': 'hatch', 'fill-opacity': 0.8 },
      });
      map.addLayer({
        id: 'zone-line', type: 'line', source: 'zones',
        paint: { 'line-color': ['match', ['get', 'zone_type'], 'red', C.hold, 'yellow', C.packing, C.marigold], 'line-width': 2 },
      });
      map.addLayer({
        id: 'zone-name', type: 'symbol', source: 'zone-labels',
        layout: { 'text-field': ['get', 'name'], 'text-size': 13, 'text-anchor': 'bottom', 'text-offset': [0, -0.3] },
        paint: { 'text-color': C.text, 'text-halo-color': C.bg, 'text-halo-width': 1.5 },
      });
      map.addLayer({ id: 'old', type: 'line', source: 'old', paint: { 'line-color': C.flight, 'line-width': 2, 'line-opacity': 0.45, 'line-dasharray': [3, 2] } });
      map.addLayer({ id: 'routes', type: 'line', source: 'routes', paint: { 'line-color': C.flight, 'line-width': 3 } });
      map.addLayer({ id: 'plan', type: 'line', source: 'plan', paint: { 'line-color': C.link, 'line-width': 4 } });

      const draw = new TerraDraw({
        adapter: new TerraDrawMapLibreGLAdapter({ map }),
        modes: [new TerraDrawPolygonMode({ styles: { fillColor: C.marigold as `#${string}`, outlineColor: C.marigold as `#${string}` } })],
      });
      draw.start();
      draw.on('finish', (id) => {
        const shape = draw.getSnapshot().find((f) => f.id === id);
        if (shape?.geometry.type !== 'Polygon') return;
        drawing.current = false;
        draw.setMode('static');
        // S7-M7: closing the shape fades the hatch in.
        setData(map, 'draft', { type: 'FeatureCollection', features: [shape as GeoJSON.Feature] });
        animate(200, (t) => map.setPaintProperty('draft', 'fill-opacity', t * 0.8));
        setForm((f) => f && { ...f, ring: shape.geometry.coordinates[0] as number[][] });
      });
      drawRef.current = draw;
      setReady(true);
    });
    map.on('click', (e) => {
      if (drawing.current) return;
      const next = picked.current.length === 2 ? [] : picked.current;
      picked.current = [...next, [e.lngLat.lng, e.lngLat.lat]];
      setEnds(picked.current);
    });
    return () => {
      drawRef.current?.stop();
      drawRef.current = null;
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map) return;
    const shown = (zones.data?.features ?? []).filter((z) => yellow || z.properties.zone_type !== 'yellow');
    setData(map, 'zones', { type: 'FeatureCollection', features: shown });
    // One label per zone, just inside its southern edge (ring zones share a centre).
    setData(map, 'zone-labels', {
      type: 'FeatureCollection',
      features: shown.map((z) => {
        const g = z.geometry as GeoJSON.Polygon | GeoJSON.MultiPolygon;
        const outer = g.type === 'Polygon' ? g.coordinates[0] : g.coordinates.flatMap((p) => p[0]);
        const south = outer.reduce((a, b) => (b[1] < a[1] ? b : a));
        return { type: 'Feature', properties: z.properties, geometry: { type: 'Point', coordinates: south } };
      }),
    });
  }, [ready, zones.data, yellow]);

  // Route check: two clicks ask the planner.
  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map) return;
    setData(map, 'plan', lines([]));
    route.reset();
    if (ends.length === 2) route.mutate(ends);
    else if (ends.length === 1) setData(map, 'plan', lines([[ends[0], ends[0]]]));
  }, [ends, ready]);

  // Flight paths. A changed path leaves a dashed trace and morphs to the new one.
  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map) return;
    const next = new Map(
      (flights.data?.items ?? []).filter((f) => f.route).map((f) => [f.id, f.route!.coordinates as number[][]]),
    );
    const changed = [...next].filter(([id, line]) => {
      const before = oldRoutes.current.get(id);
      return before && JSON.stringify(before) !== JSON.stringify(line);
    });
    if (changed.length) {
      setData(map, 'old', lines(changed.map(([id]) => oldRoutes.current.get(id)!)));
      const pairs = [...next].map(([id, line]) => [resample(oldRoutes.current.get(id) ?? line), resample(line)]);
      animate(600, (t) =>
        setData(map, 'routes', lines(pairs.map(([a, b]) => a.map((p, i) => [p[0] + (b[i][0] - p[0]) * t, p[1] + (b[i][1] - p[1]) * t])))),
      );
    } else setData(map, 'routes', lines([...next.values()]));
    oldRoutes.current = next;
  }, [ready, flights.data]);

  const start = () => {
    const now = new Date();
    drawing.current = true;
    setAffected(null);
    drawRef.current?.clear();
    drawRef.current?.setMode('polygon');
    setForm({ id: null, name: '', from: local(now.toISOString()), to: local(new Date(now.getTime() + 6 * 3600000).toISOString()), note: '', ring: null });
  };
  const temporary = (zones.data?.features ?? []).filter((z) => z.properties.zone_type === 'temporary');
  const plan = route.data;
  const names = new Map((zones.data?.features ?? []).map((z) => [z.id, z.properties.name]));
  const stats: [string, number | null | undefined, (n: number) => string][] = [
    ['Distance', plan?.distance_km, (n) => n.toFixed(1) + ' km'],
    ['Straight line', plan?.straight_km, (n) => n.toFixed(1) + ' km'],
    ['Detour', plan?.detour_pct, (n) => '+' + n.toFixed(1) + '%'],
    ['Flight', plan?.est_flight_min, (n) => n.toFixed(1) + ' min'],
  ];

  return (
    <div className="flex h-full min-w-0 flex-col text-sm text-d-text">
      <header className="flex flex-wrap items-center gap-3 px-5 py-3 xl:pr-64">
        <h1 className="font-head text-xl font-bold">Airspace</h1>
        <span className="rounded-full bg-d-packingBg px-2.5 py-1 text-xs font-bold text-d-packing">
          Approximate – verify on Digital Sky
        </span>
        <span className="text-xs text-d-muted">Simulated data</span>
        <div className="ml-auto flex gap-3">
          <button className={ghost} aria-pressed={yellow} onClick={() => setYellow(!yellow)}>
            Show yellow zones{yellow ? ' ✓' : ''}
          </button>
          <button className={primary} disabled={!ready || !!form} onClick={start}>+ Draw temporary zone</button>
        </div>
      </header>
      <div className="flex min-h-0 flex-1 flex-col border-t border-d-line lg:flex-row">
        <div className="relative min-h-[320px] flex-1">
          <div ref={box} className="absolute inset-0" />
          {zones.isLoading && <p role="status" className="absolute left-4 top-4 rounded-lg bg-d-panel p-3">Loading zones…</p>}
          {zones.isError && (
            <p role="alert" className="absolute left-4 top-4 rounded-lg bg-d-holdBg p-3 text-d-hold">
              Could not load zones. <button className="underline" onClick={() => zones.refetch()}>Try again</button>
            </p>
          )}
          <p className="absolute bottom-4 left-4 flex flex-wrap gap-3 rounded-[10px] border border-d-line bg-d-panel px-3 py-2 text-xs">
            <span><span className="text-d-hold">■</span> Red: no flying</span>
            <span><span className="text-d-packing">■</span> Yellow: permission needed</span>
            <span><span className="text-d-marigold">▨</span> Temporary</span>
            <span>Built-in zones are read-only</span>
          </p>
        </div>
        <aside className="w-full space-y-[14px] overflow-auto p-[14px] lg:w-[388px]">
          {form && (
            <motion.form
              className={panel + ' space-y-2.5'}
              initial={reduce ? false : { x: 24, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ duration: 0.25 }}
              onSubmit={(e) => {
                e.preventDefault();
                save.mutate(form);
              }}
            >
              <div className="flex items-center justify-between">
                <h2 className="font-head text-base font-bold">{form.id ? 'Edit temporary zone' : 'New temporary zone'}</h2>
                {!form.id && (
                  <span className="rounded-full bg-d-packingBg px-2.5 py-1 text-xs font-bold text-d-packing">
                    {form.ring ? 'Shape ready' : 'Drawing'}
                  </span>
                )}
              </div>
              {!form.ring && !form.id && <p className="text-xs text-d-muted">Click the map to add corners; click the first corner to close.</p>}
              <label className="block"><span className={label}>Name</span>
                <input required maxLength={80} className={field} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </label>
              <div className="grid grid-cols-2 gap-2">
                <label><span className={label}>Starts</span>
                  <input type="datetime-local" className={field} value={form.from} onChange={(e) => setForm({ ...form, from: e.target.value })} />
                </label>
                <label><span className={label}>Ends</span>
                  <input type="datetime-local" className={field} value={form.to} onChange={(e) => setForm({ ...form, to: e.target.value })} />
                </label>
              </div>
              <label className="block"><span className={label}>Note</span>
                <input maxLength={300} className={field} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} />
              </label>
              {save.error && <p role="alert" className="text-d-hold">{save.error.message}</p>}
              <div className="grid grid-cols-2 gap-2">
                <button type="button" className={ghost} onClick={close}>Cancel</button>
                <button className={primary} disabled={save.isPending || (!form.id && !form.ring)}>
                  {save.isPending ? 'Saving…' : 'Save zone'}
                </button>
              </div>
            </motion.form>
          )}

          {affected && (
            <motion.div
              role="status"
              className="rounded-[10px] bg-d-placedBg px-3 py-2.5 text-[13px]"
              initial={reduce ? false : { x: 24, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ duration: 0.25 }}
            >
              <b>{affected.length} flight{affected.length === 1 ? '' : 's'} affected{affected.length ? ':' : '.'}</b>
              {affected.map((a) => (
                <span key={a.flight_id} className="block">
                  {a.drone_name}{' '}
                  {a.action === 'rerouted' && `re-routed, +${a.added_km} km, +${a.added_min} min`}
                  {a.action === 'returning' && 'has no safe way through and is returning to the hub'}
                  {a.action === 'returning_home' && 'is already flying home'}
                  {a.action === 'recheck_at_takeoff' && 'will be re-planned at take-off'}
                </span>
              ))}
            </motion.div>
          )}

          <section className={panel}>
            <h2 className="mb-1 font-head text-base font-bold">Route check</h2>
            <p className="text-xs text-d-muted">
              {ends.length === 1 ? 'Now click the destination' : 'Click two points on the map'}
            </p>
            {route.isPending && <p role="status" className="mt-2">Planning…</p>}
            {route.error && <p role="alert" className="mt-2 text-d-hold">{route.error.message}</p>}
            {plan && !plan.feasible && (
              <p role="alert" className="mt-2 text-d-hold">No route: {(plan.reason ?? '').replaceAll('_', ' ').toLowerCase()}</p>
            )}
            {plan?.distance_km != null && (
              <>
                <dl className="mt-2 grid grid-cols-2 gap-2">
                  {stats.map(([name, value, format], i) => (
                    <motion.div
                      key={name + plan.distance_km}
                      className="rounded-lg bg-d-raised px-2.5 py-2"
                      initial={reduce ? false : { opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: reduce ? 0 : i * 0.06 }}
                    >
                      <dt className="text-[11px] text-d-muted">{name}</dt>
                      <dd className="text-base font-bold tabular-nums">
                        <CountUp to={value ?? 0} startAt={0} duration={400} format={format} />
                      </dd>
                    </motion.div>
                  ))}
                </dl>
                <p className="mt-2 text-xs text-d-muted">
                  {plan.zones_avoided.length ? 'Avoids: ' + plan.zones_avoided.map((id) => names.get(id) ?? id).join(', ') + '. ' : ''}
                  Energy {plan.energy_wh} Wh
                </p>
              </>
            )}
          </section>

          <section className={panel}>
            <h2 className="font-head text-base font-bold">Temporary zones</h2>
            {zones.data && !temporary.length && <Empty compact scene="drone-top" title="No temporary zones" body="Draw one when an area closes." />}
            {remove.error && <p role="alert" className="text-d-hold">{remove.error.message}</p>}
            <ul className="divide-y divide-d-line">
              {temporary.map((z) => (
                <li key={z.id} className="flex flex-wrap items-center gap-2 py-1.5 text-[13px]">
                  <span className="flex-1">{z.properties.name}</span>
                  <span className="text-d-muted">{when(z)}</span>
                  <button
                    className="min-h-12 px-2 text-d-link"
                    onClick={() => setForm({ id: z.id, name: z.properties.name, from: local(z.properties.active_from), to: local(z.properties.active_to), note: z.properties.note ?? '', ring: null })}
                  >
                    Edit
                  </button>
                  <button
                    className="min-h-12 px-2 text-d-hold"
                    disabled={remove.isPending}
                    onClick={() => (confirm === z.id ? remove.mutate(z.id) : setConfirm(z.id))}
                  >
                    {confirm === z.id ? 'Confirm delete' : 'Delete'}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>
    </div>
  );
}
