import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View, type ViewProps } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { theme } from './theme';

interface ScreenProps extends ViewProps {
  /** horizontal+top padding (20px). Off for edge-to-edge maps/headers. Default true. */
  padded?: boolean;
  scroll?: boolean;
  avoidKeyboard?: boolean;
}

// Safe-area wrapper on the Patang cream background.
export function Screen({ style, children, padded = true, scroll = false, avoidKeyboard = false, ...rest }: ScreenProps) {
  const inner = (
    <View style={[avoidKeyboard || scroll ? styles.grow : styles.body, padded && styles.padded, style]} {...rest}>
      {children}
    </View>
  );
  if (avoidKeyboard) {
    return (
      <KeyboardAvoidingView style={styles.safe} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <SafeAreaView style={styles.safe}>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.grow}>
            {inner}
          </ScrollView>
        </SafeAreaView>
      </KeyboardAvoidingView>
    );
  }
  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right', 'bottom']}>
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
