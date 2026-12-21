// S7-FE-02: talk-to-order API. Audio goes as multipart, which the JSON client can't send.
import { api, apiBaseUrl } from './api';
import { refreshSession } from './auth';
import { useAppStore, type CartItem } from './store';
import { getProduct } from './catalog';

export interface AssistantReply {
  session_id: string;
  transcript: string;
  reply_text: string;
  reply_audio_url: string | null;
  cart_changes: { op: 'add' | 'remove'; product_id: string; qty: number }[];
  actions: string[];
  needs_pharmacist: boolean;
  refused: boolean;
}

export const audioUrl = (path: string) => apiBaseUrl + path;

export async function sendMessage(input: { sessionId?: string; text?: string; audioUri?: string }): Promise<AssistantReply> {
  const { cart, defaultDropPoint } = useAppStore.getState();
  const fields = {
    session_id: input.sessionId,
    hub_id: defaultDropPoint?.hub_id,
    cart: cart.map((c: CartItem) => ({ product_id: c.product_id, qty: c.qty })),
  };
  if (!input.audioUri) return api.post<AssistantReply>('/api/v1/assistant/message', { ...fields, text: input.text });

  const form = new FormData();
  form.append('audio', { uri: input.audioUri, name: 'message.m4a', type: 'audio/m4a' } as unknown as Blob);
  if (fields.session_id) form.append('session_id', fields.session_id);
  if (fields.hub_id) form.append('hub_id', fields.hub_id);
  form.append('cart', JSON.stringify(fields.cart));
  const post = () =>
    fetch(apiBaseUrl + '/api/v1/assistant/message', {
      method: 'POST',
      headers: { Authorization: `Bearer ${useAppStore.getState().accessToken}` },
      body: form,
    });
  let response = await post();
  if (response.status === 401 && (await refreshSession())) response = await post();
  const body = await response.json();
  if (!response.ok) throw Object.assign(new Error(body?.error?.message ?? 'Request failed'), { code: body?.error?.code });
  return body as AssistantReply;
}

/** Put the assistant's changes into the cart on this phone. */
export async function applyChanges(changes: AssistantReply['cart_changes']) {
  const hubId = useAppStore.getState().defaultDropPoint?.hub_id;
  for (const change of changes) {
    if (change.op === 'remove') useAppStore.getState().setQty(change.product_id, 0);
    else if (hubId) {
      const p = await getProduct(change.product_id, hubId);
      useAppStore.getState().addToCart({ product_id: p.id, name: p.name, price_paise: p.price_paise }, change.qty);
    }
  }
}
