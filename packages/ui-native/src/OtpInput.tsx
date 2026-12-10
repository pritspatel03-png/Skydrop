import { useRef, type ComponentRef } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { theme } from './theme';

export interface OtpInputProps {
  value: string;
  onChange: (code: string) => void;
  length?: number;
  error?: boolean;
}

// Six-box code entry. One digit per box with auto-advance and backspace-to-prev.
export function OtpInput({ value, onChange, length = 6, error = false }: OtpInputProps) {
  const refs = useRef<(ComponentRef<typeof TextInput> | null)[]>([]);
  const digits = Array.from({ length }, (_, i) => value[i] ?? '');

  const setDigit = (i: number, char: string) => {
    const d = char.replace(/\D/g, '').slice(-1);
    const next = digits.slice();
    next[i] = d;
    onChange(next.join('').slice(0, length));
    if (d && i < length - 1) refs.current[i + 1]?.focus();
  };

  return (
    <View style={styles.row}>
      {digits.map((d, i) => {
        const active = i === value.length;
        return (
          <TextInput
            key={i}
            ref={(r) => {
              refs.current[i] = r;
            }}
            value={d}
            onChangeText={(t) => setDigit(i, t)}
            onKeyPress={({ nativeEvent }) => {
              if (nativeEvent.key === 'Backspace' && !digits[i] && i > 0) refs.current[i - 1]?.focus();
            }}
            keyboardType="number-pad"
            maxLength={1}
            accessibilityLabel={`Digit ${i + 1}`}
            style={[
              styles.box,
              active && styles.boxActive,
              error && styles.boxError,
            ]}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8 },
  box: {
    width: 50,
    height: 60,
    borderRadius: theme.radius.input,
    borderWidth: 1.5,
    borderColor: '#E3DED4',
    backgroundColor: theme.colors.surface,
    textAlign: 'center',
    fontSize: 26,
    fontWeight: '700',
    color: theme.colors.ink,
  },
  boxActive: { borderWidth: 2, borderColor: theme.colors.primary },
  boxError: { borderColor: theme.colors.error },
});
