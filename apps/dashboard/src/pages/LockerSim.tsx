import { useAuth } from '../lib/auth';
import { Sidebar } from '../components/Sidebar';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ApiError } from '@skydrop/shared';
import { getNearbyDropPoints, openLocker } from '../lib/ops';

const AHMEDABAD = { lat: 23.0225, lng: 72.5714 };

export function LockerSim() {
  const ready = useAuth((s) => s.ready);
  const dps = useQuery({
    enabled: ready,
    queryKey: ['locker-dps'],
    queryFn: () => getNearbyDropPoints(AHMEDABAD.lat, AHMEDABAD.lng, 50),
  });
  const [dp, setDp] = useState('');
  const [otp, setOtp] = useState('');
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);
  const [events, setEvents] = useState<string[]>([]);
  const [slot, setSlot] = useState('');
  const [busy, setBusy] = useState(false);

  async function open() {
    if (!dp || otp.length < 4) return;
    setBusy(true);
    setSlot('');
    setResult(null);
    try {
      const r = await openLocker(dp, otp.includes(':') ? { qr_payload: otp } : { otp });
      setResult({ ok: true, text: `Slot ${r.slot ?? '—'} open · ${r.order_id}` });
      setSlot(r.slot ?? '');
      setEvents((prev) =>
        [
          new Date().toLocaleTimeString() + ' · ' + r.slot + ' opened · ' + r.order_id,
          ...prev,
        ].slice(0, 6),
      );
      setOtp('');
    } catch (err) {
      const left =
        err instanceof ApiError ? (err.details?.attempts_left as number | undefined) : undefined;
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
    <div className="night flex h-full bg-d-bg text-d-text">
      <Sidebar />
      <main className="flex-1 overflow-auto">
        <header className="flex flex-wrap min-h-[68px] items-center gap-4 border-b border-d-line px-5">
          <h1 className="font-head text-xl font-bold">Locker simulator</h1>
          <span className="rounded-lg bg-d-packingBg px-3 py-2 text-xs font-bold text-d-packing">
            Demo only
          </span>
        </header>
        <div className="grid gap-6 px-5 py-6 lg:grid-cols-[520px_minmax(0,620px)]">
          <div className="rounded-card border border-d-line bg-d-panel p-6">
            <label htmlFor="drop" className="block text-sm font-semibold">
              Drop point
            </label>
            {dps.error && <p role="alert">{dps.error.message}</p>}
            <select
              disabled={busy}
              id="drop"
              className="mt-1 h-[52px] w-full rounded-xl border border-d-line bg-d-raised px-3 py-2 text-d-text"
              value={dp}
              onChange={(e) => {
                setDp(e.target.value);
                setSlot('');
                setResult(null);
                setOtp('');
              }}
            >
              <option value="">Choose drop point…</option>
              {dps.data?.items.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>

            <label htmlFor="collection" className="mt-5 block font-head text-xl font-bold">
              Enter collection code
            </label>
            <input
              disabled={busy}
              id="collection"
              className="mt-4 h-[72px] w-full max-w-[286px] rounded-xl border border-d-line bg-d-raised py-3 text-center text-3xl font-mono tracking-[0.3em] text-d-text"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              placeholder="----"
              inputMode="numeric"
            />
            <div className="mt-4 grid grid-cols-3 gap-2.5">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'].map((k) => (
                <button
                  key={k}
                  disabled={busy}
                  onClick={() =>
                    setOtp((v) =>
                      k === 'C' ? '' : k === '⌫' ? v.slice(0, -1) : (v + k).slice(0, 8),
                    )
                  }
                  className="motion-safe:active:scale-[.98] h-[72px] rounded-xl border border-d-line bg-d-raised text-2xl font-bold text-d-text hover:bg-white/5"
                >
                  {k}
                </button>
              ))}
            </div>

            <button
              onClick={open}
              disabled={busy || !dp || otp.length < 4}
              className="mt-12 h-16 w-full rounded-button bg-d-marigold text-xl font-extrabold text-ink disabled:cursor-not-allowed disabled:opacity-95 motion-safe:active:scale-[.98]"
            >
              Open
            </button>
          </div>
          <section className="space-y-4">
            <div
              className={
                'rounded-card border p-6 ' +
                (result?.ok ? 'bg-d-deliveredBg border-d-delivered' : 'border-d-line bg-d-panel')
              }
            >
              {result && (
                <div
                  className={`mb-4 flex min-h-[54px] items-center rounded-card px-3 font-semibold ${result.ok ? 'bg-d-deliveredBg text-d-delivered' : 'bg-d-holdBg text-d-hold'}`}
                >
                  {result.ok ? '✓ ' : '✕ '}
                  {result.text}
                </div>
              )}
              <div className="grid grid-cols-4 gap-2 rounded-xl bg-d-bg p-3">
                {Array.from({ length: 12 }, (_, i) => {
                  const name = 'ABC'[Math.floor(i / 4)] + ((i % 4) + 1);
                  return (
                    <div
                      key={name}
                      className={
                        'flex h-16 items-center justify-center rounded-xl border-2 text-xs font-semibold motion-safe:transition-colors ' +
                        (slot === name
                          ? 'border-d-delivered bg-d-deliveredBg text-d-delivered'
                          : 'border-d-line bg-d-raised text-d-muted')
                      }
                    >
                      {name}
                    </div>
                  );
                })}
              </div>
            </div>
            <h2 className="text-sm text-d-muted">Recent events</h2>
            {events.map((event, i) => (
              <p className="text-sm" key={i}>
                {event}
              </p>
            ))}
          </section>
        </div>
      </main>
    </div>
  );
}
