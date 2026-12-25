// S8-FE-02 · S8x-02: hub planner.
import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { cellToBoundary, cellToLatLng, greatCircleDistance } from 'h3-js';
import { HEAT, PlannerView, Steps } from '../../components/design/S8x02';
import { api } from '../../lib/auth';
import { projector } from './ui';

export interface PlanInput { k: number; range_km: number; exclude_yellow: boolean; keep_existing_hubs: boolean }
export interface PlanHub { rank: number; center: { lat: number; lng: number }; existing_hub_id: string | null; area_name: string }
export interface Plan {
  hubs: PlanHub[];
  existing_hubs: { id: string; name: string; lat: number; lng: number }[];
  cells: { h3: string; orders_per_day: number }[];
  zones: { zone_type: string; geometry: { type: string; coordinates: unknown } }[];
  coverage_pct: number;
  avg_flight_min: number;
  current: { coverage_pct: number; avg_flight_min: number };
  uncovered_top_cells: { h3: string; orders_per_day: number; area_name?: string }[];
  solve_time_ms: number;
}

const W = 1016, H = 704;
type Point = [lng: number, lat: number];
const hex = (cx: number, cy: number, r: number) =>
  Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 3) * i - Math.PI / 2;
    return `${i ? 'L' : 'M'}${cx + r * Math.cos(a)} ${cy + r * Math.sin(a)}`;
  }).join('') + 'Z';

function outlines(geometry: Plan['zones'][number]['geometry']): Point[][] {
  const c = geometry.coordinates as Point[][] | Point[][][];
  return geometry.type === 'MultiPolygon' ? (c as Point[][][]).map((p) => p[0]) : [(c as Point[][])[0]];
}
const inside = ([x, y]: Point, ring: Point[]) =>
  ring.reduce((hit, [x1, y1], i) => {
    const [x2, y2] = ring[(i || ring.length) - 1];
    return y1 > y !== y2 > y && x < ((x2 - x1) * (y - y1)) / (y2 - y1) + x1 ? !hit : hit;
  }, false);

/** Same rule as the planner: within range, and the straight line stays out of the red zones. */
export function reached(cell: Point, hubs: Point[], rangeKm: number, red: Point[][]) {
  return hubs.some(
    (h) =>
      greatCircleDistance([h[1], h[0]], [cell[1], cell[0]], 'km') <= rangeKm &&
      !Array.from({ length: 21 }, (_, i): Point => [h[0] + ((cell[0] - h[0]) * i) / 20, h[1] + ((cell[1] - h[1]) * i) / 20]).some((p) => red.some((r) => inside(p, r))),
  );
}
const heat = (orders: number, top: number) => HEAT[Math.min(4, Math.floor((orders / top) * 5))];

function PlannerMap({ plan, rangeKm, shows }: { plan: Plan; rangeKm: number; shows: 'today' | 'plan' }) {
  const rings = plan.cells.map((c) => cellToBoundary(c.h3, true) as Point[]);
  const red = plan.zones.filter((z) => z.zone_type === 'red').flatMap((z) => outlines(z.geometry));
  const yellow = plan.zones.filter((z) => z.zone_type === 'yellow').flatMap((z) => outlines(z.geometry));
  const old = plan.existing_hubs.map((h) => ({ name: h.name, at: [h.lng, h.lat] as Point }));
  const fresh = plan.hubs.filter((h) => !h.existing_hub_id).map((h) => ({ name: h.area_name, at: [h.center.lng, h.center.lat] as Point }));
  // Without "keep existing hubs" the plan may drop one, so its reach comes from the plan's own list.
  const planned = plan.hubs.map((h): Point => [h.center.lng, h.center.lat]);
  const hubs = shows === 'plan' ? planned : old.map((h) => h.at);
  const reach = rangeKm / 111.32; // degrees of latitude, so whole circles stay in view
  const { xy, pxPerKm } = projector([...rings.flat(), ...[...planned, ...old.map((h) => h.at)].flatMap(([lng, lat]): Point[] => [[lng, lat - reach], [lng, lat + reach]])], W, H, 24);
  const path = (ring: Point[]) => ring.map((p, i) => `${i ? 'L' : 'M'}${xy(p).join(' ')}`).join('') + 'Z';
  const top = Math.max(...plan.cells.map((c) => c.orders_per_day), 1);
  const radius = rangeKm * pxPerKm;
  const label = { textAnchor: 'middle', stroke: '#0C1626', strokeWidth: 4, strokeLinejoin: 'round', paintOrder: 'stroke' } as const;
  const ringsOf = (id: string, at: Point[], line: object) => (
    <>
      <mask id={id} maskUnits="userSpaceOnUse" x="-2000" y="-2000" width="6000" height="6000">
        <rect x="-2000" y="-2000" width="6000" height="6000" fill="#fff" />
        {at.map((p, i) => <circle key={i} cx={xy(p)[0]} cy={xy(p)[1]} r={radius} fill="#000" />)}
      </mask>
      <g mask={`url(#${id})`}>{at.map((p, i) => <circle key={i} cx={xy(p)[0]} cy={xy(p)[1]} r={radius} fill="none" stroke="#DCE8FB" {...line} />)}</g>
    </>
  );
  return (
    <svg data-testid="map" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid meet" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', background: '#0C1626' }} role="img"
      aria-label={`Demand map with ${plan.existing_hubs.length} current and ${fresh.length} new hubs. Orange cells are demand no hub can reach${shows === 'plan' ? ' with this plan' : ' today'}.`}>
      {plan.cells.map((c, i) => {
        const [lat, lng] = cellToLatLng(c.h3);
        const covered = reached([lng, lat], hubs, rangeKm, red);
        return (
          <path key={c.h3} d={path(rings[i])} stroke="#0C1626" strokeWidth="2" fill={covered ? '#8FB2E8' : heat(c.orders_per_day, top)} fillOpacity={covered ? 0.06 + 0.14 * (c.orders_per_day / top) : 0.92}>
            <title>{`${c.orders_per_day.toFixed(1)} orders a day${covered ? '' : ', not covered'}`}</title>
          </path>
        );
      })}
      {yellow.map((ring, i) => <path key={i} d={path(ring)} fill="none" stroke="#C99A3E" strokeWidth="1.2" strokeDasharray="2 6" />)}
      {red.map((ring, i) => {
        const [x, y] = [0, 1].map((n) => ring.reduce((sum, p) => sum + xy(p)[n], 0) / ring.length);
        return (
          <g key={i}>
            <path d={path(ring)} fill="#FF6B6E" fillOpacity=".06" stroke="#FF6B6E" strokeWidth="1.5" />
            <text x={x} y={y} fontSize="13" fontWeight="600" fill="#FFB3B5" {...label}>No flying</text>
          </g>
        );
      })}
      {shows === 'plan' && ringsOf('plan-reach', planned, { strokeWidth: 5 })}
      <g opacity={shows === 'plan' ? 0.5 : 1}>{ringsOf('today-reach', old.map((h) => h.at), shows === 'plan' ? { strokeWidth: 2.4, strokeDasharray: '3 7' } : { strokeWidth: 5 })}</g>
      {old.map(({ name, at }) => {
        const [x, y] = xy(at);
        return (
          <g key={name}>
            <path d={hex(x, y, 11)} fill="#fff" stroke="#0A1320" strokeWidth="2.5" strokeLinejoin="round" />
            <text x={x} y={y + 31} fontSize="14" fontWeight="600" fill="#fff" {...label}>{name}</text>
          </g>
        );
      })}
      {shows === 'plan' && fresh.map(({ name, at }) => {
        const [x, y] = xy(at);
        return (
          <g key={at.join()}>
            <path d={hex(x, y, 15)} fill="#0A1320" stroke="#5B9BFF" strokeWidth="2.5" strokeLinejoin="round" />
            <path d={`M${x - 5} ${y}h10M${x} ${y - 5}v10`} stroke="#5B9BFF" strokeWidth="2.5" strokeLinecap="round" />
            <text x={x} y={y + 36} fontSize="14" fontWeight="700" fill="#CFE0FF" {...label}>{name}, new</text>
          </g>
        );
      })}
    </svg>
  );
}

export interface HubPlannerViewProps {
  input: PlanInput;
  onInput: (i: PlanInput) => void;
  onRun: (i: PlanInput) => void;
  running?: boolean;
  plan?: Plan;
  /** The settings the shown plan was worked out with. */
  ran?: PlanInput;
  /** Coverage by number of hubs, for these settings. */
  done?: Record<number, number>;
  error?: Error | null;
}
const list = (names: string[]) => (names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : names[0]);

export function HubPlannerView({ input, onInput, onRun, running, plan, ran = input, done = {}, error }: HubPlannerViewProps) {
  const [shows, setShows] = useState<'today' | 'plan'>('plan');
  const set = (patch: Partial<PlanInput>) => onInput({ ...input, ...patch });
  const total = plan?.cells.reduce((sum, c) => sum + c.orders_per_day, 0) ?? 0;
  const fresh = plan?.hubs.filter((h) => !h.existing_hub_id) ?? [];
  const top = Math.max(...(plan?.cells.map((c) => c.orders_per_day) ?? []), 1);
  const share = (pct: number) => String(Math.round((total * pct) / 100));
  const n = plan?.hubs.length ?? input.k;
  const steps = plan ? { [plan.existing_hubs.length]: plan.current.coverage_pct, ...done, [ran.k]: plan.coverage_pct } : done;
  return (
    <PlannerView
      text="Approximate map, from recent orders"
      map={
        plan ? (
          <PlannerMap plan={plan} rangeKm={ran.range_km} shows={shows} />
        ) : (
          <p className="dm absolute inset-0 grid place-items-center text-center" style={{ fontSize: 15 }}>
            {running ? 'Working out the best places…' : 'Choose how many hubs below, then run the plan to see where they should go.'}
          </p>
        )
      }
      legend={!!plan}
      shows={shows}
      onShows={plan && setShows}
      steps={<Steps done={steps} today={plan?.existing_hubs.length} chosen={input.k} busy={running} onChoose={(k) => { set({ k }); onRun({ ...input, k }); }} />}
      lead={plan ? `With ${n} ${n === 1 ? 'hub' : 'hubs'} we reach` : 'Plan'}
      figure={plan && `${Math.round(plan.coverage_pct)}%`}
      sentence={
        <>
          {plan ? `of ${Math.round(total)} orders a day. ${fresh.length ? `${fresh.length} new ${fresh.length === 1 ? 'hub' : 'hubs'}, in ${list(fresh.map((h) => h.area_name))}.` : 'No new hub.'}` : `Where should ${input.k} ${input.k === 1 ? 'hub' : 'hubs'} go to reach the most orders?`}
          {error && (
            <p role="alert" className="bad" style={{ marginTop: 8, fontSize: 14 }}>
              {error.message}
            </p>
          )}
        </>
      }
      rows={
        plan
          ? [
              ['Hubs', String(plan.existing_hubs.length), n],
              ['Orders reached a day', share(plan.current.coverage_pct), share(plan.coverage_pct)],
              ['Average flight', `${plan.current.avg_flight_min} min`, `${plan.avg_flight_min} min`],
            ]
          : []
      }
      uncovered={plan?.uncovered_top_cells.slice(0, 4).map((c) => ({ id: c.h3, name: c.area_name ?? `Cell ${c.h3.slice(0, 7)}`, colour: heat(c.orders_per_day, top), orders: `${c.orders_per_day} a day` }))}
      keep={input.keep_existing_hubs}
      onKeep={() => set({ keep_existing_hubs: !input.keep_existing_hubs })}
      yellow={input.exclude_yellow}
      onYellow={() => set({ exclude_yellow: !input.exclude_yellow })}
      range={
        <select value={input.range_km} onChange={(e) => set({ range_km: Number(e.target.value) })}>
          {[2, 3, 4, 5, 6, 8, 10].map((r) => <option key={r} value={r}>{r} km</option>)}
        </select>
      }
      run={{ label: running ? 'Working…' : plan ? 'Run plan again' : 'Run plan', busy: running, onRun: () => onRun(input) }}
      note={`${plan ? `Last run took ${(plan.solve_time_ms / 1000).toFixed(1)} s. ` : ''}New hubs are never placed inside a red zone.`}
    />
  );
}

const settings = ({ range_km, exclude_yellow, keep_existing_hubs }: PlanInput) => [range_km, exclude_yellow, keep_existing_hubs].join();

export function HubPlanner() {
  const [input, setInput] = useState<PlanInput>({ k: 4, range_km: 5, exclude_yellow: true, keep_existing_hubs: true });
  const [done, setDone] = useState<{ for: string; pct: Record<number, number> }>({ for: '', pct: {} });
  const run = useMutation({
    mutationFn: (body: PlanInput) => api.request<Plan>('/api/v1/insights/hub-plan', { method: 'POST', body }).then((plan) => ({ plan, ran: body })),
    // Other settings give other numbers, so only runs with the same settings share the chart.
    onSuccess: ({ plan, ran }) =>
      setDone((d) => ({ for: settings(ran), pct: { ...(d.for === settings(ran) ? d.pct : {}), [ran.k]: plan.coverage_pct } })),
  });
  const [last, setLast] = useState<{ plan: Plan; ran: PlanInput }>();
  return (
    <HubPlannerView
      input={input}
      onInput={setInput}
      onRun={(i) => run.mutate(i, { onSuccess: setLast })}
      running={run.isPending}
      plan={last?.plan}
      ran={last?.ran}
      done={done.pct}
      error={run.error}
    />
  );
}
