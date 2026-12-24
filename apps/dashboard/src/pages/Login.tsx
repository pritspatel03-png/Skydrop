import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ApiError } from '@skydrop/shared';
import { OpsLogin } from '../components/design/RO01';
import { otpRequest, otpVerify } from '../lib/auth';

const message = (err: unknown, fallback: string) =>
  err instanceof ApiError && err.code === 'ROLE_NOT_ALLOWED'
    ? 'You do not have access. This number is not a staff account. Ask an admin to add you.'
    : err instanceof ApiError
      ? err.message
      : fallback;

export function Login() {
  const nav = useNavigate();
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [sent, setSent] = useState<{ id: string; dev?: string } | null>(null);
  const [wait, setWait] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  // A pasted number may already carry the country code.
  const full = phone.trim().startsWith('+') ? phone.replace(/\s/g, '') : `+91${phone.replace(/\D/g, '')}`;

  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  async function run(job: () => Promise<void>, fallback: string) {
    setError(null);
    setBusy(true);
    try {
      await job();
    } catch (err) {
      setError(message(err, fallback));
    } finally {
      setBusy(false);
    }
  }
  const send = () =>
    run(async () => {
      const r = await otpRequest(full);
      setSent({ id: r.request_id, dev: r.dev_otp });
      setOtp('');
      setWait(r.resend_after ?? 30);
    }, 'Could not send code');
  const verify = () =>
    run(async () => {
      await otpVerify(sent!.id, full, otp);
      nav('/', { replace: true });
    }, 'Could not verify code');

  return (
    <OpsLogin
      phone={phone}
      onPhone={setPhone}
      onChange={() => {
        setSent(null);
        setError(null);
      }}
      code={
        sent
          ? {
              value: otp,
              onChange: setOtp,
              sent: '',
              again:
                wait > 0 ? (
                  `New code in 0:${String(wait).padStart(2, '0')}`
                ) : (
                  <button type="button" className="lk" disabled={busy} onClick={() => void send()}>
                    Send a new code
                  </button>
                ),
            }
          : undefined
      }
      notice={
        sent?.dev && (
          <p style={{ marginTop: 8, fontSize: 14, color: '#FFC24D' }}>
            Dev mode, your code is <b className="n">{sent.dev}</b>
          </p>
        )
      }
      error={error}
      submit={
        sent
          ? { label: busy ? 'Checking…' : 'Sign in', disabled: busy || otp.length !== 6 }
          : { label: busy ? 'Sending…' : 'Send code', disabled: busy || !phone.trim() }
      }
      onSubmit={() => void (sent ? verify() : send())}
      links={
        <p className="flex flex-wrap gap-x-5 gap-y-2" style={{ marginTop: 20, fontSize: 14, lineHeight: '20px' }}>
          <a className="lk" href="/sandbox/">
            Try it with test data
          </a>
          <Link className="lk" to="/preview/O01">
            Look around first
          </Link>
        </p>
      }
    />
  );
}
