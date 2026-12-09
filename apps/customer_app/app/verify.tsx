import { useEffect, useState } from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, H1, Body, Caption, Button, OtpInput, BackButton, theme } from '@skydrop/ui-native';

// C04 Enter code (+ C04b wrong-code state). Enter 000000 to see the error state.
export default function Verify() {
  const router = useRouter();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [seconds, setSeconds] = useState(24);

  useEffect(() => {
    if (seconds <= 0) return;
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds]);

  const verify = () => {
    if (code === '000000') {
      setError('That code is wrong or expired. Request a new one.');
      return;
    }
    router.replace('/drop-point');
  };

  return (
    <Screen>
      <View style={{ gap: 14 }}>
        <BackButton onPress={() => router.back()} />
        <H1>Enter the code</H1>
        <Body style={{ color: theme.colors.muted }}>
          Sent to +91 98250 12345{'  '}
          <Caption style={styles.edit} onPress={() => router.back()}>
            Edit
          </Caption>
        </Body>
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
            <Caption>{seconds > 0 ? `Resend code in 0:${String(seconds).padStart(2, '0')}` : 'You can resend now'}</Caption>
          </View>
        )}
      </View>
      <View style={{ flex: 1 }} />
      <View style={{ gap: 10, paddingBottom: 12 }}>
        {seconds <= 0 || error ? (
          <Pressable onPress={() => { setSeconds(24); setCode(''); setError(null); }}>
            <Caption style={styles.resend}>Didn&apos;t get the code? Resend</Caption>
          </Pressable>
        ) : null}
        <Button label="Verify" disabled={code.length < 6} onPress={verify} />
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
