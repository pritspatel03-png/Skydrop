// S8-FE-01 · S8x-01: drone vs bike.
import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Assumed, VersusView } from '../../components/design/S8x01';
import { RouteMap } from '../../components/RouteMap';
import { api, useAuth } from '../../lib/auth';
import { getFleetDrones, getNearbyDropPoints } from '../../lib/ops';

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

const FIELDS: { key: keyof Omit<Assumptions, 'version' | 'traffic_factor_by_hour'>; label: string; before?: string; after?: string }[] = [
  { key: 'drone_fixed_cost_per_flight_inr', label: 'Drone, each flight', before: '₹' },
  { key: 'drone_cost_per_km_inr', label: 'Drone, each km', before: '₹' },
  { key: 'operator_cost_per_hour_inr', label: 'Operator, each hour', before: '₹' },
  { key: 'drones_per_operator', label: 'Drones for one operator' },
  { key: 'bike_cost_per_delivery_inr', label: 'Bike, each delivery', before: '₹' },
  { key: 'bike_cost_per_km_inr', label: 'Bike, each km', before: '₹' },
  { key: 'drone_co2_g_per_km', label: 'Drone CO₂, each km', after: 'g' },
  { key: 'bike_co2_g_per_km', label: 'Bike CO₂, each km', after: 'g' },
];
const rupees = (n: number) => `₹${n.toFixed(2)}`;
const grams = (n: number) => `${n.toFixed(1)} g`;

export interface Option { id: string; name: string }
export interface SingleTrip { hub_id: string; drop_point_id: string; hour: number }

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
  const s = p.data?.orders ? p.data : undefined;
  const trip = s?.sample_trip;
  // One object per trip, so the map is only rebuilt for a new trip.
  const routes = useMemo(
    () =>
      trip && {
        drone: { coordinates: trip.drone_route.coordinates, label: `${trip.drone.distance_km} km, ${trip.drone.eta_min.toFixed(1)} min` },
        bike: { coordinates: trip.bike_route.coordinates, label: `${trip.bike.distance_km} km, ${trip.bike.eta_min.toFixed(1)} min` },
      },
    [trip],
  );
  const place = (name: string, at?: [number, number]) => ({ name, location: { lng: at?.[0], lat: at?.[1] } });
  const factor = trip?.traffic_factor;
  const own = p.singleResult;
  return (
    <VersusView
      tools={
        <>
          <select aria-label="Month" className="pick" value={p.month} onChange={(e) => p.onMonth(e.target.value)}>
            {p.months.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
          <select aria-label="Hub" className="pick" value={p.hubFilter} onChange={(e) => p.onHubFilter(e.target.value)}>
            <option value="">All hubs</option>
            {p.hubs.map((h) => <option key={h.id} value={h.id}>{h.name}</option>)}
          </select>
        </>
      }
      headline={
        p.error
          ? 'The comparison could not be loaded'
          : p.loading
            ? 'Loading the comparison…'
            : !p.data
              ? 'Drone vs bike'
              : !s
                ? 'No delivered orders in this month'
                : s.avg.drone_min < s.avg.bike_min
                  ? 'The drone gets there while the bike is still in traffic'
                  : 'The bike gets there first here'
      }
      text={
        p.error ? (
          <button type="button" role="alert" className="lk" onClick={p.retry}>
            Try again
          </button>
        ) : p.data && !s ? (
          'Choose another month or hub.'
        ) : (
          s && `Faster on ${s.share_faster_pct}% of ${s.orders.toLocaleString('en-IN')} delivered orders. The averages below are drawn on one clock.`
        )
      }
      race={s && { drone: s.avg.drone_min, bike: s.avg.bike_min }}
      pairs={
        s && [
          { title: 'Cost of one delivery', drone: s.avg.drone_cost_inr, bike: s.avg.bike_cost_inr, format: rupees },
          { title: 'CO₂ of one delivery', drone: s.avg.drone_co2_g, bike: s.avg.bike_co2_g, format: grams },
        ]
      }
      map={
        routes && trip ? (
          <div className="absolute inset-0">
            <RouteMap hub={place(trip.hub_name + ' hub', routes.drone.coordinates[0])} drop={place(trip.drop_name, routes.drone.coordinates[routes.drone.coordinates.length - 1])} trip={routes} />
          </div>
        ) : undefined
      }
      trip={
        trip && <>Sample trip at {String(trip.hour).padStart(2, '0')}:00. Drone {rupees(trip.drone.cost_inr)}, bike {rupees(trip.bike.cost_inr)}</>
      }
      picker={
          p.hubs.length > 0 && p.drops.length > 0 && (
            <div className="flex flex-wrap items-center" style={{ gap: '0 12px' }}>
              <span className="dm">Another trip</span>
              <select aria-label="From hub" className="pick" value={p.single.hub_id} onChange={(e) => p.onSingle({ ...p.single, hub_id: e.target.value })}>
                {p.hubs.map((h) => <option key={h.id} value={h.id}>{h.name}</option>)}
              </select>
              <select aria-label="To drop point" className="pick" value={p.single.drop_point_id} onChange={(e) => p.onSingle({ ...p.single, drop_point_id: e.target.value })}>
                {p.drops.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
              <select aria-label="Hour" className="pick" value={p.single.hour} onChange={(e) => p.onSingle({ ...p.single, hour: Number(e.target.value) })}>
                {Array.from({ length: 24 }, (_, h) => <option key={h} value={h}>{String(h).padStart(2, '0')}:00</option>)}
              </select>
              <p aria-live="polite" className="w-full">
                {p.singleError ? (
                  <span className="bad">{p.singleError}</span>
                ) : own ? (
                  `Drone ${own.drone.eta_min.toFixed(1)} min and ${rupees(own.drone.cost_inr)}, bike ${own.bike.eta_min.toFixed(1)} min and ${rupees(own.bike.cost_inr)}`
                ) : (
                  <span className="dm">Working it out…</span>
                )}
              </p>
            </div>
          )
      }
      assumed={
        p.assumptions && (
          <Assumed
            key={p.assumptions.version}
            version={p.assumptions.version}
            canEdit={p.canEdit}
            saving={p.saving}
            error={p.saveError}
            onSave={(changed) => p.onSave({ ...p.assumptions!, ...changed })}
            values={FIELDS.map((f) => ({ ...f, value: p.assumptions![f.key] }))}
          >
            <p>Drone time adds 2 min for takeoff and landing and 0.5 min to lower the box. Bike time adds 3 min to park.</p>
            <p style={{ marginTop: 8 }}>
              {trip
                ? `The sample bike route is ${trip.bike_source === 'fallback' ? 'a straight-line estimate' : 'from OpenRouteService'}, times the traffic factor (${factor} at ${String(trip.hour).padStart(2, '0')}:00). `
                : ''}
              All costs are team estimates.
            </p>
          </Assumed>
        )
      }
    />
  );
}

/** The last twelve months, newest first. */
function lastMonths(now = new Date()): Option[] {
  return Array.from({ length: 12 }, (_, i) => {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
    return { id: d.toISOString().slice(0, 7), name: d.toLocaleDateString('en-IN', { month: 'long', year: 'numeric', timeZone: 'UTC' }) };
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
