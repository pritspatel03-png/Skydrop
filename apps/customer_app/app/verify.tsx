import { useEffect, useState } from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, H1, Body, Caption, Button, OtpInput, BackButton, theme } from '@skydrop/ui-native';
import { ApiError } from '@skydrop/shared';
import { requestOtp, verifyOtp } from '../lib/auth';

// C04 Enter code -> POST /auth/otp/verify.
export default function Verify() {
  const router = useRouter();
  const params = useLocalSearchParams<{ request_id: string; phone: string; resend_after: string; dev_otp: string }>();
  const phone = params.phone ?? '';

  const [requestId, setRequestId] = useState(params.request_id ?? '');
  const [devOtp, setDevOtp] = useState(params.dev_otp ?? '');
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [seconds, setSeconds] = useState(Number(params.resend_after ?? 30));

  useEffect(() => {
    if (seconds <= 0) return;
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds]);

  const verify = async () => {
    setError(null);
    setBusy(true);
    try {
      const user = await verifyOtp(requestId, phone, code);
      router.replace(user.is_new || !user.default_drop_point_id ? '/drop-point' : '/home');
    } catch (e) {
      setCode('');
      if (e instanceof ApiError) {
        if (e.code === 'INVALID_OTP') {
          const left = (e.details?.attempts_left as number | undefined) ?? 0;
          setError(`Wrong code, ${left} ${left === 1 ? 'try' : 'tries'} left`);
        } else if (e.code === 'OTP_EXPIRED') setError('That code expired. Request a new one.');
        else if (e.code === 'TOO_MANY_ATTEMPTS') setError('Too many wrong tries. Request a new code.');
        else if (e.code === 'OTP_ALREADY_USED') setError('That code was already used. Request a new one.');
        else setError(e.message);
      } else setError('Could not verify. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const resend = async () => {
    setError(null);
    try {
      const r = await requestOtp(phone);
      setRequestId(r.request_id);
      setDevOtp(r.dev_otp ?? '');
      setCode('');
      setSeconds(r.resend_after);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not resend the code.');
    }
  };

  return (
    <Screen>
      <View style={{ gap: 14 }}>
        <BackButton onPress={() => router.back()} />
        <H1>Enter the code</H1>
        <Body style={{ color: theme.colors.muted }}>
          Sent to {phone}{'  '}
          <Caption style={styles.edit} onPress={() => router.back()}>
            Edit
          </Caption>
        </Body>
        {devOtp ? (
          <View style={styles.devBanner}>
            <Ionicons name="construct-outline" size={16} color="#7a5b00" />
            <Caption style={styles.devText}>Dev code: {devOtp}</Caption>
          </View>
        ) : null}
        <Caption style={styles.label}>6-digit code</Caption>
        <OtpInput
          value={code}
          onChange={(c) => {
            setCode(c);
            setError(null);
          }}
          error={!!error}
        />
        {error ? (
          <View style={styles.hintRow}>
            <Ionicons name="alert-circle" size={18} color={theme.colors.error} />
            <Caption style={{ color: theme.colors.error }}>{error}</Caption>
          </View>
        ) : (
          <View style={styles.hintRow}>
            <Ionicons name="time-outline" size={18} color={theme.colors.primary} />
            <Caption>
              {seconds > 0 ? `Resend code in 0:${String(seconds).padStart(2, '0')}` : 'You can resend now'}
            </Caption>
          </View>
        )}
      </View>
      <View style={{ flex: 1 }} />
      <View style={{ gap: 10, paddingBottom: 12 }}>
        {seconds <= 0 ? (
          <Pressable onPress={resend}>
            <Caption style={styles.resend}>Didn&apos;t get the code? Resend</Caption>
          </Pressable>
        ) : null}
        <Button label={busy ? 'Verifying…' : 'Verify'} disabled={code.length < 6 || busy} loading={busy} onPress={verify} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  edit: { color: theme.colors.primary, fontWeight: '600' },
  label: { fontWeight: '600', color: theme.colors.ink, marginTop: 6 },
  hintRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  resend: { textAlign: 'center', color: theme.colors.primary },
  devBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FFF4CC',
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  devText: { color: '#7a5b00', fontWeight: '700' },
});
