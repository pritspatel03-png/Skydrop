/**
 * Demo order stream (SYNTHETIC-DATA.md section 2): places real orders through the
 * live API at a given rate, so the hub tablet lights up during a demo (S3-BE-03).
 *
 *   npx tsx scripts/demo/order-stream.ts --rate 6        # ~6 orders/min (Poisson)
 *   npx tsx scripts/demo/order-stream.ts --phone +91... --api http://localhost:8000/api/v1
 *
 * Needs the API running with OTP_DEV_MODE=true. Stop with Ctrl-C.
 * shortcut: fixed/--rate only; wire to the hourly forecast once S3-ML-09 lands.
 */
import { randomUUID } from 'node:crypto';
const args = new Map<string, string>();
for (let i = 2; i < process.argv.length; i += 2) args.set(process.argv[i].replace(/^--/, ''), process.argv[i + 1]);

const API = args.get('api') ?? 'http://localhost:8000/api/v1';
const PHONE = args.get('phone') ?? '+919999900050';
const RATE = Number(args.get('rate') ?? 6); // orders per minute
const CENTER = { lat: 23.03, lng: 72.58 };

async function api<T>(path: string, init?: RequestInit, token?: string): Promise<T> {
  const res = await fetch(`${API}${path}`, {
    ...init,
    headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}), ...init?.headers },
  });
  if (!res.ok) throw new Error(`${init?.method ?? 'GET'} ${path} -> ${res.status} ${await res.text()}`);
  return res.json() as Promise<T>;
}

async function login(): Promise<string> {
  const req = await api<{ request_id: string; dev_otp?: string }>('/auth/otp/request', {
    method: 'POST', body: JSON.stringify({ phone: PHONE }),
  });
  if (!req.dev_otp) throw new Error('no dev_otp — is OTP_DEV_MODE=true on the API?');
  const out = await api<{ access_token: string }>('/auth/otp/verify', {
    method: 'POST', body: JSON.stringify({ request_id: req.request_id, phone: PHONE, otp: req.dev_otp }),
  });
  return out.access_token;
}

const pick = <T>(a: T[]): T => a[Math.floor(Math.random() * a.length)];
// Exponential inter-arrival -> a real Poisson process at the target rate.
const nextGapMs = () => (-Math.log(1 - Math.random()) * 60_000) / RATE;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function main() {
  const token = await login();
  const near = await api<{ items: { id: string; hub_id: string }[] }>(`/drop-points/nearby?lat=${CENTER.lat}&lng=${CENTER.lng}&limit=10`, {}, token);
  // Products are per-hub; stick to one hub so every item is stocked at the order's hub.
  const hubId = near.items[0]?.hub_id;
  if (!hubId) throw new Error('no drop points — run `npm run seed` first');
  const drops = { items: near.items.filter((d) => d.hub_id === hubId) };
  const all = await api<{ items: { id: string; needs_prescription: boolean }[] }>(`/products?hub_id=${hubId}&limit=50`, {}, token);
  const prods = { items: all.items.filter((p) => !p.needs_prescription) }; // demo stream skips Rx items
  if (!prods.items.length) throw new Error('no products — run `npm run seed` first');
  console.log(`streaming ~${RATE} orders/min to ${API} (Ctrl-C to stop)`);

  let n = 0;
  for (;;) {
    await sleep(nextGapMs());
    const count = 1 + Math.floor(Math.random() * 3);
    const items = Array.from({ length: count }, () => ({ product_id: pick(prods.items).id, qty: 1 }));
    try {
      const o = await api<{ id: string }>('/orders', {
        method: 'POST',
        headers: { 'idempotency-key': randomUUID() },
        body: JSON.stringify({ drop_point_id: pick(drops.items).id, items, priority: Math.random() < 0.1, payment_method: 'demo' }),
      }, token);
      console.log(`${new Date().toLocaleTimeString()}  #${++n}  ${o.id}  (${count} items)`);
    } catch (e) {
      console.error('order failed:', (e as Error).message);
    }
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
