import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Screen, H1, Body, Caption, Card, Button, BackButton, theme } from '@skydrop/ui-native';
import { formatPaise, formatIST } from '@skydrop/shared';
import { getOrder } from '../../../lib/orders';
import { quoteCart } from '../../../lib/catalog';
import { useAppStore } from '../../../lib/store';

const TERMINAL = ['delivered', 'cancelled', 'failed'];

// Order detail (/orders/<id>/detail): items, totals and where it went. Tapping an
// order opens this; live orders jump to the tracking map, finished ones can reorder.
export default function OrderDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const addToCart = useAppStore((s) => s.addToCart);
  const [busy, setBusy] = useState(false);
  const q = useQuery({ queryKey: ['order', id], queryFn: () => getOrder(id!), enabled: !!id });

  async function reorder() {
    if (!q.data) return;
    setBusy(true);
    try {
      const quote = await quoteCart({
        drop_point_id: q.data.drop_point.id,
        items: q.data.items.map((i) => ({ product_id: i.product_id, qty: i.qty })),
        priority: false,
      });
      const ok = quote.lines.filter((l) => l.ok);
      ok.forEach((l) => addToCart({ product_id: l.product_id, name: l.name, price_paise: l.unit_price_paise }, l.qty));
      if (ok.length === 0) Alert.alert('Reorder', 'None of these items are available right now.');
      else if (ok.length < quote.lines.length) Alert.alert('Reorder', `Added ${ok.length} item(s). The rest are out of stock.`);
      router.push('/cart');
    } catch {
      Alert.alert('Reorder', 'Could not reorder right now.');
    } finally {
      setBusy(false);
    }
  }

  if (q.isLoading) {
    return <Screen><BackButton onPress={() => router.back()} /><ActivityIndicator color={theme.colors.primary} style={{ marginTop: 40 }} /></Screen>;
  }
  if (q.isError || !q.data) {
    return <Screen><BackButton onPress={() => router.back()} /><Caption style={{ marginTop: 20, color: theme.colors.muted }}>Could not load this order.</Caption></Screen>;
  }

  const o = q.data;
  const terminal = TERMINAL.includes(o.status);

  return (
    <Screen padded={false}>
      <ScrollView contentContainerStyle={styles.content}>
        <BackButton onPress={() => router.back()} />
        <View style={styles.head}>
          <H1 style={{ fontSize: 24 }}>{o.status_label || o.status}</H1>
          <Caption style={{ color: theme.colors.muted }}>{formatIST(o.created_at)}</Caption>
        </View>

        <Card style={{ gap: 2 }}>
          <Caption style={styles.sectionLabel}>Deliver to</Caption>
          <Body style={{ fontWeight: '600' }}>{o.drop_point.name}</Body>
        </Card>

        <Card style={{ gap: 12 }}>
          <Caption style={styles.sectionLabel}>Items</Caption>
          {o.items.map((it) => (
            <View key={it.product_id} style={styles.itemRow}>
              <Body style={{ flex: 1 }}>{it.qty} × {it.name}</Body>
              <Body style={{ fontWeight: '600' }}>{formatPaise(it.unit_price_paise * it.qty)}</Body>
            </View>
          ))}
        </Card>

        <Card style={{ gap: 8 }}>
          <Caption style={styles.sectionLabel}>Charges</Caption>
          <ChargeRow label="Item subtotal" value={o.totals.subtotal_paise} />
          <ChargeRow label="Delivery fee" value={o.totals.delivery_fee_paise} />
          {o.totals.priority_fee_paise > 0 ? <ChargeRow label="Priority fee" value={o.totals.priority_fee_paise} /> : null}
          <View style={styles.totalRow}>
            <Body style={{ fontWeight: '700' }}>Total paid</Body>
            <Body style={{ fontWeight: '700' }}>{formatPaise(o.totals.total_paise)}</Body>
          </View>
          <Caption style={{ color: theme.colors.muted }}>Includes GST {formatPaise(o.totals.gst_paise)} (prices are tax-inclusive)</Caption>
        </Card>

        <Text style={styles.simNote}>Simulated data</Text>
      </ScrollView>

      <View style={styles.footer}>
        {terminal ? (
          <Button label={busy ? 'Adding…' : 'Reorder'} loading={busy} onPress={reorder} />
        ) : (
          <Button label="Track live status" onPress={() => router.push(`/orders/${id}/track`)} />
        )}
      </View>
    </Screen>
  );
}

function ChargeRow({ label, value }: { label: string; value: number }) {
  return (
    <View style={styles.itemRow}>
      <Body style={{ flex: 1, color: theme.colors.muted }}>{label}</Body>
      <Body>{formatPaise(value)}</Body>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, gap: 14, paddingBottom: 24 },
  head: { gap: 4 },
  sectionLabel: { color: theme.colors.muted, fontWeight: '700', textTransform: 'uppercase', fontSize: 11, letterSpacing: 0.5 },
  itemRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: theme.colors.border, paddingTop: 10 },
  simNote: { textAlign: 'center', color: theme.colors.muted, fontSize: 12, marginTop: 4 },
  footer: { padding: 20, paddingTop: 12, borderTopWidth: 1, borderTopColor: theme.colors.border, backgroundColor: theme.colors.surface },
});
