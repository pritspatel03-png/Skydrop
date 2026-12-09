import { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, H1, Body, Caption, Button, Field, BackButton, theme } from '@skydrop/ui-native';
import { ApiError } from '@skydrop/shared';
import { requestOtp } from '../lib/auth';

// C03 Enter mobile number -> POST /auth/otp/request.
export default function Phone() {
  const router = useRouter();
  const [phone, setPhone] = useState('');
  const [focused, setFocused] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const digits = phone.replace(/\D/g, '');
  const valid = /^[6-9]\d{9}$/.test(digits);

  const send = async () => {
    setError(null);
    setBusy(true);
    try {
      const full = `+91${digits}`;
      const r = await requestOtp(full);
      router.push({
        pathname: '/verify',
        params: { request_id: r.request_id, phone: full, resend_after: String(r.resend_after), dev_otp: r.dev_otp ?? '' },
      });
    } catch (e) {
      setError(
        e instanceof ApiError
          ? e.code === 'INVALID_PHONE'
            ? 'Enter a valid Indian mobile number.'
            : e.message
          : 'Could not send the code. Please try again.',
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen>
      <View style={{ gap: 16 }}>
        <BackButton onPress={() => router.back()} />
        <H1>Enter your mobile number</H1>
        <Body style={{ color: theme.colors.muted }}>
          We will send a 6-digit code by SMS. No password needed.
        </Body>
        <Field
          label="Mobile number"
          value={phone}
          onChangeText={setPhone}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          focused={focused}
          keyboardType="phone-pad"
          placeholder="98250 12345"
          left={<Caption style={styles.cc}>+91</Caption>}
          hint={
            <>
              <Ionicons name="lock-closed-outline" size={16} color={theme.colors.muted} />
              <Caption>We never share your number.</Caption>
            </>
          }
        />
        {error ? (
          <View style={styles.errRow}>
            <Ionicons name="alert-circle" size={18} color={theme.colors.error} />
            <Caption style={{ color: theme.colors.error }}>{error}</Caption>
          </View>
        ) : null}
      </View>
      <View style={{ flex: 1 }} />
      <View style={{ gap: 10, paddingBottom: 12 }}>
        <Button label={busy ? 'Sending…' : 'Send code'} disabled={!valid || busy} loading={busy} onPress={send} />
        <Caption style={styles.help}>Need help?</Caption>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  cc: {
    height: 32,
    paddingHorizontal: 10,
    borderRadius: 16,
    backgroundColor: theme.colors.surface,
    color: theme.colors.ink,
    fontWeight: '600',
    fontSize: 16,
    textAlignVertical: 'center',
    lineHeight: 32,
  },
  errRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  help: { textAlign: 'center', color: theme.colors.primary },
});
