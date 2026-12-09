import { StyleSheet, View, type ViewProps } from 'react-native';
import { theme } from './theme';

// Presentational bottom sheet: rounded top, grab handle, soft shadow. No drag
// gesture yet (not needed for the demo flow).
export function Sheet({ style, children, ...rest }: ViewProps) {
  return (
    <View style={[styles.sheet, style]} {...rest}>
      <View style={styles.handle} />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  sheet: {
    backgroundColor: theme.colors.surface,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: theme.space(2.5),
    paddingTop: 10,
    paddingBottom: theme.space(3.5),
    gap: 12,
    shadowColor: '#0E1B2C',
    shadowOpacity: 0.14,
    shadowRadius: 40,
    shadowOffset: { width: 0, height: -16 },
    elevation: 16,
  },
  handle: {
    width: 40,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#E3DED4',
    alignSelf: 'center',
  },
});
