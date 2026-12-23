// S9-FE-06/10: SOS duty and alarm data, rental tasks, and a small offline queue.
import * as SecureStore from 'expo-secure-store';
import { api, apiBaseUrl } from './api';
import { useHubStore } from './store';

export interface SosAlert {
  id: string; status: string; kind: 'public' | 'hospital'; demo: boolean; item: { id: string; name: string }; qty: number; sent_at: string;
  place: { label: string | null; landmark: string | null }; call_choice: string | null; first_name: string | null;
  owner_id: string | null; owner: { name: string } | null; offered_to_id: string | null;
  kits: { kit_id: string; vehicle: 'drone' | 'rider'; name: string; status: string }[];
}
export const getAlerts = () => api.get<{ items: SosAlert[]; used_kits?: string[] }>('/api/v1/hub/sos');
export const kitChecked = (id: string) => api.post(`/api/v1/hub/sos/kits/${id}/checked`, {});
const DUTY = 'skydrop-hub-duty';
export const loadDuty = async () => (await SecureStore.getItemAsync(DUTY)) === '1';
export const saveDuty = (on: boolean) => SecureStore.setItemAsync(DUTY, on ? '1' : '0');
export const setDuty = (on: boolean) => api.post('/api/v1/hub/sos/duty', { on });
export const sosAction = <T = unknown>(id: string, path: string, body: object = {}) => api.post<T>(`/api/v1/hub/sos/${id}/${path}`, body);

/** The alarm rings for a request nobody has taken, or one offered to me. Never for a finished one. */
export const ringing = (items: SosAlert[], me: string | undefined) =>
  items.find((r) => !['closed', 'cancelled', 'arrived'].includes(r.status) && (!r.owner_id || r.offered_to_id === me));

export interface RentalTask {
  id: string; status: string; tag: string; item: string; parts: string[]; weight_g: number; max_side_mm: number; carrier: string;
  from: string; to: string; photos: { id: string; stage: string; at: string; url: string }[];
}
export interface RentalUnit { tag: string; item: string; status: string; needs_check: boolean }
export const getRentals = () => api.get<{ items: RentalTask[]; units: RentalUnit[] }>('/api/v1/hub/rentals');

export const sameTag = (typed: string, tag: string) => typed.trim().toUpperCase() === tag.toUpperCase();

export interface Queued { path: string; body?: object; photo?: { uri: string; stage: 'out' | 'pickup' | 'in' } }
const KEY = 'skydrop-hub-queue';
const read = async (): Promise<Queued[]> => JSON.parse((await SecureStore.getItemAsync(KEY)) ?? '[]') as Queued[];
const write = (q: Queued[]) => SecureStore.setItemAsync(KEY, JSON.stringify(q));

async function send(job: Queued) {
  if (!job.photo) return void await api.post(job.path, job.body ?? {});
  const form = new FormData();
  form.append('file', { uri: job.photo.uri, name: 'rental.jpg', type: 'image/jpeg' } as unknown as Blob);
  form.append('stage', job.photo.stage);
  const res = await fetch(`${apiBaseUrl}${job.path}`, { method: 'POST', headers: { Authorization: `Bearer ${useHubStore.getState().accessToken}` }, body: form });
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as { error?: { message?: string } } | null;
    throw Object.assign(new Error(body?.error?.message ?? 'The photo did not upload.'), { status: res.status });
  }
}

// One change to the stored list at a time, so a job added while sending is never lost.
let writing: Promise<unknown> = Promise.resolve();
const change = (fn: (q: Queued[]) => Queued[]) => {
  const next = writing.then(async () => write(fn(await read())));
  writing = next.catch(() => {});
  return next;
};
const bookingOf = (job: Queued) => job.path.split('/')[5] ?? job.path;

let flushing: Promise<number> | null = null;
/** Sends in order. A job leaves the queue only when the server has answered, so nothing is sent twice. */
export function flush(): Promise<number> {
  flushing ??= (async () => {
    let refused: unknown;
    for (let q = await read(); q.length; q = await read()) {
      const job = q[0];
      try {
        await send(job);
        await change((all) => all.slice(1));
      } catch (e) {
        const status = (e as { status?: number }).status;
        // Offline, server down, signed out or too fast: keep everything and try again later.
        if (!status || status >= 500 || status === 401 || status === 429) return q.length;
        refused = e; // later steps of this booking depend on this one; other bookings do not
        await change((all) => all.filter((x) => bookingOf(x) !== bookingOf(job)));
      }
    }
    if (refused) throw refused;
    return 0;
  })().finally(() => { flushing = null; });
  return flushing;
}

export async function enqueue(...jobs: Queued[]) {
  await change((q) => [...q, ...jobs]);
  return flush();
}
