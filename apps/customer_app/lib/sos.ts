// S9-FE-03/04: SOS calls, the open request, and offline retry.
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import * as SecureStore from 'expo-secure-store';
import { Linking } from 'react-native';
import { api } from './api';
import { uuidv4 } from './uuid';

/** A build dials a real number only when it is explicitly built for that. */
export const DEMO_BUILD = process.env.EXPO_PUBLIC_SOS_LIVE !== '1';
export const ASK_AGAIN_MS = 10 * 60_000;

/** The one place that decides whether the dialler may open. */
export const canDial = (serverDemo = false, demoBuild = DEMO_BUILD) => !demoBuild && !serverDemo;

export function callNumber(number: string, router: { push: (href: never) => void }, serverDemo = false) {
  if (canDial(serverDemo)) void Linking.openURL(`tel:${number}`);
  else router.push({ pathname: '/practice-call', params: { number } } as never);
}

export interface SosConfig { requests: boolean; demo: boolean; emergency_number: string; hub_phone: string | null }
export interface SosVehicle {
  kind: 'drone' | 'rider'; name: string; status: string; goes_to: string; stale: boolean;
  position: { lat: number; lng: number } | null; destination: { lat: number; lng: number }; updated_at: string | null;
}
export interface SosView {
  id: string; kind: 'public' | 'hospital'; status: string; reason: string | null; demo: boolean;
  item: { id: string; name: string }; qty: number; emergency_number: string; hub_phone: string | null; sent_at: string;
  owner: { name: string; hub: string | null; confirmed_at: string } | null; nobody_confirmed: boolean;
  place: { lat: number; lng: number; label: string | null }; vehicles: SosVehicle[]; collect: { where: string } | null;
  from_site?: { name: string }; to_site?: { name: string }; estimate?: { from: string; to: string } | null;
  handovers?: { end: 'from' | 'to'; name: string }[];
}
export interface SosBody {
  item_id: string; call_choice: string; place: { lat: number; lng: number; accuracy_m?: number; label: string }; landmark?: string; phone?: string;
}
export const DONE = ['closed', 'cancelled', 'cannot_deliver'];

interface SosState {
  number: '112' | '911' | null;
  open: { id: string; token: string; owner: string | null } | null;
  pending: { body: SosBody; key: string; since: number } | null;
  resetCount: number;
  setNumber: (n: '112' | '911') => void;
  setOwner: (owner: string | null) => void;
  queue: (body: SosBody) => void;
  renew: () => void;
  sent: (id: string, token: string) => void;
  clear: () => void;
  reset: () => void;
}

export const useSos = create<SosState>()(
  persist(
    (set) => ({
      number: null,
      open: null,
      pending: null,
      resetCount: 0,
      setNumber: (number) => set({ number }),
      setOwner: (owner) => set((s) => (s.open && s.open.owner !== owner ? { open: { ...s.open, owner } } : s)),
      queue: (body) => set({ pending: { body, key: uuidv4(), since: Date.now() } }),
      renew: () => set((s) => (s.pending ? { pending: { ...s.pending, since: Date.now() } } : s)),
      sent: (id, token) => set({ open: { id, token, owner: null }, pending: null }),
      clear: () => set({ open: null, pending: null }),
      reset: () => set((s) => ({ resetCount: s.resetCount + 1 })),
    }),
    {
      name: 'skydrop-sos',
      storage: createJSONStorage(() => ({ getItem: SecureStore.getItemAsync, setItem: SecureStore.setItemAsync, removeItem: SecureStore.deleteItemAsync })),
      partialize: ({ number, open, pending }) => ({ number, open, pending }) as SosState,
    },
  ),
);

export const getSosConfig = () => api.get<SosConfig>('/api/v1/sos/config');

/** Sends the waiting request. The same key every time, so a retry never makes two. */
export async function flushPending() {
  const { pending, sent } = useSos.getState();
  if (!pending || Date.now() - pending.since > ASK_AGAIN_MS) return;
  const out = await api.post<SosView & { access_token: string }>('/api/v1/sos/requests', pending.body, { headers: { 'Idempotency-Key': pending.key } });
  sent(out.id, out.access_token);
}

const auth = (token: string) => ({ headers: { 'X-SOS-Token': token } });
export const getRequest = (id: string, token: string) => api.get<SosView>(`/api/v1/sos/requests/${id}`, auth(token));
export const cancelRequest = (id: string, token: string) => api.post<SosView>(`/api/v1/sos/requests/${id}/cancel`, {}, auth(token));
