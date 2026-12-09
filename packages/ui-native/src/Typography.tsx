import { StyleSheet, Text, type TextProps } from 'react-native';
import { theme } from './theme';

// Patang type scale. H1/H2 use the heading family (Plus Jakarta Sans once the
// font is loaded; falls back to system weight until then).
export function H1({ style, ...p }: TextProps) {
  return <Text style={[styles.h1, style]} {...p} />;
}
export function H2({ style, ...p }: TextProps) {
  return <Text style={[styles.h2, style]} {...p} />;
}
export function Body({ style, ...p }: TextProps) {
  return <Text style={[styles.body, style]} {...p} />;
}
export function Caption({ style, ...p }: TextProps) {
  return <Text style={[styles.caption, style]} {...p} />;
}

const styles = StyleSheet.create({
  h1: {
    fontFamily: theme.font.heading,
    fontSize: theme.font.sizes.h1.size,
    fontWeight: '700',
    color: theme.colors.ink,
  },
  h2: {
    fontFamily: theme.font.heading,
    fontSize: theme.font.sizes.h2.size,
    fontWeight: '700',
    color: theme.colors.ink,
  },
  body: { fontSize: theme.font.sizes.body.size, color: theme.colors.ink },
  caption: { fontSize: theme.font.sizes.caption.size, color: theme.colors.muted },
});
