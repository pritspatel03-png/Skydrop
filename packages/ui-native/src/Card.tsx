import { StyleSheet, View, type ViewProps } from 'react-native';
import { theme } from './theme';

// White surface with the Patang hairline border. `tint` for the selected/info
// state (light blue) or a custom background.
export function Card({
  style,
  children,
  tint,
  ...rest
}: ViewProps & { tint?: string }) {
  return (
    <View style={[styles.card, tint ? { backgroundColor: tint } : null, style]} {...rest}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.space(1.75),
  },
});
