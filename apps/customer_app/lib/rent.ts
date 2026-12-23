// S9-FE-08/09: rentals API and date helpers.
import { api } from './api';
import { presentSheet, type SheetIntent } from './card';

export interface RentItem {
  id: string; name: string; category: string; about: string; cleaning: string; parts: string[];
  prices: { day: number; week: number; deposit: number };
}
export interface Quote {
  days: number; rent: number; delivery: number; pickup: number; deposit: number; pay_today: number; rental_cost: number;
  late_fee_per_day: number; late_fee_cap: number;
}
export interface Booking {
  id: string; status: string; item: { id: string; name: string; parts: string[] }; from: string; to: string; return_by: string; days_left: number;
  money: { rent: number; delivery: number; pickup: number; deposit: number; paid: number; refunded: number; late_fee: number };
  held_until: string | null; slot: { from: string; to: string } | null; pickup_code: string | null;
  damage: { amount: number | null; reason: string | null; reply_by: string | null; reply: { agree: boolean | null } | null; photos?: { stage: string; url: string }[] } | null;
  timeline: { at: string; what: string }[];
}

export const listItems = () => api.get<{ items: RentItem[] }>('/api/v1/rent/items');
export const availability = (id: string, from: string, to: string) =>
  api.get<{ taken: { from: string; to: string }[] }>(`/api/v1/rent/items/${id}/availability?from=${from}&to=${to}`);
export const getQuote = (item_id: string, from: string, to: string) => api.post<Quote>('/api/v1/rent/quote', { item_id, from, to });
export const bookRental = (item_id: string, from: string, to: string) => api.post<Booking>('/api/v1/rent/bookings', { item_id, from, to });
export const getBooking = (id: string) => api.get<Booking>(`/api/v1/rent/bookings/${id}`);
export const bookingAction = <T = Booking>(id: string, path: string, body: object = {}) => api.post<T>(`/api/v1/rent/bookings/${id}/${path}`, body);

/** Card payments use the Stripe sheet; only the webhook marks the booking paid. */
export async function payBooking(id: string, method: 'card' | 'demo', path = 'pay', extra: object = {}) {
  const out = await bookingAction<SheetIntent & { paid?: boolean }>(id, path, { method, ...extra });
  if (method === 'card') await presentSheet(out);
}

export const addDays = (d: string, n: number) => new Date(Date.parse(d + 'T00:00:00Z') + n * 86400_000).toISOString().slice(0, 10);
export const daysBetween = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 86400_000);
export const todayIST = (now = new Date()) => now.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
export const shortDate = (d: string) => new Date(d.slice(0, 10) + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
export const rangeTaken = (from: string, to: string, taken: { from: string; to: string }[]) => taken.find((x) => x.from <= to && x.to >= from);
