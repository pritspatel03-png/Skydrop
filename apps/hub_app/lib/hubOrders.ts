import { api } from './api';

// Shapes from GET /hub/orders (S3-BE-02). Kept local like the customer app's
// own interfaces; only the fields the board renders.
export interface AssignedDrone {
  id: string;
  name: string;
  battery_pct: number;
}
export interface HubOrderSummary {
  id: string;
  created_at: string;
  age_min: number;
  status: string;
  priority: boolean;
  items_count: number;
  total_weight_g: number;
  drop_point_name: string | null;
  assigned_drone: AssignedDrone | null;
  needs_prescription: boolean;
}
export interface HubOrdersResponse {
  items: HubOrderSummary[];
  counts: { new: number; packing: number; ready: number; in_flight: number };
}

// Short, readable order code for the UI (real ids are ULIDs). Last 4 chars.
export const shortOrderId = (id: string) => `SD-${id.replace(/^ord_/, '').slice(-4).toUpperCase()}`;

export type RejectReason = 'out_of_stock' | 'prescription_invalid' | 'hub_closing' | 'other';

export function listHubOrders(status: string) {
  return api.get<HubOrdersResponse>(`/api/v1/hub/orders?status=${encodeURIComponent(status)}`);
}

export function acceptHubOrder(orderId: string) {
  return api.post<{ id: string; status: string; assigned_drone: AssignedDrone | null; queue_reason: string | null }>(
    `/api/v1/hub/orders/${orderId}/accept`,
    {},
  );
}

export function rejectHubOrder(orderId: string, reason: RejectReason, note?: string) {
  return api.post<{ id: string; status: string }>(`/api/v1/hub/orders/${orderId}/reject`, { reason, note });
}

// --- S3-FE-02 pick list + pack ---
export interface PickItem {
  product_id: string;
  name: string;
  qty: number;
  shelf: string;
  weight_g: number;
}
export interface PickList {
  order_id: string;
  items: PickItem[];
  expected_weight_g: number;
  tolerance_g: number;
  box: { size: string; qr_payload: string };
  prescription_url: string | null;
}

export function getPickList(orderId: string) {
  return api.get<PickList>(`/api/v1/hub/orders/${orderId}/pick-list`);
}

export function packHubOrder(orderId: string, measuredWeightG: number, pickedProductIds: string[]) {
  return api.post<{ id: string; status: string; weight_check: string }>(
    `/api/v1/hub/orders/${orderId}/packed`,
    { measured_weight_g: measuredWeightG, picked_product_ids: pickedProductIds },
  );
}

// --- S3-FE-03 load drone ---
export interface LoadResult {
  id: string;
  status: string;
  flight: { id: string; eta_at: string | null } | null;
}

export function loadHubDrone(orderId: string, droneId: string, boxQr: string) {
  return api.post<LoadResult>(`/api/v1/hub/orders/${orderId}/loaded`, { drone_id: droneId, box_qr: boxQr });
}
