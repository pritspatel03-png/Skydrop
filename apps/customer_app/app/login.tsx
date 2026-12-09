import { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, H1, Body, Caption, Button, Field, BackButton, theme } from '@skydrop/ui-native';

// C03 Enter mobile number. Uses the native numeric keyboard (the design's
// on-screen keypad is illustrative only).
export default function Phone() {
  const router = useRouter();
  const [phone, setPhone] = useState('');
  const [focused, setFocused] = useState(false);
  const valid = phone.replace(/\D/g, '').length >= 10;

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
      </View>
      <View style={{ flex: 1 }} />
      <View style={{ gap: 10, paddingBottom: 12 }}>
        <Button label="Send code" disabled={!valid} onPress={() => router.push('/verify')} />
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
  help: { textAlign: 'center', color: theme.colors.primary },
});
