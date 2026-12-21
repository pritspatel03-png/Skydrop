import { api, lang } from './api';

export interface Category { id: string; name: string; icon: string | null; sort: number }
export interface ProductListItem {
  id: string; name: string; category_id: string; image_url: string | null;
  price_paise: number; mrp_paise: number; weight_g: number; pack_size: string | null;
  needs_prescription: boolean; in_stock: boolean; available_qty: number;
}
export interface ProductDetail extends ProductListItem {
  description: string | null; dimensions_mm: { l: number | null; w: number | null; h: number | null };
  max_qty_per_order: number;
}
export interface DropPoint {
  id: string; name: string; type: string; location: { lat: number; lng: number };
  walking_distance_m?: number; hub_id: string; serviceable: boolean;
  unserviceable_reason: string | null; opening_hours: string | null;
  locker: { has_locker: boolean; slots_free: number };
}
export interface QuoteLine {
  product_id: string; name: string; qty: number; unit_price_paise: number;
  line_total_paise: number; weight_g: number; available_qty: number; ok: boolean; issue: string | null;
}
export interface Quote {
  hub_id: string; lines: QuoteLine[]; subtotal_paise: number; gst_paise: number; delivery_fee_paise: number;
  priority_fee_paise: number; total_paise: number; total_weight_g: number; payload_limit_g: number;
  within_payload: boolean; box_size_ok: boolean; needs_prescription: boolean; serviceable: boolean;
  blocking_reasons: string[]; estimate: { mode: 'drone' | 'bike' | 'walk'; drone_range_min?: number[]; eta_range_min: number[]; bike_range_min: number[]; drone_eta_min: number; bike_eta_min: number | null; battery_wait_min?: number; kite_message?: string | null; kite_until?: string | null };
}
export interface OrderResponse {
  id: string; status: string; hub_id: string;
  drop_point: { id: string; name: string; location: { lat: number; lng: number } };
  items: { product_id: string; name: string; qty: number; unit_price_paise: number }[];
  totals: { subtotal_paise: number; delivery_fee_paise: number; priority_fee_paise: number; total_paise: number };
  total_weight_g: number; payment: { status: string; method: string };
  estimate: { drone_eta_min: number }; created_at: string;
}

export function getCategories() {
  return api.get<{ items: Category[] }>('/api/v1/categories', { lang: lang() });
}

export function getProducts(opts: { hubId: string; query?: string; category?: string; limit?: number; cursor?: string }) {
  const q = new URLSearchParams({ hub_id: opts.hubId, limit: String(opts.limit ?? 20) });
  if (opts.query) q.set('query', opts.query);
  if (opts.category) q.set('category', opts.category);
  if (opts.cursor) q.set('cursor', opts.cursor);
  return api.get<{ items: ProductListItem[]; next_cursor: string | null }>(`/api/v1/products?${q.toString()}`, { lang: lang() });
}

export function getProduct(id: string, hubId: string) {
  return api.get<ProductDetail>(`/api/v1/products/${id}?hub_id=${encodeURIComponent(hubId)}`, { lang: lang() });
}

export function nearbyDropPoints(latv: number, lngv: number, limit = 3) {
  return api.get<{ items: DropPoint[] }>(
    `/api/v1/drop-points/nearby?lat=${latv}&lng=${lngv}&limit=${limit}`,
    { lang: lang() },
  );
}

export function quoteCart(body: { drop_point_id: string; items: { product_id: string; qty: number }[]; priority: boolean }) {
  return api.post<Quote>('/api/v1/cart/quote', body, { lang: lang() });
}

export function createOrder(
  body: {
    drop_point_id: string;
    items: { product_id: string; qty: number }[];
    priority: boolean;
    prescription_file_id?: string | null;
    payment_method: 'demo' | 'card';
    notes?: string | null;
  },
  idempotencyKey: string,
) {
  return api.post<OrderResponse>('/api/v1/orders', body, {
    lang: lang(),
    headers: { 'Idempotency-Key': idempotencyKey },
  });
}
