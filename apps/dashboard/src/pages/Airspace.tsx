// S7-FE-01 · S7x-03: no-fly zones, temporary zone editor, route check. Motion S7-M7, S7-M8.
import { useEffect, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { TerraDraw, TerraDrawPolygonMode } from 'terra-draw';
import { TerraDrawMapLibreGLAdapter } from 'terra-draw-maplibre-gl-adapter';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { tokens } from '@skydrop/shared';
import { api } from '../lib/auth';
import { getFleetFlights } from '../lib/ops';
import { CountUp } from '../motion/CountUp';
import { prefersReduced } from '../motion';
import { AirField, AirList, AirspaceView, AirTitle, Compare, DayLine, LOCK, type AirMode } from '../components/design/S7x03';
import { Icon } from '../components/design/Svg';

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

const local = (iso: string | null) =>
  iso ? new Date(Date.parse(iso) - new Date(iso).getTimezoneOffset() * 60000).toISOString().slice(0, 16) : '';
const hhmm = (iso: string) => new Date(iso).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false });

function when(z: Zone) {
  const { active_from: from, active_to: to } = z.properties;
  if (!to) return 'no end time';
  const sameDay = from && new Date(from).toDateString() === new Date(to).toDateString();
  return sameDay ? `${hhmm(from!)}–${hhmm(to)}` : 'until ' + new Date(to).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
}

/** Hours since midnight, cut to today. */
const hour = (iso: string | null, open: number) => {
  if (!iso) return open;
  return Math.max(0, Math.min(24, (Date.parse(iso) - new Date().setHours(0, 0, 0, 0)) / 3600000));
};
const clock = (d: Date) => d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
const outcome = (a: Affected) =>
  ({
    rerouted: `${a.drone_name} planned its own way around, +${a.added_km} km and +${a.added_min} min.`,
    returning: `${a.drone_name} has no safe way through and is returning to the hub.`,
    returning_home: `${a.drone_name} is already flying home.`,
    recheck_at_takeoff: `${a.drone_name} plans again at take-off.`,
  })[a.action];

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
  const box = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const drawRef = useRef<TerraDraw | null>(null);
  const drawing = useRef(false);
  const checking = useRef(false);
  const picked = useRef<number[][]>([]);
  const oldRoutes = useRef(new Map<string, number[][]>());
  const [ready, setReady] = useState(false);
  const [yellow, setYellow] = useState(true);
  const [form, setForm] = useState<Form | null>(null);
  const [ends, setEnds] = useState<number[][]>([]);
  const [saved, setSaved] = useState<{ name: string; at: string; affected: Affected[] } | null>(null);
  const [confirm, setConfirm] = useState(false);
  const [mode, setMode] = useState<AirMode>('look');
  const [legend, setLegend] = useState(false);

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
    setConfirm(false);
    save.reset();
    remove.reset();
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
    onSuccess: (result, f) => {
      close();
      setMode('look');
      setSaved({ name: f.name, at: clock(new Date()), affected: result.affected ?? [] });
      void client.invalidateQueries({ queryKey: ['zones'] });
      void client.invalidateQueries({ queryKey: ['flights'] });
    },
  });
  const remove = useMutation({
    mutationFn: (id: string) => api.request('/api/v1/ops/airspace/zones/' + id, { method: 'DELETE' }),
    onSuccess: () => {
      close();
      setMode('look');
      void client.invalidateQueries({ queryKey: ['zones'] });
    },
  });

  useEffect(() => {
    if (!box.current) return;
    const map = new maplibregl.Map({ container: box.current, style: STYLE, center: [72.575, 23.04], zoom: 11.6 });
    mapRef.current = map;
    map.on('load', () => {
      const empty = { type: 'geojson' as const, data: lines([]) };
      map.addLayer({ id: 'night-tint', type: 'background', paint: { 'background-color': '#102643', 'background-opacity': 0.42 } });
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
      if (!checking.current) return;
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
    drawRef.current?.clear();
    drawRef.current?.setMode('polygon');
    setForm({ id: null, name: '', from: local(now.toISOString()), to: local(new Date(now.getTime() + 6 * 3600000).toISOString()), note: '', ring: null });
  };
  const temporary = (zones.data?.features ?? []).filter((z) => z.properties.zone_type === 'temporary');
  const plan = route.data;
  const names = new Map((zones.data?.features ?? []).map((z) => [z.id, z.properties.name]));
  const fixed = (zones.data?.features ?? []).filter((z) => z.properties.zone_type !== 'temporary');
  const change = (next: AirMode) => {
    close();
    setSaved(null);
    setEnds((picked.current = []));
    checking.current = next === 'check';
    setMode(next);
    if (next === 'draw') start();
  };
  const edit = (z: Zone) => {
    change('look');
    setForm({ id: z.id, name: z.properties.name, from: local(z.properties.active_from), to: local(z.properties.active_to), note: z.properties.note ?? '', ring: null });
  };
  const now = new Date();
  const count = (n: number | null | undefined, format: (v: number) => string) => <CountUp to={n ?? 0} startAt={0} duration={400} format={format} />;

  const others = temporary.filter((z) => z.id !== form?.id);
  const lists = (
    <>
      <AirList title={form ? 'Other temporary zones' : 'Temporary zones'}>
        {others.map((z) => (
          <li key={z.id}>
            <button type="button" onClick={() => edit(z)}>
              {z.properties.name}
              <span className="dm n whitespace-nowrap">{when(z)}</span>
            </button>
          </li>
        ))}
        {zones.data && !others.length && (
          <li>
            <div className="dm">None. Draw one when an area closes.</div>
          </li>
        )}
      </AirList>
      {fixed.length > 0 && (
        <AirList title="Fixed zones" top={26}>
          {fixed.map((z) => (
            <li key={z.id}>
              <div>
                <span className="flex items-center gap-2">
                  <Icon d={LOCK} size={16} color="#9FB0C7" />
                  {z.properties.name}
                </span>
              </div>
            </li>
          ))}
          <li>
            <div className="dm">These cannot be edited.</div>
          </li>
        </AirList>
      )}
    </>
  );

  return (
    <AirspaceView
      mode={mode}
      onMode={change}
      ready={ready}
      legend={legend}
      onLegend={() => setLegend(!legend)}
      yellow={yellow}
      onYellow={() => setYellow(!yellow)}
      map={
        <>
          <div ref={box} style={{ position: 'absolute', inset: 0 }} />
          {zones.isLoading && (
            <p role="status" className="absolute" style={{ left: 24, top: 96, padding: '10px 14px', borderRadius: 10, background: '#111C2E' }}>
              Loading zones…
            </p>
          )}
          {zones.isError && (
            <p role="alert" className="bad absolute" style={{ left: 24, top: 96, padding: '10px 14px', borderRadius: 10, background: '#111C2E' }}>
              The zones could not be loaded. Do not plan from this map.{' '}
              <button className="lk" onClick={() => void zones.refetch()}>
                Try again
              </button>
            </p>
          )}
        </>
      }
      strip={
        <DayLine
          date={now.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}
          now={{ at: now.getHours() + now.getMinutes() / 60, label: clock(now) + ' now' }}
          zones={temporary
            .map((z) => ({ name: z.properties.name, from: hour(z.properties.active_from, 0), to: hour(z.properties.active_to, 24), chosen: z.id === form?.id }))
            .filter((z) => z.to > z.from)}
        />
      }
      side={
        form ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              save.mutate(form);
            }}
          >
            <AirTitle title={form.id ? form.name || 'Temporary zone' : 'New temporary zone'}>
              <p role="status">
                {form.id ? 'Drones plan around this zone while it is active.' : form.ring ? 'The shape is ready. Give it a name and a time.' : 'Click the map to add corners. Click the first corner to close the shape.'}
              </p>
            </AirTitle>
            <div className="grid gap-3" style={{ marginTop: 22 }}>
              <AirField label="Name">
                <input required maxLength={80} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </AirField>
              <AirField label="Starts">
                <input type="datetime-local" value={form.from} onChange={(e) => setForm({ ...form, from: e.target.value })} />
              </AirField>
              <AirField label="Ends">
                <input type="datetime-local" value={form.to} min={form.from || undefined} onChange={(e) => setForm({ ...form, to: e.target.value })} />
              </AirField>
              <AirField label="Note">
                <input maxLength={300} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} />
              </AirField>
            </div>
            {(save.error ?? remove.error) && (
              <p role="alert" className="bad" style={{ marginTop: 12 }}>
                {(save.error ?? remove.error)?.message}
              </p>
            )}
            <button className="mb w-full" style={{ marginTop: 18 }} disabled={save.isPending || (!form.id && !form.ring)}>
              {save.isPending ? 'Saving…' : 'Save zone'}
            </button>
            <div className="flex justify-between" style={{ marginTop: 14 }}>
              <button type="button" className="lk" style={{ height: 32 }} onClick={() => change('look')}>
                Cancel
              </button>
              {form.id && (
                <button type="button" className="s" style={{ height: 32, color: '#FF8F92' }} disabled={remove.isPending} onClick={() => (confirm ? remove.mutate(form.id!) : setConfirm(true))}>
                  {remove.isPending ? 'Removing…' : confirm ? 'Remove it now' : 'Remove zone'}
                </button>
              )}
            </div>
            {lists}
          </form>
        ) : mode === 'check' ? (
          <div aria-live="polite">
            <AirTitle title={plan?.distance_km != null ? 'A drone can fly this' : plan && !plan.feasible ? 'No safe route here' : 'Check a route'}>
              {route.isPending
                ? 'Planning…'
                : plan && !plan.feasible
                  ? `${(plan.reason ?? 'no route found').replaceAll('_', ' ').toLowerCase()}. Click two other points.`
                  : plan?.distance_km != null
                    ? plan.zones_avoided.length
                      ? `It flies around ${plan.zones_avoided.map((id) => names.get(id) ?? id).join(', ')}.`
                      : 'The straight line needs no detour. Yellow zones still need permission.'
                    : ends.length === 1
                      ? 'Now click where it lands.'
                      : 'Click where the drone starts, then where it lands.'}
            </AirTitle>
            {route.error && (
              <p role="alert" className="bad" style={{ marginTop: 12 }}>
                {route.error.message}
              </p>
            )}
            {plan?.distance_km != null && (
              <Compare
                rows={[
                  { label: 'Distance', now: count(plan.distance_km, (n) => n.toFixed(1) + ' km') },
                  { label: 'Straight line', now: count(plan.straight_km, (n) => n.toFixed(1) + ' km') },
                  { label: 'Longer than straight', now: count(plan.detour_pct, (n) => n.toFixed(1) + '%') },
                  { label: 'Flight time', now: count(plan.est_flight_min, (n) => n.toFixed(1) + ' min') },
                  { label: 'Energy', now: count(plan.energy_wh, (n) => Math.round(n) + ' Wh') },
                ]}
              />
            )}
            {lists}
          </div>
        ) : (
          <div>
            <div role="status">
              {saved ? (
                <AirTitle title={saved.name}>
                  Saved at {saved.at}. {saved.affected.length ? saved.affected.map(outcome).join(' ') : 'No flight had to change.'}
                </AirTitle>
              ) : (
                <AirTitle title={zones.isError ? 'Zones not loaded' : !zones.data ? 'Loading zones…' : temporary.length ? `${temporary.length} temporary ${temporary.length === 1 ? 'zone' : 'zones'}` : 'No temporary zones'}>
                  Choose a zone to change its time, or draw a new one.
                </AirTitle>
              )}
            </div>
            {lists}
          </div>
        )
      }
    />
  );
}
