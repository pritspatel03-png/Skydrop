import { api } from './auth';

// S3-BE-01 insights API. Every response carries data_source: "simulated".

export interface HotspotCell {
  h3: string;
  center: { lat: number; lng: number };
  orders: number;
  intensity: number;
}
export interface HotspotArea { rank: number; name: string; orders: number; share_pct: number }
export interface HotspotCluster { id: number; center: { lat: number; lng: number }; radius_m: number; orders: number }
export interface Hotspots {
  data_source: string;
  generated_at: string;
  resolution: number;
  cells: HotspotCell[];
  top_areas: HotspotArea[];
  clusters: HotspotCluster[];
}

export function getHotspots(p: { date_from?: string; date_to?: string; hour?: number; hub_id?: string }) {
  const q = new URLSearchParams();
  if (p.date_from) q.set('date_from', p.date_from);
  if (p.date_to) q.set('date_to', p.date_to);
  if (p.hour !== undefined) q.set('hour', String(p.hour));
  if (p.hub_id) q.set('hub_id', p.hub_id);
  return api.get<Hotspots>(`/api/v1/insights/hotspots?${q.toString()}`);
}

export interface ForecastSeriesPoint {
  ts: string;
  predicted: number;
  lower: number;
  upper: number;
  actual: number | null;
}
export interface ForecastMetrics {
  mae?: number;
  mape?: number;
  baseline_mae?: number;
  baseline_mape?: number;
  eval_window?: string;
}
export interface DemandForecast {
  data_source: string;
  model: string;
  metrics: ForecastMetrics;
  series: ForecastSeriesPoint[];
  heatmap: { rows: string[]; cols: number[]; values: number[][] };
}

export function getDemandForecast(p: { scope: 'city' | 'hub'; hub_id?: string; from?: string; to?: string }) {
  const q = new URLSearchParams();
  q.set('scope', p.scope);
  if (p.hub_id) q.set('hub_id', p.hub_id);
  if (p.from) q.set('from', p.from);
  if (p.to) q.set('to', p.to);
  return api.get<DemandForecast>(`/api/v1/insights/demand-forecast?${q.toString()}`);
}

export interface StaffingBlockApi {
  from: string;
  to: string;
  forecast_orders: number;
  suggested_drones: number;
  suggested_operators: number;
}
export interface Staffing {
  date: string;
  data_source: string;
  blocks: StaffingBlockApi[];
}

export function getStaffing(p: { date: string; hub_id?: string }) {
  const q = new URLSearchParams();
  q.set('date', p.date);
  if (p.hub_id) q.set('hub_id', p.hub_id);
  return api.get<Staffing>(`/api/v1/insights/staffing?${q.toString()}`);
}

export function runNightlyJob(jobs: string[]) {
  return api.post<{ accepted: boolean }>(`/api/v1/ml/runs`, { jobs });
}

// Seeded hubs (S1-DA-04) for the scope / hub filters.
export const HUBS: { value: string; label: string }[] = [
  { value: 'hub_navrangpura', label: 'Navrangpura' },
  { value: 'hub_satellite', label: 'Satellite' },
  { value: 'hub_bopal', label: 'Bopal' },
  { value: 'hub_maninagar', label: 'Maninagar' },
];
