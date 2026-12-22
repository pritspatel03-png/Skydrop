// S8-UI-00: gallery states with fixed simulated numbers that match the reference pictures.
import { cellToLatLng, gridDisk, latLngToCell } from 'h3-js';
import { Sidebar } from '../../components/Sidebar';
import { CompareView, type Assumptions, type Summary } from './Compare';
import { HubPlannerView, type Plan } from './HubPlanner';
import { PhotoChecksView, type PhotoDetail, type PhotoRow } from './PhotoChecks';
import { PICTURES } from './placeholders';

const nothing = () => {};
function Frame({ children }: { children: React.ReactNode }) {
  return (
    <div className="night flex h-screen bg-d-bg text-d-text">
      <Sidebar />
      <main className="min-w-0 flex-1 overflow-hidden">{children}</main>
    </div>
  );
}

const assumptions: Assumptions = {
  version: 4, drone_cost_per_km_inr: 3.5, drone_fixed_cost_per_flight_inr: 15, operator_cost_per_hour_inr: 250,
  drones_per_operator: 5, bike_cost_per_delivery_inr: 40, bike_cost_per_km_inr: 2.5, bike_co2_g_per_km: 35,
  drone_co2_g_per_km: 3, traffic_factor_by_hour: { '19': 1.6 },
};
const drone = { eta_min: 9.2, distance_km: 4.1, cost_inr: 38.5, co2_g: 12 };
const bike = { eta_min: 27, distance_km: 6.3, cost_inr: 45, co2_g: 220 };
const savings = { minutes: 17.8, cost_inr: 6.5, co2_g: 208 };
const summary: Summary = {
  orders: 3120, assumptions_version: 4, share_faster_pct: 94.2,
  avg: { drone_min: 10.8, bike_min: 29.4, drone_cost_inr: 36, bike_cost_inr: 44, drone_co2_g: 11, bike_co2_g: 205 },
  sample_trip: {
    drone, bike, savings, hub_name: 'Navrangpura', drop_name: 'CG Road Locker', hour: 19, traffic_factor: 1.6,
    bike_source: 'openrouteservice cycling-regular x traffic factor',
    drone_route: { coordinates: [[72.55, 23.02], [72.58, 23.045]] },
    bike_route: { coordinates: [[72.55, 23.02], [72.55, 23.032], [72.565, 23.032], [72.565, 23.048], [72.58, 23.048], [72.58, 23.045]] },
  },
};

const centre = latLngToCell(23.035, 72.55, 8);
const cells = gridDisk(centre, 5).map((h3) => {
  const [lat, lng] = cellToLatLng(h3);
  return { h3, orders_per_day: Math.max(1, Math.round(30 - 500 * Math.hypot(lat - 23.035, lng - 72.55))) };
});
const hub = (rank: number, lat: number, lng: number, existing: string | null, name: string) =>
  ({ rank, center: { lat, lng }, existing_hub_id: existing, area_name: name });
const plan: Plan = {
  cells,
  existing_hubs: [{ id: 'h1', name: 'Navrangpura', lat: 23.037, lng: 72.542 }, { id: 'h2', name: 'Satellite', lat: 23.022, lng: 72.562 }],
  hubs: [hub(1, 23.037, 72.542, 'h1', 'Navrangpura'), hub(2, 23.022, 72.562, 'h2', 'Satellite'),
    hub(3, 23.012, 72.532, null, 'Vejalpur'), hub(4, 23.058, 72.575, null, 'Shahibaug')],
  zones: [{ zone_type: 'red', geometry: { type: 'Polygon', coordinates: [[[72.585, 23.0], [72.605, 23.0], [72.605, 23.015], [72.585, 23.015], [72.585, 23.0]]] } }],
  coverage_pct: 89, avg_flight_min: 6.1, current: { coverage_pct: 71, avg_flight_min: 8.4 },
  uncovered_top_cells: [{ h3: 'a', area_name: 'Chandkheda', orders_per_day: 31 }, { h3: 'b', area_name: 'Vatva', orders_per_day: 18 }],
  solve_time_ms: 1800,
};

// Same data as the reference picture: Sat 20 Feb 2027, 71 photos today, 3 to check.
const NOW = '2027-02-20T12:00:00Z';
const row = (n: number, result: string, reasons: string[], thumbnail_url: string): PhotoRow => ({
  id: `pod_${n}`, order_id: `SD-${n}`, courier: 'Rakesh (bike)', result, reasons, decision: null,
  created_at: '2027-02-20T11:34:00Z', place: 'Satellite door', thumbnail_url,
});
const toCheck = [
  row(2401, 'REVIEW', ['REUSED_PHOTO'], PICTURES.review[0]),
  row(2396, 'REVIEW', ['NO_PACKAGE'], PICTURES.review[1]),
  row(2389, 'REVIEW', ['FAR_FROM_DROP'], PICTURES.review[2]),
];
const fineNumbers = [2399, 2397, 2393, 2391, 2388, 2385, ...Array.from({ length: 62 }, (_, i) => 2380 - i)];
const fine = fineNumbers.map((n, i) => row(n, 'OK', [], PICTURES.fine[i % 6]));
const rows = [...toCheck, ...fine];
const detail: PhotoDetail = {
  ...toCheck[0], url: PICTURES.today, captured_at: '2027-02-20T11:32:00Z', similarity: 0.98,
  earlier: { ...row(1993, 'OK', [], PICTURES.earlier), created_at: '2027-02-17T11:30:00Z', url: PICTURES.earlier },
  checks: [
    { code: 'NO_PACKAGE', passed: true, value: 0.91 }, { code: 'REUSED_PHOTO', passed: false, value: 1 },
    { code: 'FAR_FROM_DROP', passed: true, value: 18 }, { code: 'TIME_MISMATCH', passed: true, value: 2 },
  ],
};

export const S8_GALLERIES: Record<string, () => JSX.Element> = {
  'S8x-01': () => (
    <Frame>
      <CompareView data={summary} assumptions={assumptions} months={[{ id: '2026-11', name: 'Nov 2026' }]} month="2026-11"
        onMonth={nothing} hubFilter="" onHubFilter={nothing} canEdit onSave={nothing}
        single={{ hub_id: 'h', drop_point_id: 'd', hour: 19 }} onSingle={nothing}
        hubs={[{ id: 'h', name: 'Navrangpura' }]} drops={[{ id: 'd', name: 'CG Road Locker' }]}
        singleResult={{ drone, bike, savings }} />
    </Frame>
  ),
  'S8x-02': () => (
    <Frame>
      <HubPlannerView input={{ k: 4, range_km: 2, exclude_yellow: true, keep_existing_hubs: true }} onInput={nothing} onRun={nothing} plan={plan} />
    </Frame>
  ),
  'S8x-04': () => (
    <Frame>
      <PhotoChecksView rows={rows} waiting={3} selected={rows[0].id} onSelect={nothing} detail={detail} onDecide={nothing} placeholder now={NOW} />
    </Frame>
  ),
};
