// S8-FE-03: refill reminders. Opt-in, per product; reminders never give dosing advice.
import { api } from './api';

export interface RefillItem {
  product_id: string; name: string; enabled: boolean; regular: boolean;
  cadence_days: number | null; next_date: string | null; orders: number;
}
export interface RefillSettings { days_before: 3 | 5; items: RefillItem[] }
export interface Suggestion {
  product_id: string; name: string; price_paise: number; runout_from: string; runout_to: string;
  basis: string; needs_prescription: boolean; prescription_valid_until: string | null;
}

export const getRefillSettings = () => api.get<RefillSettings>('/api/v1/me/refill-settings');
export const getRefillSuggestions = () => api.get<{ items: Suggestion[] }>('/api/v1/me/refill-suggestions');
export const saveRefill = (body: { product_id?: string; enabled?: boolean; days_before?: 3 | 5; snooze?: boolean }) =>
  api.request<RefillSettings>('/api/v1/me/refill-settings', { method: 'PUT', body });

export const NO_ADVICE = 'Reminders are just reminders. Your doctor or pharmacist decides doses and changes.';

export function daysLeft(runoutFrom: string, now = new Date()): number {
  return Math.ceil((new Date(`${runoutFrom}T00:00:00+05:30`).getTime() - now.getTime()) / 86400000);
}

export function cardTitle(s: Suggestion, now = new Date()): string {
  const days = daysLeft(s.runout_from, now);
  if (days <= 0) return `${s.name} may have run out`;
  return `${s.name} may run out in about ${days} day${days === 1 ? '' : 's'}`;
}

export function cardBody(s: Suggestion): string {
  const basis = /^(\d+) past orders, every ~(\d+) days$/.exec(s.basis);
  const from = basis ? `Based on your last ${basis[1]} orders (every ${basis[2]} days).` : `Based on ${s.basis}.`;
  if (!s.needs_prescription) return from;
  if (!s.prescription_valid_until) return `${from} A pharmacist will need your prescription.`;
  const month = new Date(s.prescription_valid_until).toLocaleDateString('en-IN', { month: 'long', timeZone: 'Asia/Kolkata' });
  return `${from} Your prescription is still valid until ${month}.`;
}

export const shortDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' });
