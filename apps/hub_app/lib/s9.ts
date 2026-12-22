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
export const getAlerts = () => api.get<{ items: SosAlert[] }>('/api/v1/hub/sos');
export const setDuty = (on: boolean) => api.post('/api/v1/hub/sos/duty', { on });
export const sosAction = <T = unknown>(id: string, path: string, body: object = {}) => api.post<T>(`/api/v1/hub/sos/${id}/${path}`, body);

/** The alarm rings for a request nobody has taken, or one offered to me. Never for a finished one. */
export const ringing = (items: SosAlert[], me: string | undefined) =>
  items.find((r) => !['closed', 'cancelled', 'cannot_deliver', 'arrived'].includes(r.status) && (!r.owner_id || r.offered_to_id === me));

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

let flushing: Promise<number> | null = null;
/** Sends in order. A job leaves the queue only when the server has answered, so nothing is sent twice. */
export function flush(): Promise<number> {
  flushing ??= (async () => {
    for (let q = await read(); q.length; q = await read()) {
      try {
        await send(q[0]);
      } catch (e) {
        const status = (e as { status?: number }).status;
        if (!status || status >= 500) return q.length; // offline or server down: keep it
        await write([]); // the server said no: later steps depend on this one
        throw e;
      }
      await write((await read()).slice(1));
    }
    return 0;
  })().finally(() => { flushing = null; });
  return flushing;
}

export async function enqueue(...jobs: Queued[]) {
  await write([...(await read()), ...jobs]);
  return flush();
}
