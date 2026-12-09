import { useState } from 'react';
import { View, StyleSheet, Pressable, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, H1, Body, Caption, Card, BackButton, theme } from '@skydrop/ui-native';
import { formatPaise } from '@skydrop/shared';

// C07 Product list (category: Fever and pain).
interface Product {
  id: string;
  name: string;
  paise: number;
  grams: number;
  tag?: { label: string; kind: 'generic' | 'rx' };
  sub?: string;
}
const PRODUCTS: Product[] = [
  { id: 'prd_para', name: 'Paracetamol 650 mg · 15 tablets', paise: 3000, grams: 40, tag: { label: 'Generic – saves ₹18', kind: 'generic' } },
  { id: 'prd_ibu', name: 'Ibuprofen 400 mg · 10 tablets', paise: 2400, grams: 25, sub: 'For pain and swelling' },
  { id: 'prd_diclo', name: 'Diclofenac gel 30 g', paise: 6600, grams: 45, tag: { label: 'Needs prescription', kind: 'rx' } },
];
const FILTERS = ['All', 'Tablets', 'Syrups', 'Generic (Jan Aushadhi)'];

export default function Products() {
  const router = useRouter();
  const [qty, setQty] = useState<Record<string, number>>({ prd_para: 2 });
  const [filter, setFilter] = useState('All');

  const count = Object.values(qty).reduce((a, b) => a + b, 0);
  const total = PRODUCTS.reduce((sum, p) => sum + (qty[p.id] ?? 0) * p.paise, 0);
  const add = (id: string, d: number) =>
    setQty((q) => ({ ...q, [id]: Math.max(0, (q[id] ?? 0) + d) }));

  return (
    <Screen padded={false}>
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <BackButton onPress={() => router.back()} />
          <H1 style={{ flex: 1, fontSize: 24 }}>Fever and pain</H1>
          <Pressable style={styles.round} onPress={() => router.push('/search')}>
            <Ionicons name="search" size={20} color={theme.colors.ink} />
          </Pressable>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
          {FILTERS.map((f) => {
            const on = filter === f;
            return (
              <Pressable key={f} onPress={() => setFilter(f)} style={[styles.chip, on && styles.chipOn]}>
                {on ? <Ionicons name="checkmark" size={14} color={theme.colors.primary} /> : null}
                <Caption style={[styles.chipText, on && { color: theme.colors.primary }]}>{f}</Caption>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView contentContainerStyle={styles.list}>
        {PRODUCTS.map((p) => (
          <Card key={p.id} style={styles.productRow}>
            <View style={styles.thumb} />
            <View style={{ flex: 1, gap: 4 }}>
              <Body style={{ fontWeight: '600' }}>{p.name}</Body>
              {p.tag ? (
                <View style={[styles.badge, p.tag.kind === 'rx' ? styles.badgeRx : styles.badgeGeneric]}>
                  {p.tag.kind === 'rx' ? (
                    <Ionicons name="document-text-outline" size={12} color={theme.modes.drone} />
                  ) : null}
                  <Caption style={{ fontWeight: '700', color: p.tag.kind === 'rx' ? theme.modes.drone : theme.colors.success }}>
                    {p.tag.label}
                  </Caption>
                </View>
              ) : p.sub ? (
                <Caption>{p.sub}</Caption>
              ) : null}
              <View style={styles.priceRow}>
                <Body style={{ fontWeight: '700', fontSize: 17 }}>
                  {formatPaise(p.paise)} <Caption>· {p.grams} g</Caption>
                </Body>
                {qty[p.id] ? (
                  <View style={styles.stepper}>
                    <Pressable onPress={() => add(p.id, -1)} style={styles.stepBtn}>
                      <Body style={styles.stepTxt}>–</Body>
                    </Pressable>
                    <Body style={{ fontWeight: '700', width: 22, textAlign: 'center' }}>{qty[p.id]}</Body>
                    <Pressable onPress={() => add(p.id, 1)} style={styles.stepBtn}>
                      <Body style={styles.stepTxt}>+</Body>
                    </Pressable>
                  </View>
                ) : (
                  <Pressable onPress={() => add(p.id, 1)} style={styles.addBtn}>
                    <Body style={{ fontWeight: '600', color: theme.colors.ink }}>Add</Body>
                  </Pressable>
                )}
              </View>
            </View>
          </Card>
        ))}
      </ScrollView>

      {count > 0 ? (
        <View style={styles.footer}>
          <Pressable style={styles.cartBar} onPress={() => router.push('/cart')}>
            <Body style={{ color: '#fff' }}>
              <Body style={{ color: '#fff', fontWeight: '700' }}>{count} items</Body> · {formatPaise(total)}
            </Body>
            <Body style={{ color: theme.colors.accent, fontWeight: '700' }}>View cart →</Body>
          </Pressable>
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 20, paddingTop: 16, gap: 14 },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  round: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filters: { gap: 8, paddingRight: 20 },
  chip: {
    height: 36,
    paddingHorizontal: 14,
    borderRadius: 18,
    backgroundColor: '#EFEAE1',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  chipOn: { backgroundColor: theme.colors.surfaceAlt, borderWidth: 1.5, borderColor: theme.colors.primary },
  chipText: { fontWeight: '600', color: theme.colors.ink },
  list: { padding: 20, gap: 10 },
  productRow: { flexDirection: 'row', gap: 12 },
  thumb: { width: 76, height: 76, borderRadius: 14, backgroundColor: '#EFEAE1' },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 },
  badgeGeneric: { backgroundColor: '#E3F5EE' },
  badgeRx: { backgroundColor: '#EEEBFE' },
  priceRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 2 },
  addBtn: { height: 40, paddingHorizontal: 20, borderRadius: 20, backgroundColor: theme.colors.accent, justifyContent: 'center' },
  stepper: { height: 40, borderRadius: 20, backgroundColor: theme.colors.accent, flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 4 },
  stepBtn: { width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.5)', alignItems: 'center', justifyContent: 'center' },
  stepTxt: { fontSize: 18, fontWeight: '700', color: theme.colors.ink },
  footer: { padding: 20, paddingTop: 12 },
  cartBar: {
    height: 56,
    borderRadius: 28,
    backgroundColor: theme.colors.ink,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },
});
