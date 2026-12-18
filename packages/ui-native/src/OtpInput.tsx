import { useRef, type ComponentRef } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { theme } from './theme';

export interface OtpInputProps {
  value: string;
  onChange: (code: string) => void;
  length?: number;
  error?: boolean;
  autoFocus?: boolean;
}

// One hidden full-length input (so paste and SMS autofill deliver the whole code)
// rendered behind the visual digit boxes. Tapping anywhere focuses the input.
export function OtpInput({ value, onChange, length = 6, error = false, autoFocus = true }: OtpInputProps) {
  const inputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const digits = Array.from({ length }, (_, i) => value[i] ?? '');
  const focus = () => inputRef.current?.focus();

  return (
    <Pressable style={styles.wrap} onPress={focus}>
      <TextInput
        ref={inputRef}
        value={value}
        onChangeText={(t) => onChange(t.replace(/\D/g, '').slice(0, length))}
        keyboardType="number-pad"
        maxLength={length}
        autoComplete="off"
        textContentType="none"
        importantForAutofill="no"
        autoFocus={autoFocus}
        caretHidden
        accessibilityLabel="One-time code"
        style={styles.overlay}
      />
      <View style={styles.row} pointerEvents="none">
        {digits.map((d, i) => {
          const active = i === Math.min(value.length, length - 1);
          return (
            <View key={i} style={[styles.box, active && styles.boxActive, error && styles.boxError]}>
              <Text style={styles.digit}>{d}</Text>
            </View>
          );
        })}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'relative' },
  row: { flexDirection: 'row', gap: 8 },
  box: {
    flex: 1,
    maxWidth: 50,
    height: 60,
    borderRadius: theme.radius.input,
    borderWidth: 1.5,
    borderColor: '#E3DED4',
    backgroundColor: theme.colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  digit: { fontFamily: theme.fonts.bold, fontSize: 26, color: theme.colors.ink },
  boxActive: { borderWidth: 2, borderColor: theme.colors.primary },
  boxError: { borderColor: theme.colors.error },
  // Keep the input beneath the opaque boxes to hide Android composing text,
  // kept at opacity 1 — Android can ignore typing on an opacity-0 TextInput.
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    fontSize: 1,
    color: 'transparent',
    backgroundColor: 'transparent',
  },
});
