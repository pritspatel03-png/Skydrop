import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ApiError } from '@skydrop/shared';
import { otpRequest, otpVerify } from '../lib/auth';
import { Logo } from '../components/Logo';

export function Login() {
  const nav = useNavigate();
  const [phone, setPhone] = useState('+91');
  const [otp, setOtp] = useState('');
  const [requestId, setRequestId] = useState<string | null>(null);
  const [devOtp, setDevOtp] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function sendOtp(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const r = await otpRequest(phone.trim());
      setRequestId(r.request_id);
      setDevOtp(r.dev_otp ?? null);
    } catch (err) {
      setError(
        err instanceof ApiError && err.code === 'ROLE_NOT_ALLOWED'
          ? 'You do not have access'
          : err instanceof ApiError
            ? err.message
            : 'Could not send code',
      );
    } finally {
      setBusy(false);
    }
  }

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await otpVerify(requestId!, phone.trim(), otp.trim());
      nav('/', { replace: true });
    } catch (err) {
      setError(
        err instanceof ApiError && err.code === 'ROLE_NOT_ALLOWED'
          ? 'You do not have access'
          : err instanceof ApiError
            ? err.message
            : 'Could not verify code',
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex h-full items-center justify-center bg-d-bg">
      <div className="w-96 rounded-card border border-d-line bg-d-panel p-7 shadow-lg">
        <Logo variant="ops" tone="light" size={30} />

        {!requestId ? (
          <form onSubmit={sendOtp} className="mt-5 space-y-3">
            <p className="text-[12px] font-bold uppercase tracking-wide text-d-muted">Step 1 · Phone</p>
            <h2 className="font-head text-2xl font-bold text-d-text">Sign in to the dashboard</h2>
            <p className="text-sm text-d-muted">For dispatchers and admins. We'll send a 6-digit code.</p>
            <label className="block pt-1 text-sm font-semibold text-d-text">Staff mobile number</label>
            <input
              className="w-full rounded-button border border-d-line bg-d-raised px-3 py-3 text-d-text placeholder:text-d-muted/60 focus:border-d-link focus:outline-none"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98250 12345"
              autoFocus
            />
            {error && <p className="text-sm font-semibold text-d-hold">{error}</p>}
            <button disabled={busy} className="w-full rounded-button bg-d-marigold py-3 font-bold text-ink disabled:opacity-50">
              {busy ? 'Sending…' : 'Send code'}
            </button>
          </form>
        ) : (
          <form onSubmit={verify} className="mt-5 space-y-3">
            <p className="text-[12px] font-bold uppercase tracking-wide text-d-muted">Step 2 · Code</p>
            <h2 className="font-head text-2xl font-bold text-d-text">Enter the code</h2>
            <p className="text-sm text-d-muted">
              Sent to {phone} · <button type="button" className="text-d-link" onClick={() => setRequestId(null)}>Change</button>
            </p>
            {devOtp && (
              <p className="text-sm font-semibold text-d-packing">Dev mode · your code is <span className="font-mono">{devOtp}</span></p>
            )}
            <input
              className="w-full rounded-button border border-d-line bg-d-raised px-3 py-3 text-center text-xl tracking-[0.4em] text-d-text focus:border-d-link focus:outline-none"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              placeholder="------"
              inputMode="numeric"
              autoFocus
            />
            {error && <p className="text-sm font-semibold text-d-hold">{error}</p>}
            <button disabled={busy} className="w-full rounded-button bg-d-marigold py-3 font-bold text-ink disabled:opacity-50">
              {busy ? 'Verifying…' : 'Verify and sign in'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
