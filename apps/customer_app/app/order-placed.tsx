import { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, H1, Body, Caption, Card, Button, ModeBadge, theme, Pop, haptics } from '@skydrop/ui-native';

// C14 Order placed.
export default function OrderPlaced() {
  const router = useRouter();
  useEffect(() => { haptics.success(); }, []); // M7
  return (
    <Screen padded={false}>
      <View style={styles.hero}>
        <Pop style={styles.checkWrap} testID="order-placed-check">
          <View style={styles.checkRing} />
          <View style={styles.check}>
            <Ionicons name="checkmark" size={38} color="#fff" />
          </View>
        </Pop>
      </View>

      <View style={styles.body}>
        <H1 style={{ fontSize: 32, textAlign: 'center' }}>Order placed</H1>
        <Body style={{ color: theme.colors.muted }}>Order #SD-2417</Body>
        <ModeBadge mode="drone" note="17–26 min" />
        <Card style={styles.statusCard}>
          <View style={styles.statusIcon}>
            <Ionicons name="cube-outline" size={20} color="#8A5300" />
          </View>
          <View style={{ flex: 1 }}>
            <Body style={{ fontWeight: '700' }}>Packing now</Body>
            <Caption>A pharmacist is checking your prescription.</Caption>
          </View>
        </Card>
      </View>

      <View style={styles.footer}>
        <Button label="Track order" onPress={() => router.replace('/orders/sd-2417/track')} />
        <Button label="Back to home" variant="secondary" onPress={() => router.replace('/home')} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { height: 300, backgroundColor: theme.colors.surfaceAlt, alignItems: 'center', justifyContent: 'center' },
  checkWrap: { width: 108, height: 108, alignItems: 'center', justifyContent: 'center' },
  checkRing: { position: 'absolute', width: 108, height: 108, borderRadius: 54, backgroundColor: '#E3F5EE' },
  check: { width: 76, height: 76, borderRadius: 38, backgroundColor: theme.colors.success, alignItems: 'center', justifyContent: 'center' },
  body: { flex: 1, padding: 20, alignItems: 'center', gap: 14 },
  statusCard: { width: '100%', flexDirection: 'row', alignItems: 'center', gap: 12 },
  statusIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#FFF1D6', alignItems: 'center', justifyContent: 'center' },
  footer: { padding: 20, paddingTop: 12, gap: 10 },
});
