import { ScrollView, StyleSheet, View, type ViewProps } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { theme } from './theme';

interface ScreenProps extends ViewProps {
  /** horizontal+top padding (20px). Off for edge-to-edge maps/headers. Default true. */
  padded?: boolean;
  scroll?: boolean;
}

// Safe-area wrapper on the Patang cream background.
export function Screen({ style, children, padded = true, scroll = false, ...rest }: ScreenProps) {
  const inner = (
    <View style={[styles.body, padded && styles.padded, style]} {...rest}>
      {children}
    </View>
  );
  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      {scroll ? <ScrollView contentContainerStyle={styles.grow}>{inner}</ScrollView> : inner}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: theme.colors.background },
  grow: { flexGrow: 1 },
  body: { flex: 1 },
  padded: { paddingHorizontal: 20, paddingTop: 16 },
});
