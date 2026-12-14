import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Field, OtpInput, theme } from '@skydrop/ui-native';
import { ApiError } from '@skydrop/shared';
import { HubLoginLayout, HubButton, HubAlert } from '../components/hub';
import { requestOtp, verifyOtp, bootstrap } from '../lib/auth';

const h = theme.hub;
const PHONE_RE = /^[6-9]\d{9}$/;

// S3-FE-01 Hub staff login: own phone OTP (app='hub'); only hub_staff/admin get in.
export default function Login() {
  const router = useRouter();
  const [phase, setPhase] = useState<'phone' | 'code'>('phone');
  const [phone, setPhone] = useState('');
  const [requestId, setRequestId] = useState('');
  const [devOtp, setDevOtp] = useState<string | null>(null);
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Skip login if a session can be restored from the stored refresh token.
  useEffect(() => {
    void bootstrap().then((u) => {
      if (u) router.replace('/orders');
    });
  }, [router]);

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

  return (
    <HubLoginLayout slogan="Pack fast. Fly safe.">
      {phase === 'phone' ? (
        <>
          <Text style={label}>Staff mobile number</Text>
          <Field
            label=""
            value={phone}
            onChangeText={(t) => { setPhone(t); setError(null); }}
            keyboardType="phone-pad"
            placeholder="98250 12345"
            maxLength={11}
          />
          {error ? <HubAlert kind="error">{error}</HubAlert> : null}
          <HubButton
            label={busy ? 'Sending…' : 'Send code'}
            variant={PHONE_RE.test(digits) && !busy ? 'primary' : 'disabled'}
            onPress={send}
            xl
          />
        </>
      ) : (
        <>
          <Text style={label}>Enter the 6-digit code sent to +91 {digits}</Text>
          <OtpInput value={code} onChange={(c) => { setCode(c); setError(null); }} error={!!error} />
          {devOtp ? <Text style={{ color: h.slate, fontSize: 15 }}>Dev code: {devOtp}</Text> : null}
          {error ? <HubAlert kind="error">{error}</HubAlert> : null}
          <HubButton
            label={busy ? 'Verifying…' : 'Verify'}
            variant={code.length === 6 && !busy ? 'primary' : 'disabled'}
            onPress={verify}
            xl
          />
          <View style={{ alignItems: 'center' }}>
            <Text onPress={() => { setPhase('phone'); setError(null); }} style={{ color: h.skyStrong, fontSize: 16, fontWeight: '700' }}>
              Change number
            </Text>
          </View>
        </>
      )}
    </HubLoginLayout>
  );
}

const label = { fontSize: 18, fontWeight: '600' as const, color: h.ink };

function messageFor(e: unknown, fallback: string): string {
  if (e instanceof ApiError) {
    switch (e.code) {
      case 'INVALID_PHONE': return 'Enter a valid Indian mobile number.';
      case 'ROLE_NOT_ALLOWED': return 'This number is not registered as hub staff.';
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
