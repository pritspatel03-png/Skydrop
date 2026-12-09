import { useState } from 'react';
import { View, StyleSheet, Pressable, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, H1, H2, Body, Caption, Card, Button, BackButton, theme, type DeliveryMode } from '@skydrop/ui-native';

// C08 Cart and payload meter.
const ITEMS = [
  { name: 'Paracetamol 650 mg × 2', price: '₹60' },
  { name: 'ORS sachet × 5', price: '₹105' },
  { name: 'Amlodipine 5 mg (generic)', price: '₹48' },
  { name: 'Glucometer strips × 25', price: '₹199' },
];
const PAYLOAD_KG = 1.4;
const MAX_KG = 2.5;

export default function Cart() {
  const router = useRouter();
  const [mode, setMode] = useState<DeliveryMode>('drone');
  const pct = Math.min(100, (PAYLOAD_KG / MAX_KG) * 100);

  return (
    <Screen padded={false}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.headerRow}>
          <BackButton onPress={() => router.back()} />
          <H1 style={{ fontSize: 24 }}>Your cart</H1>
          <Caption>{ITEMS.length} items</Caption>
        </View>

        <Card style={{ paddingVertical: 4 }}>
          {ITEMS.map((it, i) => (
            <View key={it.name} style={[styles.itemRow, i < ITEMS.length - 1 && styles.itemDivider]}>
              <Body style={{ flex: 1 }}>{it.name}</Body>
              <Body style={{ fontWeight: '600' }}>{it.price}</Body>
            </View>
          ))}
        </Card>

        <Card style={{ gap: 10 }}>
          <View style={styles.spaceBetween}>
            <H2 style={{ fontSize: 16 }}>Drone payload</H2>
            <Body style={{ fontWeight: '700' }}>
              {PAYLOAD_KG} / {MAX_KG} kg
            </Body>
          </View>
          <View style={styles.meter}>
            <View style={[styles.meterFill, { width: `${pct}%` }]} />
            <View style={styles.meterCap} />
          </View>
          <Caption style={{ color: theme.modes.drone, fontWeight: '600' }}>Fits in a drone</Caption>
        </Card>

        <H2 style={{ fontSize: 16 }}>How should it come?</H2>
        <View style={styles.modeGrid}>
          <ModeCard mode="drone" eta="17–26 min" selected={mode === 'drone'} onPress={() => setMode('drone')} />
          <ModeCard mode="bike" eta="28–40 min" selected={mode === 'bike'} onPress={() => setMode('bike')} />
        </View>

        <View style={styles.warn}>
          <Ionicons name="warning-outline" size={18} color="#8A5300" style={{ marginTop: 2 }} />
          <Caption style={{ color: '#8A5300', flex: 1 }}>
            Over 2.5 kg? The bar turns yellow and a bike delivers instead.
          </Caption>
        </View>

        <View style={{ gap: 6, paddingHorizontal: 2 }}>
          <Row label="Items" value="₹412" />
          <Row label="Delivery" value="₹25" />
          <View style={[styles.spaceBetween, { marginTop: 2 }]}>
            <Body style={{ fontWeight: '700', fontSize: 17 }}>Total</Body>
            <Body style={{ fontWeight: '700', fontSize: 17 }}>₹437</Body>
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Button label="Go to payment · ₹437" onPress={() => router.push('/checkout')} />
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

function ModeCard({ mode, eta, selected, onPress }: { mode: DeliveryMode; eta: string; selected: boolean; onPress: () => void }) {
  const label = mode === 'drone' ? 'Drone' : 'Bike';
  return (
    <Pressable onPress={onPress} style={[styles.modeCard, selected && { borderColor: theme.modes[mode], borderWidth: 2, backgroundColor: mode === 'drone' ? '#F3F1FE' : '#FFF8EC' }]}>
      <View style={styles.modeLabelRow}>
        <View
          style={[
            styles.modeShape,
            { backgroundColor: theme.modes[mode] },
            mode === 'drone' ? { transform: [{ rotate: '45deg' }] } : { borderRadius: 999 },
          ]}
        />
        <Body style={{ fontWeight: '700' }}>{label}</Body>
      </View>
      <Caption>{eta}</Caption>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, gap: 12 },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  itemRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, paddingHorizontal: 10 },
  itemDivider: { borderBottomWidth: 1, borderBottomColor: '#F1EDE6' },
  spaceBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  meter: { height: 14, borderRadius: 7, backgroundColor: '#EFEAE1', justifyContent: 'center' },
  meterFill: { position: 'absolute', left: 0, height: 14, borderRadius: 7, backgroundColor: '#7C6CF2' },
  meterCap: { position: 'absolute', right: 0, width: 3, height: 22, borderRadius: 2, backgroundColor: theme.colors.ink },
  modeGrid: { flexDirection: 'row', gap: 10 },
  modeCard: { flex: 1, borderRadius: 20, borderWidth: 1.5, borderColor: theme.colors.border, backgroundColor: theme.colors.surface, padding: 12, gap: 6 },
  modeLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  modeShape: { width: 14, height: 14 },
  warn: { flexDirection: 'row', gap: 10, borderRadius: 20, backgroundColor: '#FFF1D6', padding: 12 },
  footer: { padding: 20, paddingTop: 12 },
});
