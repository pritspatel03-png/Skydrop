// Phone/secret masking shared by logs and Sentry. Keep the +<cc> prefix and the
// last 4 digits (+919812345678 -> +91******5678).
// shortcut: assumes a 10-digit subscriber number (true for +91/+1); revisit for
// other country formats.
export function maskPhone(text: string): string {
  return text.replace(/\+\d{7,15}/g, (m) => {
    const d = m.slice(1);
    const ccLen = Math.max(0, d.length - 10);
    return `+${d.slice(0, ccLen)}${'*'.repeat(Math.max(0, d.length - ccLen - 4))}${d.slice(-4)}`;
  });
}

const OTP_KEYS = /otp|pepper|secret|token|authorization|password|refresh/i;

// Deep: mask phone strings and redact OTP/secret-ish values (used by Sentry).
export function scrubEvent<T>(value: T): T {
  if (typeof value === 'string') return maskPhone(value) as unknown as T;
  if (Array.isArray(value)) return value.map(scrubEvent) as unknown as T;
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) out[k] = OTP_KEYS.test(k) ? '[redacted]' : scrubEvent(v);
    return out as T;
  }
  return value;
}

// Shallow: mask the message and top-level string values only (safe for pino log
// objects, which can be large or cyclic).
export function maskShallow(arg: unknown): unknown {
  if (typeof arg === 'string') return maskPhone(arg);
  if (arg && typeof arg === 'object' && !Array.isArray(arg)) {
    const out: Record<string, unknown> = { ...(arg as Record<string, unknown>) };
    for (const [k, v] of Object.entries(out)) if (typeof v === 'string') out[k] = maskPhone(v);
    return out;
  }
  return arg;
}
