/**
 * GOLIVE-5: end-to-end smoke test against a live staging API.
 *   npx tsx scripts/smoke-staging.ts https://skydrop-api.duckdns.org/api/v1 +91XXXXXXXXXX
 *
 * Sends a REAL OTP SMS (mind the cost), asks you to type the code, then places a
 * demo-payment order and watches it over wss:// until a drone is assigned and the
 * status is in_flight, printing the collection code. Prints a pass/fail table.
 */
import { WebSocket } from 'ws';
import { createInterface } from 'node:readline/promises';

const base = (process.argv[2] ?? '').replace(/\/$/, '');
const phone = process.argv[3];
if (!base || !phone) {
  console.error('usage: tsx scripts/smoke-staging.ts <api-base-url> <phone>');
  process.exit(1);
}
const wsUrl = `${new URL(base).origin}/api/v1/ws`;

const results: { name: string; ok: boolean; note?: string }[] = [];
const rec = (name: string, ok: boolean, note?: string) => {
  results.push({ name, ok, note });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${note ? ` — ${note}` : ''}`);
  return ok;
};

interface SmokeResponse {
  id?: string; request_id?: string; access_token?: string; role?: string; status?: string;
  user?: { role: string }; error?: { code: string }; allowed_phone_prefixes?: string[];
  flight?: { id: string }; rider_name?: string; otp?: string; items?: { id: string }[];
}
async function get(path: string, token?: string) {
  const r = await fetch(`${base}${path}`, { headers: token ? { authorization: `Bearer ${token}` } : {} });
  return { status: r.status, body: await r.json().catch(() => ({})) as SmokeResponse };
}
async function post(path: string, body: unknown, token?: string, extra: Record<string, string> = {}) {
  const r = await fetch(`${base}${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}), ...extra },
    body: JSON.stringify(body),
  });
  return { status: r.status, body: await r.json().catch(() => ({})) as SmokeResponse };
}
const list = (b: SmokeResponse): { id: string }[] => (Array.isArray(b) ? b : b?.items ?? []);

async function main() {
  const health = await get('/health');
  rec('/health', health.status === 200, `status=${health.body.status}`);
  const ready = await get('/ready');
  rec('/ready', ready.status === 200, JSON.stringify(ready.body));
  const cfg = await get('/config');
  rec('/config', cfg.status === 200, `prefixes=${cfg.body.allowed_phone_prefixes}`);

  // OTP (real SMS) ----------------------------------------------------------
  const req = await post('/auth/otp/request', { phone, app: 'customer' });
  if (!rec('OTP request (SMS sent)', req.status === 200, req.body?.error?.code)) return finish();
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const code = (await rl.question(`Enter the OTP sent to ${phone}: `)).trim();
  rl.close();
  const ver = await post('/auth/otp/verify', { request_id: req.body.request_id, phone, otp: code, device: { platform: 'smoke' } });
  const token = ver.body.access_token as string | undefined;
  if (!rec('OTP verify', ver.status === 200 && !!token, ver.body?.error?.code)) return finish();
  const me = await get('/me', token);
  rec('/me', me.status === 200, `role=${me.body.role ?? me.body.user?.role}`);

  // Catalog + drop points ---------------------------------------------------
  const products = await get('/products?limit=5', token);
  const prod = list(products.body)[0];
  rec('catalog /products', products.status === 200 && !!prod, prod ? `first=${prod.id}` : 'none');
  const drops = await get('/drop-points/nearby?lat=23.0225&lng=72.5714', token);
  const drop = list(drops.body)[0];
  rec('/drop-points/nearby', drops.status === 200 && !!drop, drop ? drop.id : 'none');
  if (!prod || !drop) return finish();

  // Place a demo order ------------------------------------------------------
  const order = await post('/orders',
    { drop_point_id: drop.id, items: [{ product_id: prod.id, qty: 1 }], payment_method: 'demo' },
    token, { 'idempotency-key': `smoke-${Date.now()}` });
  const orderId = order.body.id as string | undefined;
  if (!rec('place demo order', (order.status === 200 || order.status === 201) && !!orderId, order.body?.error?.code)) return finish();

  // Watch over wss until in_flight + drone assigned -------------------------
  const inFlight = await watchOrder(orderId!, token!);
  rec('order in transit with assigned vehicle', inFlight, inFlight ? '' : 'timed out after 180s');

  if (inFlight) {
    const h = await get(`/orders/${orderId}/handoff`, token);
    rec('collection code', h.status === 200 && !!h.body.otp, h.body.otp ? 'received' : h.body?.error?.code);
  }
  finish();
}

// Subscribe over WS for live events; poll GET /orders/:id as the reliable gate.
async function watchOrder(orderId: string, token: string): Promise<boolean> {
  const ws = new WebSocket(`${wsUrl}?token=${encodeURIComponent(token)}`);
  ws.on('open', () => ws.send(JSON.stringify({ type: 'subscribe', channel: `order:${orderId}` })));
  ws.on('message', (d) => console.log('  ws:', d.toString().slice(0, 160)));
  ws.on('error', (e) => console.log('  ws error:', (e as Error).message));
  try {
    const deadline = Date.now() + 180_000;
    while (Date.now() < deadline) {
      const o = await get(`/orders/${orderId}`, token);
      const assigned = o.body.flight?.id || o.body.rider_name;
      if (o.body.status === 'in_flight' && assigned) return true;
      await new Promise((r) => setTimeout(r, 3000));
    }
    return false;
  } finally {
    ws.close();
  }
}

function finish(): never {
  const failed = results.filter((r) => !r.ok).length;
  console.log(`\n==== ${results.length - failed}/${results.length} passed ====`);
  process.exit(failed ? 1 : 0);
}

main().catch((e) => { console.error('smoke crashed:', e); process.exit(1); });
