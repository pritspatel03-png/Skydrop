import { api, lang } from './api';

export interface TimelineEvent { status: string; at: string; note: string | null }
export interface LineString { type: 'LineString'; coordinates: number[][] }
export interface FlightBlock {
  drone_name?: string;
  drone_id: string | null;
  phase: string | null;
  route: LineString | null;
  eta_at: string | null;
}
export interface BatteryWait {
  drone_name: string;
  battery_pct: number;
  needed_pct: number;
  wait_min: number;
  takeoff_at: string;
  arrive_from: string;
  arrive_to: string;
  bike_range_min: number[];
}
export interface OrderDetail {
  battery_wait?: BatteryWait | null;
  mode?: 'drone' | 'bike' | 'walk';
  mode_reason?: string;
  rider_name?: string;
  road_route?: LineString;
  estimate?: { eta_range_min: number[]; promise_by: string };
  id: string;
  status: string;
  status_label: string;
  priority: boolean;
  hub_id: string;
  drop_point: { id: string; name: string; location: { lat: number; lng: number } };
  items: { product_id: string; name: string; qty: number; unit_price_paise: number }[];
  totals: { subtotal_paise: number; gst_paise: number; delivery_fee_paise: number; priority_fee_paise: number; total_paise: number };
  created_at: string;
  delivered_at: string | null;
  flight: FlightBlock | null;
  timeline: TimelineEvent[];
}
export interface MyOrder {
  id: string;
  status: string;
  status_label: string;
  total_paise: number;
  items_count: number;
  created_at: string;
  delivered_at: string | null;
  delivery_minutes: number | null;
}
export interface Handoff {
  order_id: string;
  otp: string;
  qr_payload: string;
  drop_point: { id: string; name: string };
  locker_slot: string | null;
  state: 'waiting' | 'ready_to_collect' | 'collected' | 'expired';
  expires_at: string | null;
}

export const getOrder = (id: string) => api.get<OrderDetail>(`/api/v1/orders/${id}`, { lang: lang() });
export const getMyOrders = (cursor?: string, limit = 20) =>
  api.get<{ items: MyOrder[]; next_cursor: string | null }>(`/api/v1/me/orders?limit=${limit}${cursor ? `&cursor=${cursor}` : ''}`, { lang: lang() });
export const getTimeline = (id: string) => api.get<{ items: TimelineEvent[] }>(`/api/v1/orders/${id}/timeline`, { lang: lang() });
export const cancelOrder = (id: string, reason: string) =>
  api.post<{ status: string; refund: { status: string } }>(`/api/v1/orders/${id}/cancel`, { reason }, { lang: lang() });
export const getHandoff = (id: string) => api.get<Handoff>(`/api/v1/orders/${id}/handoff`, { lang: lang() });
export const rateOrder = (id: string, stars: number, comment?: string) =>
  api.post<{ order_id: string; stars: number }>(`/api/v1/orders/${id}/rating`, { stars, comment }, { lang: lang() });
