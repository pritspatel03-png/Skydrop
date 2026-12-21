// S8-FE-05 cold box and S8-FE-04 delivery photo API calls.
import { api, apiBaseUrl } from './api';
import { useHubStore } from './store';

export type Box = 'normal' | 'insulated' | 'insulated_2_packs';
export const ICE_PACKS: Record<Box, number> = { normal: 0, insulated: 1, insulated_2_packs: 2 };
export type ColdBox =
  | { required: false }
  | {
      required: true; items: string[]; confirmed: { box: Box; ice_packs: number } | null;
      route_min: number; outside_c: number; weather_assumed: boolean; mode: string;
      options: { box: Box; p_excursion: number }[]; recommended: Box;
      drone_paused: boolean; model_available: boolean;
    };

export const getColdBox = (orderId: string) => api.get<ColdBox>(`/api/v1/hub/orders/${orderId}/coldbox`);
export const confirmColdBox = (orderId: string, box: Box) =>
  api.post(`/api/v1/hub/orders/${orderId}/coldbox`, { box, ice_packs: ICE_PACKS[box] });

export interface Shot { uri: string; lat: number; lng: number; captured_at: string }

/** Multipart, so it goes around the JSON client. */
export async function uploadDeliveryPhoto(orderId: string, shot: Shot): Promise<{ result: string }> {
  const form = new FormData();
  form.append('file', { uri: shot.uri, name: 'delivery.jpg', type: 'image/jpeg' } as unknown as Blob);
  form.append('lat', String(shot.lat));
  form.append('lng', String(shot.lng));
  form.append('captured_at', shot.captured_at);
  const res = await fetch(`${apiBaseUrl}/api/v1/hub/orders/${orderId}/photo`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${useHubStore.getState().accessToken}` },
    body: form,
  });
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as { error?: { message?: string } } | null;
    throw new Error(body?.error?.message ?? 'The photo did not upload. Try again.');
  }
  return res.json() as Promise<{ result: string }>;
}
