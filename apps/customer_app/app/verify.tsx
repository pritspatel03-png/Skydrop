import { preview } from '../visual/seed';
import { useEffect, useState } from 'react';
import { Modal, View, StyleSheet, Pressable } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import {
  Sheet,
  H2,
  Screen,
  H1,
  Body,
  Caption,
  Button,
  OtpInput,
  BackButton,
  theme,
  Shake,
  haptics,
} from '@skydrop/ui-native';
import { ApiError } from '@skydrop/shared';
import { requestOtp, verifyOtp } from '../lib/auth';
import { useT } from '../lib/i18n';

// C04 Enter code -> POST /auth/otp/verify.
export default function Verify() {
  const router = useRouter();
  const t = useT();
  const params = useLocalSearchParams<{
    request_id: string;
    phone: string;
    resend_after: string;
    dev_otp: string;
  }>();
  const phone = params.phone ?? (preview() ? '+91 98250 12345' : '');

  const [requestId, setRequestId] = useState(params.request_id ?? '');
  const [code, setCode] = useState(
    preview('C04') ? '4829' : preview('C04b--wrong-code') ? '482910' : '',
  );
  const [error, setError] = useState<string | null>(
    preview('C04b--wrong-code')
      ? t('wrongCode', { n: 2 })
      : preview('C04b--expired')
        ? t('expired')
        : null,
  );
  const [expired, setExpired] = useState(preview('C04b--expired'));
  const [wrong, setWrong] = useState(preview('C04b--wrong-code'));
  const [busy, setBusy] = useState(false);
  const [seconds, setSeconds] = useState(
    preview('C04b--expired') ? 0 : Number(params.resend_after ?? (preview() ? 24 : 30)),
  );

  useEffect(() => {
    if (preview() || seconds <= 0) return;
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds]);

  useEffect(() => {
    if (error) haptics.error();
  }, [error]); // M4

  const verify = async () => {
    setError(null);
    setBusy(true);
    try {
      const user = await verifyOtp(requestId, phone, code);
      router.replace(user.is_new || !user.default_drop_point_id ? '/drop-point' : '/home');
    } catch (e) {
      if (e instanceof ApiError) {
        if (e.code === 'INVALID_OTP') {
          setWrong(true);
          const left = (e.details?.attempts_left as number | undefined) ?? 0;
          setError(t('wrongCode', { n: left }));
        } else if (e.code === 'OTP_EXPIRED') {
          setExpired(true);
          setError(t('expired'));
        } else if (e.code === 'TOO_MANY_ATTEMPTS') setError(t('tooMany'));
        else if (e.code === 'OTP_ALREADY_USED') setError(t('alreadyUsed'));
        else setError(e.message);
      } else setError(t('couldNotVerify'));
    } finally {
      setBusy(false);
    }
  };

  const [help, setHelp] = useState(preview('S1x-08--didnt-get-code'));
  const resend = async () => {
    if (busy || seconds > 0) return;
    setBusy(true);
    try {
      const r = await requestOtp(phone);
      setExpired(false);
      setWrong(false);
      setError(null);
      setRequestId(r.request_id);
      setCode('');
      setSeconds(r.resend_after);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not resend the code.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen avoidKeyboard>
      <View style={{ gap: 14 }}>
        <BackButton onPress={() => router.back()} />
        <H1>{t('enterCode')}</H1>
        <Body style={{ color: theme.colors.muted }}>
          {t('sentTo', { phone })}
          {'  '}
          <Caption style={styles.edit} onPress={() => router.back()}>
            {t('edit')}
          </Caption>
        </Body>
        {!(wrong || expired) && <Caption style={styles.label}>{t('sixDigit')}</Caption>}
        {expired ? (
          <View style={{ gap: 10, flexDirection: 'row' }}>
            {Array.from({ length: 6 }, (_, i) => (
              <View
                key={i}
                style={{ flex: 1, height: 60, borderRadius: 14, backgroundColor: '#EFEAE1' }}
              />
            ))}
          </View>
        ) : (
          <Shake trigger={error} testID="otp-shake">
            <OtpInput
              autoFocus={!preview()}
              value={code}
              onChange={(c) => {
                setWrong(false);
                setCode(c);
                setError(null);
              }}
              error={!!error}
            />
          </Shake>
        )}
        {expired && (
          <View
            style={{
              flexDirection: 'row',
              gap: 12,
              padding: 16,
              borderRadius: 18,
              backgroundColor: '#FFF1D6',
            }}
          >
            <Ionicons name="warning-outline" size={20} color="#985000" />
            <View style={{ flex: 1, gap: 5 }}>
              <Body style={{ fontWeight: '700', color: '#985000' }}>{t('codeExpiredTitle')}</Body>
              <Caption style={{ color: '#985000' }}>{t('codeExpiredHint')}</Caption>
            </View>
          </View>
        )}
        {expired && error === t('expired') ? null : error ? (
          <View style={styles.hintRow}>
            <Ionicons name="alert-circle" size={18} color={theme.colors.error} />
            <Caption style={{ color: theme.colors.error }}>{error}</Caption>
          </View>
        ) : (
          <View style={styles.hintRow}>
            <Ionicons name="time-outline" size={18} color={theme.colors.primary} />
            <Caption>
              {seconds > 0
                ? t('resendIn', { time: `0:${String(seconds).padStart(2, '0')}` })
                : t('canResendNow')}
            </Caption>
          </View>
        )}
        {params.dev_otp ? (
          <Caption style={{ color: theme.colors.primary, fontWeight: '600' }}>
            Dev code: {params.dev_otp}
          </Caption>
        ) : null}
      </View>
      <View style={{ flex: 1 }} />
      <View style={{ gap: 10, paddingBottom: 12 }}>
        {expired ? (
          <Button
            disabled={busy || seconds > 0}
            label={
              seconds > 0
                ? t('resendIn', { time: '0:' + String(seconds).padStart(2, '0') })
                : t('newCode')
            }
            onPress={resend}
          />
        ) : wrong ? (
          <Pressable
            style={{
              borderRadius: 28,
              borderWidth: 1,
              borderColor: '#E3DED4',
              backgroundColor: '#fff',
              alignItems: 'center',
              justifyContent: 'center',
              height: 52,
            }}
            onPress={() => {
              setWrong(false);
              setCode('');
              setError(null);
            }}
          >
            <Body style={{ fontWeight: '600' }}>{t('tryAgainCode')}</Body>
          </Pressable>
        ) : (
          <Button
            label={busy ? t('verifying') : t('verify')}
            disabled={code.length < 6 || busy}
            loading={busy}
            onPress={verify}
          />
        )}
        <Pressable
          disabled={busy}
          onPress={() => (expired ? router.back() : setHelp(true))}
          style={{ minHeight: 48, justifyContent: 'center' }}
        >
          <Caption style={styles.resend}>{expired ? t('differentNumber') : t('otpHelp')}</Caption>
        </Pressable>
      </View>
      <Modal visible={help} transparent onRequestClose={() => setHelp(false)}>
        <View style={{ flex: 1, backgroundColor: '#0E1B2C70', justifyContent: 'flex-end' }}>
          <Pressable
            accessibilityLabel="Close"
            style={StyleSheet.absoluteFill}
            onPress={() => setHelp(false)}
          />
          <Sheet style={{ paddingBottom: 52 }}>
            <H2>{t('otpHelp')}</H2>
            {[
              [t('checkNumber'), phone],
              [t('waitMoment'), t('smsDelay')],
              [t('blockedSms'), t('spamSms')],
              [t('signal'), t('betterSignal')],
            ].map(([title, sub], i) => (
              <View
                key={title}
                style={{
                  flexDirection: 'row',
                  gap: 14,
                  alignItems: 'center',
                  minHeight: 62,
                  borderBottomColor: '#EFEAE1',
                  borderBottomWidth: 1,
                }}
              >
                <Ionicons
                  name={
                    (
                      [
                        'phone-portrait-outline',
                        'time-outline',
                        'chatbox-outline',
                        'cellular-outline',
                      ] as const
                    )[i]
                  }
                  size={20}
                  color={theme.colors.primary}
                />
                <View style={{ flex: 1 }}>
                  <Body style={{ fontWeight: '600' }}>{title}</Body>
                  <Caption>{sub}</Caption>
                </View>
                {i === 0 && (
                  <Pressable
                    onPress={() => {
                      setHelp(false);
                      router.back();
                    }}
                  >
                    <Caption style={styles.edit}>{t('edit')}</Caption>
                  </Pressable>
                )}
              </View>
            ))}
            <Button
              disabled={seconds > 0}
              label={
                seconds > 0
                  ? t('resendIn', { time: '0:' + String(seconds).padStart(2, '0') })
                  : t('resendCode')
              }
              onPress={() => {
                setHelp(false);
                void resend();
              }}
            />
          </Sheet>
        </View>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  edit: { color: theme.colors.primary, fontWeight: '600' },
  label: { fontWeight: '600', color: theme.colors.ink, marginTop: 6 },
  hintRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  resend: { textAlign: 'center', color: theme.colors.primary },
});
