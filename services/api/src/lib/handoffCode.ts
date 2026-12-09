import crypto from 'node:crypto';
import { config } from './config.js';

// The collection code is derived from a server secret + order id, so /handoff
// can reveal it and the locker can verify it without storing the plaintext.
function secret() {
  return config.HANDOFF_SECRET || config.JWT_SECRET;
}

export function collectionCode(orderId: string): string {
  const h = crypto.createHmac('sha256', secret()).update(orderId).digest('hex');
  return String(parseInt(h.slice(0, 8), 16) % 10000).padStart(4, '0');
}

function sign(orderId: string, code: string): string {
  return crypto.createHmac('sha256', secret()).update(`${orderId}:${code}`).digest('hex').slice(0, 16);
}

export function qrPayload(orderId: string): string {
  const code = collectionCode(orderId);
  return `skydrop:${orderId}:${code}:${sign(orderId, code)}`;
}

function ctEq(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && crypto.timingSafeEqual(ab, bb);
}

// Returns the order id if the QR payload is well-formed and its signature and
// code are valid; null otherwise (e.g. a tampered order id).
export function verifyQr(payload: string): string | null {
  const parts = payload.split(':');
  if (parts.length !== 4 || parts[0] !== 'skydrop') return null;
  const [, orderId, code, sig] = parts;
  if (!ctEq(sig, sign(orderId, code))) return null;
  if (!ctEq(code, collectionCode(orderId))) return null;
  return orderId;
}

export function codeMatches(orderId: string, otp: string): boolean {
  return ctEq(otp, collectionCode(orderId));
}
