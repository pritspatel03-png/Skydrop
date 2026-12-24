import { api } from './auth';

export interface Drone {
  id: string;
  name: string;
  hub_id: string;
  status: string;
  health?: string;
  flights_today?: number;
  next_maintenance_due_at?: string | null;
  battery_pct: number | null;
  location: { lat: number; lng: number } | null;
  alt_m: number | null;
  current_flight_id: string | null;
  current_order_id: string | null;
  range_km: number | null;
}
export interface Flight {
  id: string;
  order_id: string;
  drone_id: string;
  phase: string | null;
  route: GeoJSON.LineString | null;
  started_at: string | null;
  eta_at: string | null;
  distance_km: number | null;
}
export interface OpsOrder {
  id: string;
  created_at: string;
  status: string;
  priority: boolean;
  hub_id: string;
  hub_name: string;
  drop_point_name: string;
  total_weight_g: number;
  mode?: string | null;
  drone_id: string | null;
  eta_at: string | null;
  age_min: number;
  hold_reason: string | null;
  payment_method?: string;
  phone_last4?: string;
  new_user?: boolean;
  risk_level?: RiskLevel | null;
  risk_confirmed?: boolean;
  suggested_action?: string;
}
export type RiskLevel = 'low' | 'medium' | 'high';
export interface OpsOrderDetail {
  id: string;
  created_at: string;
  items_count: number;
  hub_name: string;
  phone_last4: string;
  risk: null | {
    score: number;
    level: RiskLevel;
    details: { code: string; points: number }[];
    suggested_action: string;
    confirmed: boolean;
    model_version: string;
  };
}
export const getOpsOrder = (id: string) => api.get<OpsOrderDetail>(`/api/v1/ops/orders/${id}`);
export const confirmRisk = (id: string) => api.post<OpsOrderDetail>(`/api/v1/ops/orders/${id}/risk/confirm`, {});
export interface Kpis {
  date: string;
  orders_total: number;
  delivered: number;
  cancelled: number;
  avg_delivery_min: number | null;
  p90_delivery_min: number | null;
  on_time_pct: number | null;
  drones_in_flight: number;
  drones_available: number;
  orders_on_hold: number;
}

const hubQ = (hubId: string | null) => (hubId ? `?hub_id=${encodeURIComponent(hubId)}` : '');

export const getFleetDrones = (hubId: string | null) => api.get<{ items: Drone[] }>(`/api/v1/ops/fleet/drones${hubQ(hubId)}`);
export const getFleetFlights = (hubId: string | null) =>
  api.get<{ items: Flight[] }>(`/api/v1/ops/fleet/flights?active=true${hubId ? `&hub_id=${hubId}` : ''}`);
export const getKpis = (date: string | null, hubId: string | null) => {
  const p = new URLSearchParams();
  if (date) p.set('date', date);
  if (hubId) p.set('hub_id', hubId);
  const q = p.toString();
  return api.get<Kpis>(`/api/v1/ops/kpis${q ? `?${q}` : ''}`);
};
export const getOpsOrders = (params: URLSearchParams) =>
  api.get<{ items: OpsOrder[]; next_cursor: string | null; counts_by_status: Record<string, number> }>(
    `/api/v1/ops/orders?${params.toString()}`,
  );

export interface OrderDetail {
  id: string;
  status: string;
  status_label: string;
  flight: { route: GeoJSON.LineString | null; eta_at: string | null } | null;
  timeline?: { status: string; at: string; note?: string | null }[];
  rider_name?: string | null;
  hub?: { id: string; name?: string; location: { lat?: number; lng?: number } };
  drop_point?: { id: string; name?: string; location: { lat?: number; lng?: number } };
  items?: { name: string; qty: number; unit_price_paise: number }[];
  totals?: { delivery_fee_paise: number; priority_fee_paise: number; total_paise: number };
  estimate?: { promise_by: string | null } | null;
  battery_wait?: null | {
    drone_name: string;
    battery_pct: number;
    needed_pct: number;
    wait_min: number;
    takeoff_at: string;
    arrive_from: string;
    arrive_to: string;
    bike_range_min: [number, number];
  };
}
export const getOrder = (id: string) => api.get<OrderDetail>(`/api/v1/orders/${id}`);
export const getTimeline = (id: string) => api.get<{ items: { status: string; at: string; note: string | null }[] }>(`/api/v1/orders/${id}/timeline`);

export const openLocker = (dropPointId: string, body: { otp?: string; qr_payload?: string }) =>
  api.post<{ order_id: string; slot: string | null; opened: boolean; order_status: string; delivered_at: string }>(
    `/api/v1/drop-points/${dropPointId}/locker/open`,
    body,
  );
export const getNearbyDropPoints = (lat: number, lng: number, limit = 10) =>
  api.get<{ items: { id: string; name: string; location: { lat: number; lng: number } }[] }>(
    `/api/v1/drop-points/nearby?lat=${lat}&lng=${lng}&limit=${limit}`,
  );
