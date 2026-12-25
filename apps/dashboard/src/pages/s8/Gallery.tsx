// S8-UI-00: gallery states with fixed simulated numbers that match the reference pictures.
import { cellToLatLng, gridDisk, latLngToCell } from 'h3-js';
import { Sidebar } from '../../components/Sidebar';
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
