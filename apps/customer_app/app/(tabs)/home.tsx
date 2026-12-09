import type { ReactNode } from 'react';
import { View, StyleSheet, Pressable, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Screen, H1, H2, Body, Caption, Card, theme } from '@skydrop/ui-native';
import { useAppStore } from '../../lib/store';

// C06 Home.
const REORDER = [
  { name: 'Paracetamol 650', price: '₹30' },
  { name: 'ORS sachet × 5', price: '₹105' },
  { name: 'Amlodipine 5', price: '₹12' },
];

export default function Home() {
  const router = useRouter();
  const dropPoint = useAppStore((s) => s.dropPoint);
  const area = dropPoint?.split(',').pop()?.trim() || 'Navrangpura';

  return (
    <Screen padded={false}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.headerRow}>
          <Pressable style={styles.locChip} onPress={() => router.push('/drop-point')}>
            <Ionicons name="location" size={16} color={theme.colors.primary} />
            <Body style={{ fontWeight: '600', fontSize: 14 }}>{area}</Body>
            <Ionicons name="chevron-down" size={14} color={theme.colors.ink} />
          </Pressable>
          <View style={styles.avatar}>
            <Body style={{ color: theme.colors.primary, fontWeight: '700' }}>M</Body>
          </View>
        </View>

        <H1>Good morning, Meena</H1>

        <Pressable style={styles.search} onPress={() => router.push('/search')}>
          <Ionicons name="search" size={20} color={theme.colors.muted} />
          <Caption style={{ fontSize: 16, flex: 1 }}>Search medicines, tests, essentials</Caption>
          <Ionicons name="mic-outline" size={20} color={theme.colors.muted} />
        </Pressable>

        <Pressable onPress={() => router.push('/products')}>
          <Card tint={theme.colors.surfaceAlt} style={styles.rxCard}>
            <View style={styles.rxIcon}>
              <Ionicons name="document-text-outline" size={24} color="#fff" />
            </View>
            <View style={{ flex: 1 }}>
              <Body style={{ fontWeight: '700', fontSize: 18 }}>Upload prescription</Body>
              <Caption>Pharmacist checks every order</Caption>
            </View>
          </Card>
        </Pressable>

        <View style={styles.grid}>
          <Tile icon={<MaterialCommunityIcons name="pill" size={26} color={theme.colors.success} />} label="Medicines" onPress={() => router.push('/products')} />
          <Tile icon={<MaterialCommunityIcons name="test-tube" size={26} color={theme.modes.drone} />} label="Lab sample pickup" onPress={() => router.push('/products')} />
          <Tile icon={<Ionicons name="basket-outline" size={24} color="#8A5300" />} label="Daily essentials" onPress={() => router.push('/products')} />
          <Tile icon={<Ionicons name="happy-outline" size={24} color={theme.colors.error} />} label="Baby care" onPress={() => router.push('/products')} />
        </View>

        <Pressable style={styles.trackBanner} onPress={() => router.push('/orders/sd-2417/track')}>
          <View style={styles.trackDiamond} />
          <Body style={{ color: '#fff', flex: 1 }}>
            <Body style={{ color: '#fff', fontWeight: '700' }}>Drone</Body> · arriving in 17–26 min
          </Body>
          <View style={styles.trackBtn}>
            <Body style={{ color: theme.colors.ink, fontWeight: '600', fontSize: 14 }}>Track</Body>
          </View>
        </Pressable>

        <View style={styles.sectionRow}>
          <H2>Order again</H2>
          <Caption style={{ color: theme.colors.primary, fontWeight: '600' }}>See all</Caption>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
          {REORDER.map((p) => (
            <Card key={p.name} style={styles.productCard}>
              <View style={styles.productImg} />
              <Caption style={{ fontWeight: '600', color: theme.colors.ink }}>{p.name}</Caption>
              <Caption>{p.price}</Caption>
            </Card>
          ))}
        </ScrollView>
      </ScrollView>
    </Screen>
  );
}

function Tile({ icon, label, onPress }: { icon: ReactNode; label: string; onPress: () => void }) {
  return (
    <Pressable style={styles.tile} onPress={onPress}>
      {icon}
      <Body style={{ fontWeight: '600', fontSize: 15 }}>{label}</Body>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, paddingBottom: 32, gap: 14 },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  locChip: {
    height: 36,
    paddingHorizontal: 12,
    borderRadius: 18,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  search: {
    height: 50,
    borderRadius: 25,
    backgroundColor: theme.colors.surface,
    borderWidth: 1.5,
    borderColor: theme.colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
  },
  rxCard: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  rxIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  tile: {
    width: '48%',
    minHeight: 96,
    borderRadius: 20,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: 14,
    gap: 10,
    justifyContent: 'center',
  },
  trackBanner: {
    borderRadius: 20,
    backgroundColor: theme.colors.ink,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  trackDiamond: { width: 16, height: 16, borderRadius: 3, backgroundColor: '#9D90FF', transform: [{ rotate: '45deg' }] },
  trackBtn: { height: 32, paddingHorizontal: 14, borderRadius: 16, backgroundColor: theme.colors.accent, justifyContent: 'center' },
  sectionRow: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' },
  productCard: { width: 108, padding: 8, gap: 6 },
  productImg: { height: 56, borderRadius: 10, backgroundColor: '#EFEAE1' },
});
