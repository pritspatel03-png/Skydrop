import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { theme } from './theme';

// primary = marigold fill with INK text (Patang rule); dark = ink fill, white text
// (e.g. "View cart"); secondary = white with border; danger = red fill, white text.
export type ButtonVariant = 'primary' | 'dark' | 'secondary' | 'danger';

export interface ButtonProps {
  label: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  loading?: boolean;
  disabled?: boolean;
  /** lg = 52px CTA (default), md = 40px inline */
  size?: 'lg' | 'md';
  left?: React.ReactNode;
  right?: React.ReactNode;
  style?: ViewStyle;
}

const fill: Record<ButtonVariant, string> = {
  primary: theme.colors.accent,
  dark: theme.colors.ink,
  secondary: theme.colors.surface,
  danger: theme.colors.error,
};
const textColor: Record<ButtonVariant, string> = {
  primary: theme.colors.ink,
  dark: '#FFFFFF',
  secondary: theme.colors.ink,
  danger: '#FFFFFF',
};

export function Button({
  label,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  size = 'lg',
  left,
  right,
  style,
}: ButtonProps) {
  const isDisabled = disabled || loading;
  const height = size === 'lg' ? 52 : 40;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      onPress={onPress}
      style={[
        styles.base,
        { height, backgroundColor: fill[variant], opacity: isDisabled ? 0.55 : 1 },
        variant === 'secondary' && styles.border,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={textColor[variant]} />
      ) : (
        <View style={styles.row}>
          {left}
          <Text style={[styles.label, { color: textColor[variant] }]}>{label}</Text>
          {right}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: theme.spacing.minTapTarget,
    borderRadius: theme.radius.pill,
    paddingHorizontal: theme.space(2.5),
    alignItems: 'center',
    justifyContent: 'center',
  },
  border: { borderWidth: 1.5, borderColor: '#D9D3C8' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  label: { fontSize: theme.font.sizes.body.size, fontWeight: '600' },
});
