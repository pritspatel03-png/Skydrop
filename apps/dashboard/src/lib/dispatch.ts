import { api } from './auth';

export type Modes = {
  drones_enabled: boolean;
  bike_batch_max: number;
  walk_max_km: number;
  replan_interval_s: number;
  affected_orders: number;
};
type Stats = { on_time_pct: number | null; avg_cost_inr: number | null; avg_co2_g: number | null };
export type Summary = Stats & { baseline: Stats; by_mode: Record<string, number>; batched_pct: number };

const MODES = '/api/v1/ops/settings/delivery-modes';
export const getModes = () => api.get<Modes>(MODES);
export const setDrones = ({ bike_batch_max, walk_max_km, replan_interval_s }: Modes, drones_enabled: boolean) =>
  api.request<Modes>(MODES, { method: 'PUT', body: { drones_enabled, bike_batch_max, walk_max_km, replan_interval_s } });
export const getSummary = (hub: string | null) =>
  api.get<Summary>('/api/v1/ops/dispatch/summary' + (hub ? '?hub_id=' + encodeURIComponent(hub) : ''));
