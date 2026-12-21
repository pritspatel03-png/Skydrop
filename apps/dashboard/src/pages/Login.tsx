import { useState, useId } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ApiError } from '@skydrop/shared';
import { otpRequest, otpVerify } from '../lib/auth';
import { Logo } from '../components/Logo';

export function Login() {
  return (
    <div className="flex min-h-full flex-col items-center justify-center gap-8 bg-d-bg px-5">
      <Logo variant="ops" tone="light" size={44} />
      <LoginForm />
      <a className="text-sm font-semibold text-d-flight hover:underline" href="/sandbox/">
        Try dashboard with test data →
      </a>
      <Link className="text-sm text-d-link hover:underline" to="/preview/O01">
        Explore the simulated dashboard →
      </Link>
    </div>
  );
}
export function LoginForm() {
  const phoneId = useId();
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
          ? 'You do not have access. This number is not a staff account. Ask an admin to add you.'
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
          ? 'You do not have access. This number is not a staff account. Ask an admin to add you.'
          : err instanceof ApiError
            ? err.message
            : 'Could not verify code',
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="w-full max-w-[440px] text-d-text">
      <p className="mb-2.5 text-xs font-bold uppercase tracking-wide text-d-muted">
        {requestId ? 'Step 2 · Code' : 'Step 1 · Phone'}
      </p>
      <div className="rounded-card border border-d-line bg-d-panel p-7">
        {!requestId ? (
          <form onSubmit={sendOtp} className="space-y-4">
            <h2 className="font-head text-[26px] leading-8 font-bold text-d-text">
              Sign in to the dashboard
            </h2>
            <p className="text-sm text-d-muted">
              For dispatchers and admins. We'll send a 6-digit code.
            </p>
            <label htmlFor={phoneId} className="block pt-1 text-sm font-semibold text-d-text">
              Staff mobile number
            </label>
            <input
              className="w-full rounded-button border border-d-line bg-d-raised px-3 py-3 text-d-text placeholder:text-d-muted/60 focus:border-d-link focus:outline-none"
              id={phoneId}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98250 12345"
              autoFocus
            />
            {error && (
              <p role="alert" className="rounded-xl bg-d-errorBg p-3 text-sm text-d-errorText">
                {error}
              </p>
            )}
            <button
              disabled={busy}
              className="w-full rounded-button bg-d-marigold h-[52px] font-bold text-ink disabled:opacity-50"
            >
              {busy ? 'Sending…' : 'Send code'}
            </button>
          </form>
        ) : (
          <form onSubmit={verify} className="space-y-4">
            <h2 className="font-head text-[26px] leading-8 font-bold text-d-text">
              Enter the code
            </h2>
            <p className="text-sm text-d-muted">
              Sent to {phone} ·{' '}
              <button type="button" className="text-d-link" onClick={() => setRequestId(null)}>
                Change
              </button>
            </p>
            {devOtp && (
              <p className="rounded-xl bg-d-packingBg p-2.5 text-sm font-semibold text-d-packing">
                Dev mode · your code is <span className="font-mono">{devOtp}</span>
              </p>
            )}
            <input
              className="w-full rounded-button border border-d-line bg-d-raised px-3 py-3 text-center text-xl tracking-[0.4em] text-d-text focus:border-d-link focus:outline-none"
              aria-label="Verification code"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              placeholder="------"
              inputMode="numeric"
              autoFocus
            />
            {error && (
              <p role="alert" className="rounded-xl bg-d-errorBg p-3 text-sm text-d-errorText">
                {error}
              </p>
            )}
            <button
              disabled={busy}
              className="w-full rounded-button bg-d-marigold h-[52px] font-bold text-ink disabled:opacity-50"
            >
              {busy ? 'Verifying…' : 'Verify and sign in'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
