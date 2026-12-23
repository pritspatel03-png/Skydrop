import { useEffect, useState } from 'react';
import { Modal, View, StyleSheet, Pressable } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Sheet, H2, Body, Caption, Button, theme, haptics } from '@skydrop/ui-native';
import { ApiError } from '@skydrop/shared';
import { Code } from '../components/design/RC01';
import { requestOtp, verifyOtp } from '../lib/auth';
import { useT } from '../lib/i18n';

// RC-01 code state -> POST /auth/otp/verify.
export default function Verify() {
  const router = useRouter();
  const t = useT();
  const params = useLocalSearchParams<{
    request_id: string;
    phone: string;
    resend_after: string;
    dev_otp: string;
  }>();
  const phone = params.phone ?? '';

  const [requestId, setRequestId] = useState(params.request_id ?? '');
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [expired, setExpired] = useState(false);
  const [busy, setBusy] = useState(false);
  const [seconds, setSeconds] = useState(Number(params.resend_after ?? 30));

  useEffect(() => {
    if (seconds <= 0) return;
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

  const [help, setHelp] = useState(false);
  const resend = async () => {
    if (busy || seconds > 0) return;
    setBusy(true);
    try {
      const r = await requestOtp(phone);
      setExpired(false);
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

  const local = phone.replace(/^\+(91|1)/, '');
  return (
    <>
      <Code
        code={code}
        onCode={(v) => {
          setCode(v);
          setError(null);
        }}
        sentTo={local.length === 10 ? `${local.slice(0, 5)} ${local.slice(5)}` : local}
        devCode={params.dev_otp || undefined}
        error={error}
        seconds={seconds}
        busy={busy}
        cta={expired ? t('newCode') : busy ? t('verifying') : t('signIn')}
        canSubmit={expired ? !busy && seconds <= 0 : code.length === 6 && !busy}
        onSubmit={expired ? resend : verify}
        onResend={resend}
        onChange={() => router.back()}
        onHelp={() => setHelp(true)}
      />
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
    </>
  );
}

const styles = StyleSheet.create({
  edit: { color: theme.colors.primary, fontWeight: '600' },
});
