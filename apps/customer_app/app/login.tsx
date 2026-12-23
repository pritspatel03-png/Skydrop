import { preview } from '../visual/seed';
import { useState } from 'react';
import { View, StyleSheet, Pressable, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, H1, Body, Caption, Button, Field, Logo, theme } from '@skydrop/ui-native';
import { ApiError } from '@skydrop/shared';
import { requestOtp } from '../lib/auth';
import { useT } from '../lib/i18n';

// Allowed countries (matches the API's ALLOWED_PHONE_PREFIXES). The picker only
// shows when there is more than one.
const COUNTRIES = [
  { cc: '+91', flag: '🇮🇳', label: 'India', placeholder: '98250 12345', re: /^[6-9]\d{9}$/ },
  { cc: '+1', flag: '🇨🇦', label: 'Canada', placeholder: '514 555 0123', re: /^\d{10}$/ },
];

// C03 Enter mobile number -> POST /auth/otp/request.
export default function Phone() {
  const router = useRouter();
  const t = useT();
  const [country, setCountry] = useState(COUNTRIES[0]);
  const [picking, setPicking] = useState(false);
  const [phone, setPhone] = useState(preview() ? '98250 12345' : '');
  const [focused, setFocused] = useState(preview('C03'));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(preview('S1x-08--too-many-requests') ? 'Too many codes requested. Try again in 8:42.' : null);
  const digits = phone.replace(/\D/g, '');
  const valid = country.re.test(digits);

  const send = async () => {
    setError(null);
    setBusy(true);
    try {
      const full = `${country.cc}${digits}`;
      const r = await requestOtp(full);
      router.push({
        pathname: '/verify',
        params: { request_id: r.request_id, phone: full, resend_after: String(r.resend_after), dev_otp: r.dev_otp ?? '' },
      });
    } catch (e) {
      setError(
        e instanceof ApiError
          ? e.code === 'INVALID_PHONE'
            ? t('invalidPhone')
            : e.message
          : t('couldNotSend'),
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen avoidKeyboard>
      <View style={{ gap: 16 }}>
        <Logo variant="horizontal" tone="dark" size={36} style={{ marginBottom: 4 }} />
        <H1>{t('enterMobile')}</H1>
        <Body style={{ color: theme.colors.muted }}>{t('sendCodeInfo')}</Body>
        {picking && COUNTRIES.length > 1 ? (
          <View style={styles.countryRow}>
            {COUNTRIES.map((c) => {
              const on = c.cc === country.cc;
              return (
                <Pressable
                  key={c.cc}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: on }}
                  onPress={() => { setPicking(false); setCountry(c); setPhone(''); setError(null); }}
                  style={[styles.countryChip, on && styles.countryChipOn]}
                >
                  <Text style={styles.countryText}>{c.flag} {c.label} {c.cc}</Text>
                </Pressable>
              );
            })}
          </View>
        ) : null}
        <Field
          label={t('mobileNumber')}
          value={phone}
          maxLength={14}
          autoComplete="tel-national"
          onChangeText={setPhone}
          onFocus={() => { setPicking(false); setFocused(true); }}
          onBlur={() => setFocused(false)}
          focused={focused}
          keyboardType="phone-pad"
          placeholder={country.placeholder}
          style={styles.phoneInput}
          left={
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={country.label + ' ' + country.cc}
              accessibilityState={{ expanded: picking }}
              onPress={() => setPicking((open) => !open)}
              style={{ minWidth: 48, minHeight: 48, justifyContent: 'center' }}
            >
              <Caption style={styles.cc}>{country.cc} ▾</Caption>
            </Pressable>
          }
          hint={
            <>
              <Ionicons name="lock-closed-outline" size={16} color={theme.colors.muted} />
              <Caption>{t('neverShare')}</Caption>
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
        <Button label={busy ? t('sending') : t('sendCode')} disabled={!valid || busy} loading={busy} onPress={send} />
        {/* S9-FE-03: help must not wait for a sign-in. */}
        <Button label={t('loginSos')} variant="danger" onPress={() => router.push('/(tabs)/sos')} />
        <Caption style={styles.help}>{t('needHelp')}</Caption>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  phoneInput: { fontFamily: theme.fonts.semibold, fontSize: 20 },
  cc: {
    height: 32,
    paddingHorizontal: 10,
    borderRadius: 16,
    backgroundColor: theme.colors.surface,
    color: theme.colors.ink,
    fontFamily: theme.fonts.semibold,
    fontSize: 16,
    textAlignVertical: 'center',
    lineHeight: 32,
  },
  errRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  help: { textAlign: 'center', color: theme.colors.primary, textDecorationLine: 'underline' },
  countryRow: { flexDirection: 'row', gap: 10 },
  countryChip: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: theme.colors.borderInput,
    backgroundColor: theme.colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countryChipOn: { borderWidth: 2, borderColor: theme.colors.primary, backgroundColor: theme.colors.surfaceAlt },
  countryText: { fontSize: 15, fontWeight: '600', color: theme.colors.ink },
});
