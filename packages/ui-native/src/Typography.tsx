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

// Sizes from docs/screens/TOKENS.md. RN needs the weight-specific family.
const styles = StyleSheet.create({
  h1: { fontFamily: theme.fonts.heading, fontSize: 28, lineHeight: 34, color: theme.colors.ink },
  h2: { fontFamily: theme.fonts.heading, fontSize: 22, lineHeight: 28, color: theme.colors.ink },
  body: { fontFamily: theme.fonts.regular, fontSize: 16, lineHeight: 22, color: theme.colors.ink },
  caption: { fontFamily: theme.fonts.regular, fontSize: 13, lineHeight: 18, color: theme.colors.muted },
});
