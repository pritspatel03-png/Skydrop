import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ApiError } from '@skydrop/shared';
import { otpRequest, otpVerify } from '../lib/auth';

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
    <div className="flex h-full items-center justify-center bg-background">
      <div className="w-80 rounded-card bg-white p-6 shadow">
        <h1 className="text-xl font-bold text-primary">SkyDrop Ops</h1>
        <p className="mt-1 text-sm text-text/60">Dispatchers and admins only.</p>

        {!requestId ? (
          <form onSubmit={sendOtp} className="mt-4 space-y-3">
            <label className="block text-sm font-medium">Phone</label>
            <input
              className="w-full rounded-button border px-3 py-2"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+919812345678"
              autoFocus
            />
            <button disabled={busy} className="w-full rounded-button bg-primary py-2 font-semibold text-white disabled:opacity-50">
              {busy ? 'Sending…' : 'Send code'}
            </button>
          </form>
        ) : (
          <form onSubmit={verify} className="mt-4 space-y-3">
            {devOtp && (
              <div className="rounded border border-warning/40 bg-warning/10 p-2 text-sm">
                Dev OTP: <span className="font-mono font-bold">{devOtp}</span>
              </div>
            )}
            <label className="block text-sm font-medium">Enter code</label>
            <input
              className="w-full rounded-button border px-3 py-2 tracking-widest"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              placeholder="6-digit code"
              inputMode="numeric"
              autoFocus
            />
            <button disabled={busy} className="w-full rounded-button bg-primary py-2 font-semibold text-white disabled:opacity-50">
              {busy ? 'Verifying…' : 'Verify'}
            </button>
            <button type="button" className="w-full text-sm text-text/60" onClick={() => setRequestId(null)}>
              Use a different number
            </button>
          </form>
        )}

        {error && <p className="mt-3 text-sm text-error">{error}</p>}
      </div>
    </div>
  );
}
