import React from 'react';
import { StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';
import { theme } from './theme';

export interface FieldProps extends TextInputProps {
  label?: string;
  hint?: React.ReactNode;
  focused?: boolean;
  left?: React.ReactNode;
}

// Labelled text input on the Patang sand fill, with an optional blue focus ring.
export function Field({ label, hint, focused, left, style, ...rest }: FieldProps) {
  return (
    <View style={styles.wrap}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <View style={[styles.box, focused && styles.boxFocused]}>
        {left}
        <TextInput
          placeholderTextColor={theme.colors.muted}
          style={[styles.input, style]}
          {...rest}
        />
      </View>
      {hint ? <View style={styles.hint}>{hint}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 8 },
  label: { fontFamily: theme.fonts.semibold, fontSize: 14, color: theme.colors.ink },
  box: {
    minHeight: 56,
    borderRadius: theme.radius.input,
    backgroundColor: '#EFEAE1',
    borderWidth: 2,
    borderColor: 'transparent',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
  },
  boxFocused: { borderColor: theme.colors.primary },
  input: { flex: 1, fontFamily: theme.fonts.regular, fontSize: 16, color: theme.colors.ink },
  hint: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
