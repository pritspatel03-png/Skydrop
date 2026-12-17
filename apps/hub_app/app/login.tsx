import { useEffect, useState } from 'react';
import { Text, View, TextInput, StyleSheet, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { OtpInput, theme } from '@skydrop/ui-native';
import { ApiError } from '@skydrop/shared';
import { HubLoginLayout, HubButton, HubAlert } from '../components/hub';
import { requestOtp, verifyOtp, bootstrap } from '../lib/auth';

const h = theme.hub;
const PHONE_RE = /^[6-9]\d{9}$/;

// HM-01 / S3-FE-01 Hub staff login: own phone OTP (app='hub'); only hub_staff/admin get in.
export default function Login() {
  const { width, height } = useWindowDimensions();
  const wide = width >= 900 && width > height;
  const router = useRouter();
  const [phase, setPhase] = useState<'phone' | 'code'>('phone');
  const [phone, setPhone] = useState('');
  const [requestId, setRequestId] = useState('');
  const [devOtp, setDevOtp] = useState<string | null>(null);
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resendIn, setResendIn] = useState(0);

  // Skip login if a session can be restored from the stored refresh token.
  useEffect(() => {
    void bootstrap().then((u) => {
      if (u) router.replace('/orders');
    });
  }, [router]);

  useEffect(() => {
    if (resendIn <= 0) return;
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

  const subtitle = phase === 'code' && devOtp ? `Dev mode: code ${devOtp}` : 'For hub staff and pharmacists';

  return (
    <HubLoginLayout slogan={'Pack it right.\nLoad it fast.'} subtitle={subtitle}>
      {phase === 'phone' ? (
        <>
          <Text style={[s.h1, wide && {fontSize: 32, lineHeight: 40, marginBottom: 14}]}>Sign in to the hub</Text>
          <Text style={s.sub}>We will send a 6-digit code by SMS.</Text>
          <Text style={s.fieldLabel}>Staff mobile number</Text>
          <View style={s.phoneBox}>
            <View style={s.ccPill}><Text style={s.ccText}>+91</Text></View>
            <TextInput
              style={s.phoneInput}
              value={phone}
              onChangeText={(t) => { setPhone(t); setError(null); }}
              keyboardType="phone-pad"
              placeholder="98250 12345"
              placeholderTextColor={h.slate}
              maxLength={11}
              autoComplete="off"
            />
          </View>
          {error ? <View style={{ marginTop: 12 }}><HubAlert kind="error">{error}</HubAlert></View> : null}
          <View style={{ flex: 1 }} />
          <View style={{ gap: 12, paddingBottom: 8 }}>
            <HubButton label={busy ? 'Sending…' : 'Send code'} variant={PHONE_RE.test(digits) && !busy ? 'primary' : 'disabled'} onPress={send} xl />
            <Text style={s.help}>Need help?</Text>
          </View>
        </>
      ) : (
        <>
          <Text style={[s.h1, wide && {fontSize: 32, lineHeight: 40, marginBottom: 14}]}>Enter the code</Text>
          <Text style={s.sub}>
            Sent to +91 {digits} ·{' '}
            <Text style={s.link} onPress={() => { setPhase('phone'); setError(null); }}>Change</Text>
          </Text>
          <View style={{ marginTop: 10 }}>
            <OtpInput value={code} onChange={(c) => { setCode(c); setError(null); }} error={!!error} />
          </View>
          <Text style={[s.sub, { marginTop: 12 }]}>
            {resendIn > 0 ? (
              <>Resend code in <Text style={{ fontWeight: '700', color: h.slate }}>0:{String(resendIn).padStart(2, '0')}</Text></>
            ) : (
              <Text style={s.link} onPress={send}>Resend code</Text>
            )}
          </Text>
          {error ? <View style={{ marginTop: 12 }}><HubAlert kind="error">{error}</HubAlert></View> : null}
          <View style={{ flex: 1 }} />
          <View style={{ paddingBottom: 8 }}>
            <HubButton label={busy ? 'Verifying…' : 'Verify and sign in'} variant={code.length === 6 && !busy ? 'primary' : 'disabled'} onPress={verify} xl />
          </View>
        </>
      )}
    </HubLoginLayout>
  );
}

const s = StyleSheet.create({
  h1: { fontSize: 24, fontWeight: '700', color: h.ink, fontFamily: theme.fonts.heading },
  sub: { fontSize: 15, color: h.slate, marginTop: 4 },
  fieldLabel: { fontSize: 14, fontWeight: '600', color: h.ink, marginTop: 14 },
  phoneBox: {
    marginTop: 8, flexDirection: 'row', alignItems: 'center', gap: 10, height: 60,
    backgroundColor: '#FFFFFF', borderWidth: 3, borderColor: h.skyStrong, borderRadius: 16, paddingHorizontal: 12,
  },
  ccPill: { height: 36, paddingHorizontal: 10, borderRadius: 10, backgroundColor: h.bgSand, alignItems: 'center', justifyContent: 'center' },
  ccText: { fontSize: 14, fontWeight: '700', color: h.ink },
  phoneInput: { flex: 1, fontSize: 20, fontWeight: '700', color: h.ink, padding: 0 },
  help: { textDecorationLine: 'underline', fontSize: 15, fontWeight: '600', color: h.skyStrong, textAlign: 'center' },
  link: { color: h.skyStrong, fontWeight: '600' },
});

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
