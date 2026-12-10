import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ApiError } from '@skydrop/shared';
import { getNearbyDropPoints, openLocker } from '../lib/ops';

const AHMEDABAD = { lat: 23.0225, lng: 72.5714 };

export function LockerSim() {
  const dps = useQuery({ queryKey: ['locker-dps'], queryFn: () => getNearbyDropPoints(AHMEDABAD.lat, AHMEDABAD.lng, 50) });
  const [dp, setDp] = useState('');
  const [otp, setOtp] = useState('');
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function open() {
    if (!dp || otp.length < 4) return;
    setBusy(true);
    setResult(null);
    try {
      const r = await openLocker(dp, otp.includes(':') ? { qr_payload: otp } : { otp });
      setResult({ ok: true, text: `Slot ${r.slot ?? '—'} open · ${r.order_id}` });
      setOtp('');
    } catch (err) {
      const left = err instanceof ApiError ? (err.details?.attempts_left as number | undefined) : undefined;
      setResult({
        ok: false,
        text:
          err instanceof ApiError
            ? err.code === 'INVALID_OTP'
              ? `Wrong code${left != null ? ` — ${left} attempts left` : ''}`
              : err.message
            : 'Could not open',
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex h-full items-center justify-center bg-d-bg">
      <div className="w-96 rounded-card border border-d-line bg-d-panel p-6 shadow-lg">
        <p className="text-center text-[12px] font-bold uppercase tracking-wide text-d-packing">Demo only · /demo/locker</p>
        <h1 className="mt-1 text-center font-head text-xl font-bold text-d-text">Locker simulator</h1>
        <p className="text-center text-sm text-d-muted">Enter the customer's collection code</p>

        <select className="mt-4 w-full rounded-button border border-d-line bg-d-raised px-3 py-2 text-d-text" value={dp} onChange={(e) => setDp(e.target.value)}>
          <option value="">Choose drop point…</option>
          {dps.data?.items.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>

        <input
          className="mt-4 w-full rounded-button border border-d-line bg-d-raised py-3 text-center text-3xl font-mono tracking-[0.3em] text-d-text"
          value={otp}
          onChange={(e) => setOtp(e.target.value)}
          placeholder="----"
          inputMode="numeric"
        />
        <div className="mt-3 grid grid-cols-3 gap-2">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'].map((k) => (
            <button
              key={k}
              onClick={() => setOtp((v) => (k === 'C' ? '' : k === '⌫' ? v.slice(0, -1) : (v + k).slice(0, 8)))}
              className="rounded-button border border-d-line bg-d-raised py-3 text-lg text-d-text hover:bg-white/5"
            >
              {k}
            </button>
          ))}
        </div>

        <button
          onClick={open}
          disabled={busy || !dp || otp.length < 4}
          className="mt-4 w-full rounded-button bg-d-marigold py-3 text-lg font-bold text-ink disabled:opacity-40"
        >
          Open
        </button>

        {result && (
          <div className={`mt-4 rounded-card p-4 text-center font-semibold ${result.ok ? 'bg-d-deliveredBg text-d-delivered' : 'bg-d-holdBg text-d-hold'}`}>
            {result.ok ? '✓ ' : '✕ '}
            {result.text}
          </div>
        )}
      </div>
    </div>
  );
}
