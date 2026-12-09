import { useState } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, H1, H2, Body, Caption, Card, Field, Button, BackButton, ModeBadge, theme } from '@skydrop/ui-native';
import { useAppStore } from '../lib/store';

// C09 Checkout. Stripe Payment Sheet replaces these raw fields in Sprint 5
// (S5-FE-01); here it is a test-mode visual with a demo card prefilled.
export default function Checkout() {
  const router = useRouter();
  const dropPoint = useAppStore((s) => s.dropPoint) ?? 'Drop point, Swastik Cross Roads';
  const [card, setCard] = useState('4242 4242 4242 4242');
  const [exp, setExp] = useState('12 / 28');
  const [cvc, setCvc] = useState('123');

  return (
    <Screen padded={false}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.headerRow}>
          <BackButton onPress={() => router.back()} />
          <H1 style={{ fontSize: 24 }}>Checkout</H1>
        </View>

        <Card style={styles.rowCard}>
          <View style={{ flex: 1 }}>
            <Caption style={styles.kicker}>Deliver to</Caption>
            <Body style={{ fontWeight: '600' }}>{dropPoint}</Body>
          </View>
          <Caption style={styles.link} onPress={() => router.push('/drop-point')}>Change</Caption>
        </Card>

        <Card style={styles.rowCard}>
          <View style={{ flex: 1 }}>
            <Caption style={styles.kicker}>Delivery</Caption>
            <Body style={{ fontWeight: '600' }}>Arrives in 17–26 min</Body>
          </View>
          <ModeBadge mode="drone" />
        </Card>

        <Card style={{ gap: 10 }}>
          <View style={styles.spaceBetween}>
            <H2 style={{ fontSize: 16 }}>Pay with card</H2>
            <Caption style={styles.testBadge}>Test mode – no real money</Caption>
          </View>
          <Field label="Card number" value={card} onChangeText={setCard} keyboardType="number-pad" />
          <View style={styles.pair}>
            <View style={{ flex: 1 }}>
              <Field label="Expiry" value={exp} onChangeText={setExp} />
            </View>
            <View style={{ flex: 1 }}>
              <Field label="CVC" value={cvc} onChangeText={setCvc} keyboardType="number-pad" />
            </View>
          </View>
        </Card>

        <Card style={{ gap: 6 }}>
          <Row label="Items" value="₹412" />
          <Row label="Delivery" value="₹25" />
          <View style={[styles.spaceBetween, styles.totalRow]}>
            <Body style={{ fontWeight: '700', fontSize: 17 }}>Total</Body>
            <Body style={{ fontWeight: '700', fontSize: 17 }}>₹437</Body>
          </View>
        </Card>

        <View style={styles.trust}>
          <View style={styles.trustItem}>
            <Ionicons name="lock-closed-outline" size={14} color={theme.colors.muted} />
            <Caption style={{ fontWeight: '600' }}>Secure payment</Caption>
          </View>
          <View style={styles.trustItem}>
            <Ionicons name="checkmark" size={14} color={theme.colors.success} />
            <Caption style={{ fontWeight: '600' }}>Pharmacist checked</Caption>
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Button label="Pay ₹437" onPress={() => router.replace('/order-placed')} />
      </View>
    </Screen>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.spaceBetween}>
      <Caption>{label}</Caption>
      <Body>{value}</Body>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, gap: 12 },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  rowCard: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  kicker: { fontWeight: '600' },
  link: { color: theme.colors.primary, fontWeight: '600' },
  spaceBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  testBadge: { color: '#8A5300', backgroundColor: '#FFF1D6', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 10, fontWeight: '700', overflow: 'hidden' },
  pair: { flexDirection: 'row', gap: 10 },
  totalRow: { paddingTop: 6, borderTopWidth: 1, borderTopColor: '#E3DED4', borderStyle: 'dashed' },
  trust: { flexDirection: 'row', justifyContent: 'center', gap: 18 },
  trustItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  footer: { padding: 20, paddingTop: 12 },
});
