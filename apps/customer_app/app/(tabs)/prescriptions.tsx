import { View, StyleSheet } from 'react-native';
import { FileText } from 'lucide-react-native';
import { Screen, H2, Body, theme } from '@skydrop/ui-native';

// Prescriptions tab. Upload + pharmacist review arrive in a later sprint.
export default function Prescriptions() {
  return (
    <Screen>
      <View style={styles.center}>
        <View style={styles.circle}>
          <FileText size={44} color={theme.colors.primary} strokeWidth={2} />
        </View>
        <H2>Prescriptions</H2>
        <Body style={{ color: theme.colors.muted, textAlign: 'center' }}>
          Upload a prescription and a pharmacist checks every order. Coming soon.
        </Body>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14, paddingHorizontal: 24 },
  circle: { width: 120, height: 120, borderRadius: 60, backgroundColor: theme.colors.surfaceAlt, alignItems: 'center', justifyContent: 'center' },
});
