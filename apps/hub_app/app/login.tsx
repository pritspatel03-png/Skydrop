import { preview } from '../visual/seed';
import { useEffect, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { theme } from '@skydrop/ui-native';
import { ApiError } from '@skydrop/shared';
import { HubLogin } from '../components/design/RH01';
import { PhoneLogin } from '../components/design/RH12';
import { useHubLayout } from '../components/hub';
import { requestOtp, verifyOtp, bootstrap } from '../lib/auth';

const PHONE_RE = /^[6-9]\d{9}$/;

// HM-01 / S3-FE-01 Hub staff login: own phone OTP (app='hub'); only hub_staff/admin get in.
export default function Login() {
  const router = useRouter();
  const { wide } = useHubLayout();
  const showCode = preview('HM-01--code','S3x-02');
  const [phase, setPhase] = useState<'phone' | 'code'>(showCode ? 'code' : 'phone');
  const [phone, setPhone] = useState(preview() ? '9825012345' : '');
  const [requestId, setRequestId] = useState('');
  const [devOtp, setDevOtp] = useState<string | null>(showCode ? '123456' : null);
  const [code, setCode] = useState(showCode ? '1234' : '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(preview('HM-01--sign-in','S3x-01') ? 'This number is not hub staff. Ask your hub manager to add you, then try again.' : null);
  const [resendIn, setResendIn] = useState(showCode ? 24 : 0);

  // Skip login if a session can be restored from the stored refresh token.
  useEffect(() => {
    if (preview()) return;
    void bootstrap().then((u) => {
      if (u) router.replace('/orders');
    });
  }, [router]);

  useEffect(() => {
    if (preview() || resendIn <= 0) return;
    const t = setTimeout(() => setResendIn((n) => n - 1), 1000);
    return () => clearTimeout(t);
  }, [resendIn]);

  const digits = phone.replace(/\D/g, '');
  const full = `+91${digits}`;

  const send = async () => {
    setError(null);
    setBusy(true);
    try {
      const r = await requestOtp(full);
      setRequestId(r.request_id);
      setDevOtp(r.dev_otp ?? null);
      setPhase('code');
      setCode('');
      setResendIn(30);
    } catch (e) {
      setError(messageFor(e, 'Could not send the code.'));
    } finally {
      setBusy(false);
    }
  };

  const verify = async () => {
    setError(null);
    setBusy(true);
    try {
      await verifyOtp(requestId, full, code);
      router.replace('/orders');
    } catch (e) {
      setCode('');
      setError(messageFor(e, 'Could not verify the code.'));
    } finally {
      setBusy(false);
    }
  };

  const entering = phase === 'code';
  const type = (d: string) => {
    setError(null);
    if (entering) setCode((v) => (v + d).slice(0, 6));
    else setPhone((v) => (v + d).replace(/\D/g, '').slice(0, 10));
  };
  const erase = () => {
    setError(null);
    if (entering) setCode((v) => v.slice(0, -1));
    else setPhone((v) => v.slice(0, -1));
  };

  if (!wide) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }}>
        <PhoneLogin
          phase={phase}
          value={entering ? code : digits}
          onText={(v) => { setError(null); if (entering) setCode(v.slice(0, 6)); else setPhone(v.slice(0, 10)); }}
          canSubmit={!busy && (entering ? code.length === 6 : PHONE_RE.test(digits))}
          busy={busy}
          onSubmit={() => void (entering ? verify() : send())}
          link={entering
            ? { label: 'Use another number', onPress: () => { setPhase('phone'); setError(null); } }
            : { label: 'My number does not work', onPress: () => setError('Ask your hub manager to check the number on your staff account.') }}
          note={devOtp ? `Dev mode: code ${devOtp}` : undefined}
          error={error}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <HubLogin
        phase={phase}
        phone={digits}
        code={code}
        onKey={type}
        onDelete={erase}
        onChange={() => { setPhase('phone'); setError(null); }}
        resendIn={resendIn}
        onResend={() => void send()}
        busy={busy}
        canSubmit={!busy && (entering ? code.length === 6 : PHONE_RE.test(digits))}
        onSubmit={() => void (entering ? verify() : send())}
        note={devOtp ? `Dev mode: code ${devOtp}` : undefined}
        error={error}
      />
    </SafeAreaView>
  );
}

function messageFor(e: unknown, fallback: string): string {
  if (e instanceof ApiError) {
    switch (e.code) {
      case 'INVALID_PHONE': return 'Enter a valid Indian mobile number.';
      case 'NOT_STAFF':
      case 'ROLE_NOT_ALLOWED': return 'This number is not hub staff. Ask your hub manager to add you, then try again.';
      case 'INVALID_OTP': {
        const left = (e.details?.attempts_left as number | undefined) ?? 0;
        return `Wrong code. ${left} tries left.`;
      }
      case 'OTP_EXPIRED': return 'Code expired — send a new one.';
      case 'TOO_MANY_ATTEMPTS': return 'Too many tries. Start again.';
      case 'OTP_ALREADY_USED': return 'Code already used — send a new one.';
      case 'TOO_MANY_REQUESTS': return 'Too many requests. Wait a minute.';
      default: return e.message;
    }
  }
  return fallback;
}
