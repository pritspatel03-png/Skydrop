import { useEffect, useState } from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, H1, Body, Caption, Button, OtpInput, BackButton, theme, Shake, haptics } from '@skydrop/ui-native';
import { ApiError } from '@skydrop/shared';
import { requestOtp, verifyOtp } from '../lib/auth';
import { useT } from '../lib/i18n';

// C04 Enter code -> POST /auth/otp/verify.
export default function Verify() {
  const router = useRouter();
  const t = useT();
  const params = useLocalSearchParams<{ request_id: string; phone: string; resend_after: string; dev_otp: string }>();
  const phone = params.phone ?? '';

  const [requestId, setRequestId] = useState(params.request_id ?? '');
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [seconds, setSeconds] = useState(Number(params.resend_after ?? 30));

  useEffect(() => {
    if (seconds <= 0) return;
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds]);

  useEffect(() => { if (error) haptics.error(); }, [error]); // M4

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
          setError(t('wrongCode', { n: left }));
        } else if (e.code === 'OTP_EXPIRED') setError(t('expired'));
        else if (e.code === 'TOO_MANY_ATTEMPTS') setError(t('tooMany'));
        else if (e.code === 'OTP_ALREADY_USED') setError(t('alreadyUsed'));
        else setError(e.message);
      } else setError(t('couldNotVerify'));
    } finally {
      setBusy(false);
    }
  };

  const resend = async () => {
    setError(null);
    try {
      const r = await requestOtp(phone);
      setRequestId(r.request_id);
      setCode('');
      setSeconds(r.resend_after);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not resend the code.');
    }
  };

  return (
    <Screen avoidKeyboard>
      <View style={{ gap: 14 }}>
        <BackButton onPress={() => router.back()} />
        <H1>{t('enterCode')}</H1>
        <Body style={{ color: theme.colors.muted }}>
          {t('sentTo', { phone })}{'  '}
          <Caption style={styles.edit} onPress={() => router.back()}>
            {t('edit')}
          </Caption>
        </Body>
        <Caption style={styles.label}>{t('sixDigit')}</Caption>
        <Shake trigger={error} testID="otp-shake">
          <OtpInput
            value={code}
            onChange={(c) => {
              setCode(c);
              setError(null);
            }}
            error={!!error}
          />
        </Shake>
        {error ? (
          <View style={styles.hintRow}>
            <Ionicons name="alert-circle" size={18} color={theme.colors.error} />
            <Caption style={{ color: theme.colors.error }}>{error}</Caption>
          </View>
        ) : (
          <View style={styles.hintRow}>
            <Ionicons name="time-outline" size={18} color={theme.colors.primary} />
            <Caption>
              {seconds > 0 ? t('resendIn', { time: `0:${String(seconds).padStart(2, '0')}` }) : t('canResendNow')}
            </Caption>
          </View>
        )}
        {params.dev_otp ? (
          <Caption style={{ color: theme.colors.primary, fontWeight: '600' }}>Dev code: {params.dev_otp}</Caption>
        ) : null}
      </View>
      <View style={{ flex: 1 }} />
      <View style={{ gap: 10, paddingBottom: 12 }}>
        {seconds <= 0 ? (
          <Pressable onPress={resend}>
            <Caption style={styles.resend}>{t('didntGet')}</Caption>
          </Pressable>
        ) : null}
        <Button label={busy ? t('verifying') : t('verify')} disabled={code.length < 6 || busy} loading={busy} onPress={verify} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  edit: { color: theme.colors.primary, fontWeight: '600' },
  label: { fontWeight: '600', color: theme.colors.ink, marginTop: 6 },
  hintRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  resend: { textAlign: 'center', color: theme.colors.primary },
});
