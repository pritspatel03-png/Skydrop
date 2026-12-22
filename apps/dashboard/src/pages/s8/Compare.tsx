// S8-FE-01 · S8x-01: drone vs bike.
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, useAuth } from '../../lib/auth';
import { getFleetDrones, getNearbyDropPoints } from '../../lib/ops';
import { CountUp } from '../../motion/CountUp';
import { prefersReduced } from '../../motion';
import { PageHeader, Status, panel, field, chip, pill, projector } from './ui';
import { Empty } from '../../components/Scene';

export interface Assumptions {
  version: number;
  drone_cost_per_km_inr: number;
  drone_fixed_cost_per_flight_inr: number;
  operator_cost_per_hour_inr: number;
  drones_per_operator: number;
  bike_cost_per_delivery_inr: number;
  bike_cost_per_km_inr: number;
  bike_co2_g_per_km: number;
  drone_co2_g_per_km: number;
  traffic_factor_by_hour: Record<string, number>;
}
interface Leg { eta_min: number; distance_km: number; cost_inr: number; co2_g: number }
export interface Trip { drone: Leg; bike: Leg; savings: { minutes: number; cost_inr: number; co2_g: number } }
export interface Summary {
  orders: number;
  assumptions_version: number;
  avg: { drone_min: number; bike_min: number; drone_cost_inr: number; bike_cost_inr: number; drone_co2_g: number; bike_co2_g: number };
  share_faster_pct: number;
  sample_trip: (Trip & {
    hub_name: string; drop_name: string; hour: number; traffic_factor: number; bike_source: string;
    drone_route: { coordinates: [number, number][] }; bike_route: { coordinates: [number, number][] };
  }) | null;
}

const RACE_MS = 600; // S8-M1: drone line; the bike line takes 1,400 ms
const FIELDS: [keyof Assumptions, string][] = [
  ['drone_cost_per_km_inr', 'Drone cost per km (₹)'],
  ['drone_fixed_cost_per_flight_inr', 'Drone fixed cost per flight (₹)'],
  ['operator_cost_per_hour_inr', 'Operator cost per hour (₹)'],
  ['drones_per_operator', 'Drones per operator'],
  ['bike_cost_per_delivery_inr', 'Bike cost per delivery (₹)'],
  ['bike_cost_per_km_inr', 'Bike cost per km (₹)'],
  ['bike_co2_g_per_km', 'Bike CO₂ g/km'],
  ['drone_co2_g_per_km', 'Drone CO₂ g/km'],
];

/** A number that counts up after the race, then rolls and flashes when recalculated. */
function Value({ to, digits = 0 }: { to: number; digits?: number }) {
  const [started, setStarted] = useState(() => prefersReduced());
  const ref = useRef<HTMLSpanElement>(null);
  const first = useRef(to);
  useEffect(() => {
    const t = setTimeout(() => setStarted(true), RACE_MS);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => {
    if (to === first.current) return;
    first.current = to;
    if (prefersReduced()) return;
    ref.current?.animate?.([{ backgroundColor: '#13233D' }, { backgroundColor: 'transparent' }], { duration: 900 });
  }, [to]);
  return (
    <span ref={ref} className="rounded">
      <CountUp to={started ? to : 0} startAt={prefersReduced() ? to : 0} format={(n) => n.toFixed(digits)} />
    </span>
  );
}

function StatPair({ label, drone, bike, unit, prefix = '', digits = 0, note }: {
  label: string; drone: number; bike: number; unit?: string; prefix?: string; digits?: number; note: string;
}) {
  const side = (name: string, mark: string, colour: string, value: number, tone: string) => (
    <div>
      <p className={`text-xs font-bold ${colour}`}><span aria-hidden>{mark}</span> {name}</p>
      <p className={`text-[26px] font-extrabold leading-tight ${tone}`}>
        {prefix}<Value to={value} digits={digits} />
        {unit && <span className="ml-1.5 text-sm text-d-muted">{unit}</span>}
      </p>
    </div>
  );
  return (
    <section aria-label={label} className={`${panel} p-3.5`}>
      <h2 className="text-[13px] text-d-muted">{label}</h2>
      <div className="mt-2 grid grid-cols-2">
        {side('Drone', '◆', 'text-d-flight', drone, 'text-d-text')}
        {side('Bike', '●', 'text-d-packing', bike, 'text-d-muted')}
      </div>
      <p className="mt-1 text-xs text-d-delivered">{note}</p>
    </section>
  );
}

/** "18% cheaper" when the drone wins, "18% dearer" when it does not. */
export function gap(drone: number, bike: number, less: string, more: string) {
  if (!bike) return 'No bike figure to compare';
  const pct = Math.round((Math.abs(bike - drone) / bike) * 100);
  return `${pct}% ${drone <= bike ? less : more}`;
}

function RaceMap({ trip }: { trip: NonNullable<Summary['sample_trip']> }) {
  const W = 788, H = 462;
  const drone = trip.drone_route.coordinates, bike = trip.bike_route.coordinates;
  const { xy } = projector([...drone, ...bike], W, H, 70);
  const d = (line: [number, number][]) => line.map((p, i) => `${i ? 'L' : 'M'}${xy(p).join(' ')}`).join(' ');
  const droneRef = useRef<SVGPathElement>(null);
  const clipRef = useRef<SVGPathElement>(null);
  useLayoutEffect(() => {
    if (prefersReduced()) return;
    // The dashed bike line is revealed through a solid mask, so both can "draw".
    for (const [el, duration] of [[droneRef.current, RACE_MS], [clipRef.current, 1400]] as const) {
      if (!el?.animate) continue;
      el.animate([{ strokeDasharray: '1 1', strokeDashoffset: 1 }, { strokeDasharray: '1 1', strokeDashoffset: 0 }], { duration, easing: 'ease-out' });
    }
  }, [trip]);
  const [hx, hy] = xy(drone[0]);
  const [dx, dy] = xy(drone[drone.length - 1]);
  // Label the bend farthest from the drone's label, so the two never sit on top of each other.
  const apart = (p: [number, number]) => Math.hypot(p[0] - (hx + dx) / 2, p[1] - (hy + dy) / 2);
  const bend = bike.slice(1, -1).map(xy).sort((a, b) => apart(b) - apart(a))[0] ?? [(hx + dx) / 2, (hy + dy) / 2 - 24];
  return (
    <svg data-testid="map" viewBox={`0 0 ${W} ${H}`} className="block w-full rounded-b-xl bg-d-bg" role="img"
      aria-label={`Drone ${trip.drone.distance_km} km in ${trip.drone.eta_min} min, bike ${trip.bike.distance_km} km in ${trip.bike.eta_min} min`}>
      <mask id="bike-reveal" maskUnits="userSpaceOnUse" x="0" y="0" width={W} height={H}>
        <path ref={clipRef} d={d(bike)} pathLength={1} fill="none" stroke="#fff" strokeWidth="10" />
      </mask>
      <path d={d(bike)} mask="url(#bike-reveal)" fill="none" className="stroke-d-packing" strokeWidth="4" strokeDasharray="9 6" />
      <path ref={droneRef} d={d(drone)} pathLength={1} fill="none" className="stroke-d-flight" strokeWidth="4" />
      <path d={`M${hx - 11} ${hy - 6}L${hx} ${hy - 12}L${hx + 11} ${hy - 6}V${hy + 6}L${hx} ${hy + 12}L${hx - 11} ${hy + 6}Z`} className="fill-d-text" />
      <rect x={dx - 11} y={dy - 11} width="22" height="22" rx="5" className="fill-d-delivered" />
      <text x={(hx + dx) / 2 + 14} y={(hy + dy) / 2 + 4} className="fill-d-text text-[13px] font-bold">
        Drone {trip.drone.distance_km} km · {Math.round(trip.drone.eta_min)} min
      </text>
      <text x={Math.min(W - 90, Math.max(90, bend[0]))} y={bend[1] - 10} textAnchor="middle" className="fill-d-packing text-[13px] font-bold">
        Bike {trip.bike.distance_km} km · {Math.round(trip.bike.eta_min)} min
      </text>
    </svg>
  );
}

function AssumptionsPanel({ saved, canEdit, saving, error, onSave }: {
  saved: Assumptions; canEdit: boolean; saving: boolean; error?: string; onSave: (a: Assumptions) => void;
}) {
  const [draft, setDraft] = useState<Record<string, string>>({});
  useEffect(() => setDraft({}), [saved.version]);
  return (
    <form
      className={`${panel} p-3.5`}
      onSubmit={(e) => {
        e.preventDefault();
        const next = { ...saved };
        for (const [key, value] of Object.entries(draft)) (next as unknown as Record<string, number>)[key] = Number(value);
        onSave(next);
      }}
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <h2 className="font-head text-base font-bold">Assumptions (always shown)</h2>
        <button type="submit" disabled={!canEdit || saving} title={canEdit ? undefined : 'Only an admin can change these'}
          className="h-9 rounded-full bg-d-marigold px-3.5 text-[13px] font-bold text-ink">
          {saving ? 'Recalculating…' : 'Recalculate'}
        </button>
      </div>
      {FIELDS.map(([key, label]) => (
        <label key={key} className="flex h-[42px] items-center justify-between gap-3 text-[13px]">
          {label}
          <input type="number" min="0" step="any" required readOnly={!canEdit}
            value={draft[key] ?? String(saved[key])}
            onChange={(e) => setDraft({ ...draft, [key]: e.target.value })}
            className="h-[34px] w-24 rounded-lg border border-d-line bg-d-raised px-2.5 text-right font-semibold" />
        </label>
      ))}
      {error && <p role="alert" className="mt-2 text-xs text-d-errorText">{error}</p>}
    </form>
  );
}

export interface Option { id: string; name: string }
export interface SingleTrip { hub_id: string; drop_point_id: string; hour: number }

function SingleTripCard({ hubs, drops, value, onChange, result, error }: {
  hubs: Option[]; drops: Option[]; value: SingleTrip; onChange: (v: SingleTrip) => void; result?: Trip; error?: string;
}) {
  const label = 'mb-1 block text-xs font-semibold text-d-muted';
  return (
    <section className={`${panel} p-3.5`}>
      <h2 className="mb-2 font-head text-base font-bold">Single trip</h2>
      <div className="grid grid-cols-[1fr_1fr_80px] gap-2">
        <label><span className={label}>Hub</span>
          <select className={field} value={value.hub_id} onChange={(e) => onChange({ ...value, hub_id: e.target.value })}>
            {hubs.map((h) => <option key={h.id} value={h.id}>{h.name}</option>)}
          </select>
        </label>
        <label><span className={label}>Drop point</span>
          <select className={field} value={value.drop_point_id} onChange={(e) => onChange({ ...value, drop_point_id: e.target.value })}>
            {drops.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
        </label>
        <label><span className={label}>Hour</span>
          <input className={field} type="number" min="0" max="23" value={value.hour}
            onChange={(e) => onChange({ ...value, hour: Math.min(23, Math.max(0, Number(e.target.value))) })} />
        </label>
      </div>
      <p aria-live="polite" className="mt-2.5 text-sm">
        {error ? <span className="text-d-errorText">{error}</span> : result ? (
          <>Drone saves <strong className="text-d-delivered">{result.savings.minutes} min · ₹{result.savings.cost_inr} · {result.savings.co2_g} g CO₂</strong></>
        ) : <span className="text-d-muted">Pick a hub and a drop point to compare one trip.</span>}
      </p>
    </section>
  );
}

export interface CompareViewProps {
  data?: Summary;
  assumptions?: Assumptions;
  loading?: boolean;
  error?: unknown;
  retry?: () => void;
  months: Option[];
  month: string;
  onMonth: (m: string) => void;
  hubFilter: string;
  onHubFilter: (h: string) => void;
  canEdit: boolean;
  saving?: boolean;
  saveError?: string;
  onSave: (a: Assumptions) => void;
  single: SingleTrip;
  onSingle: (v: SingleTrip) => void;
  hubs: Option[];
  drops: Option[];
  singleResult?: Trip;
  singleError?: string;
}

export function CompareView(p: CompareViewProps) {
  const s = p.data;
  return (
    <div className="flex flex-col gap-3.5 p-5">
      <PageHeader title="Drone vs bike" note={s && <span className={chip}>Assumptions v{s.assumptions_version}</span>}>
        <select aria-label="Month" className={pill} value={p.month} onChange={(e) => p.onMonth(e.target.value)}>
          {p.months.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
        </select>
        <select aria-label="Hub" className={pill} value={p.hubFilter} onChange={(e) => p.onHubFilter(e.target.value)}>
          <option value="">All hubs</option>
          {p.hubs.map((h) => <option key={h.id} value={h.id}>{h.name}</option>)}
        </select>
      </PageHeader>
      <Status loading={p.loading} error={p.error} retry={p.retry} />
      {s && s.orders === 0 && (
        <div className={panel}><Empty scene="drone-side" title="No delivered orders in this month" body="Choose another month or hub." /></div>
      )}
      {s && s.orders > 0 && (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <StatPair label="Average time" drone={s.avg.drone_min} bike={s.avg.bike_min} unit="min" digits={1}
            note={s.avg.drone_min ? `${(s.avg.bike_min / s.avg.drone_min).toFixed(1)}× faster` : ''} />
          <StatPair label="Cost per delivery" drone={s.avg.drone_cost_inr} bike={s.avg.bike_cost_inr} prefix="₹"
            note={gap(s.avg.drone_cost_inr, s.avg.bike_cost_inr, 'cheaper', 'dearer')} />
          <StatPair label="CO₂ per delivery" drone={s.avg.drone_co2_g} bike={s.avg.bike_co2_g} unit="g"
            note={gap(s.avg.drone_co2_g, s.avg.bike_co2_g, 'less', 'more')} />
          <section aria-label="Drone was faster" className={`${panel} p-3.5`}>
            <h2 className="text-[13px] text-d-muted">Drone was faster</h2>
            <p className="mt-2 text-[34px] font-extrabold leading-tight"><Value to={s.share_faster_pct} digits={1} />%</p>
            <p className="text-xs text-d-muted">of {s.orders.toLocaleString('en-IN')} delivered orders</p>
          </section>
        </div>
      )}
      <div className="grid items-start gap-3.5 xl:grid-cols-[minmax(0,788fr)_minmax(0,526fr)]">
        {s?.sample_trip ? (
          <section className={panel}>
            <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-3">
              <h2 className="font-head text-base font-bold">
                Sample trip · {s.sample_trip.hub_name} → {s.sample_trip.drop_name}, {String(s.sample_trip.hour).padStart(2, '0')}:00
              </h2>
              <p className="text-xs text-d-muted">
                bike route: {s.sample_trip.bike_source === 'fallback' ? 'straight-line estimate' : 'OpenRouteService'} × traffic {s.sample_trip.traffic_factor}
              </p>
            </div>
            <RaceMap trip={s.sample_trip} />
          </section>
        ) : <div />}
        <div className="flex flex-col gap-3.5">
          {p.assumptions && (
            <AssumptionsPanel saved={p.assumptions} canEdit={p.canEdit} saving={Boolean(p.saving)} error={p.saveError} onSave={p.onSave} />
          )}
          <SingleTripCard hubs={p.hubs} drops={p.drops} value={p.single} onChange={p.onSingle} result={p.singleResult} error={p.singleError} />
        </div>
      </div>
    </div>
  );
}

/** The last twelve months, newest first. */
function lastMonths(now = new Date()): Option[] {
  return Array.from({ length: 12 }, (_, i) => {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
    return { id: d.toISOString().slice(0, 7), name: d.toLocaleDateString('en-IN', { month: 'short', year: 'numeric', timeZone: 'UTC' }) };
  });
}

export const hubName = (id: string) => id.replace(/^hub_/, '').replace(/^./, (c) => c.toUpperCase());

export function Compare() {
  const client = useQueryClient();
  const role = useAuth((s) => s.user?.role);
  const [months] = useState(() => lastMonths());
  const [month, setMonth] = useState(months[1].id);
  const [hubFilter, setHubFilter] = useState('');
  const [single, setSingle] = useState<SingleTrip>({ hub_id: '', drop_point_id: '', hour: 19 });
  const [year, mon] = month.split('-').map(Number);
  const to = new Date(Date.UTC(year, mon, 0)).toISOString().slice(0, 10);
  const summary = useQuery({
    queryKey: ['comparison', month, hubFilter],
    queryFn: () => api.get<Summary>(`/api/v1/insights/comparison-summary?from=${month}-01&to=${to}${hubFilter ? `&hub_id=${hubFilter}` : ''}`),
  });
  const assumptions = useQuery({ queryKey: ['assumptions'], queryFn: () => api.get<Assumptions>('/api/v1/ops/settings/cost-assumptions') });
  const fleet = useQuery({ queryKey: ['fleet', null], queryFn: () => getFleetDrones(null) });
  const drops = useQuery({ queryKey: ['drop-points', 'compare'], queryFn: () => getNearbyDropPoints(23.03, 72.55, 20) });
  const hubs = [...new Set(fleet.data?.items.map((d) => d.hub_id))].sort().map((id) => ({ id, name: hubName(id) }));
  const chosen = { ...single, hub_id: single.hub_id || hubs[0]?.id || '', drop_point_id: single.drop_point_id || drops.data?.items[0]?.id || '' };
  const trip = useQuery({
    queryKey: ['compare', chosen, assumptions.data?.version],
    enabled: Boolean(chosen.hub_id && chosen.drop_point_id),
    retry: false,
    queryFn: () => api.request<Trip>('/api/v1/compare/drone-vs-bike', { method: 'POST', body: { ...chosen, payload_g: 500 } }),
  });
  const save = useMutation({
    mutationFn: (a: Assumptions) => api.request<Assumptions>('/api/v1/ops/settings/cost-assumptions', { method: 'PUT', body: a }),
    onSuccess: (a) => {
      client.setQueryData(['assumptions'], a);
      void client.invalidateQueries({ queryKey: ['comparison'] });
    },
  });
  return (
    <CompareView
      data={summary.data} assumptions={assumptions.data}
      loading={summary.isLoading} error={summary.error ?? assumptions.error}
      retry={() => { void summary.refetch(); void assumptions.refetch(); }}
      months={months} month={month} onMonth={setMonth} hubFilter={hubFilter} onHubFilter={setHubFilter}
      canEdit={role === 'admin'} saving={save.isPending} saveError={save.error?.message} onSave={(a) => save.mutate(a)}
      single={chosen} onSingle={setSingle} hubs={hubs} drops={drops.data?.items ?? []}
      singleResult={trip.data} singleError={trip.error?.message}
    />
  );
}
