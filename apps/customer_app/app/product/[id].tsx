import { View, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { Screen, H1, Body, Caption, Card, Button, BackButton, theme } from '@skydrop/ui-native';
import { formatPaise, formatGrams } from '@skydrop/shared';
import { useAppStore } from '../../lib/store';
import { getProduct } from '../../lib/catalog';

// Product detail. Stepper is capped at min(max_qty_per_order, available_qty).
export default function Product() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const hubId = useAppStore((s) => s.defaultDropPoint?.hub_id);
  const cart = useAppStore((s) => s.cart);
  const addToCart = useAppStore((s) => s.addToCart);
  const setQty = useAppStore((s) => s.setQty);

  const { data: p, isLoading, error } = useQuery({
    queryKey: ['product', id, hubId],
    queryFn: () => getProduct(id!, hubId!),
    enabled: !!id && !!hubId,
  });

  const qty = cart.find((c) => c.product_id === id)?.qty ?? 0;

  if (isLoading || !hubId) {
    return (
      <Screen>
        <BackButton onPress={() => router.back()} />
        <ActivityIndicator color={theme.colors.primary} style={{ marginTop: 40 }} />
      </Screen>
    );
  }
  if (error || !p) {
    return (
      <Screen>
        <BackButton onPress={() => router.back()} />
        <Caption style={{ marginTop: 20, color: theme.colors.muted }}>Could not load this product.</Caption>
      </Screen>
    );
  }

  const cap = Math.min(p.max_qty_per_order, p.available_qty);

  return (
    <Screen padded={false}>
      <ScrollView contentContainerStyle={styles.content}>
        <BackButton onPress={() => router.back()} />
        <View style={styles.image} />
        <H1 style={{ fontSize: 24 }}>{p.name}</H1>
        {p.pack_size ? <Caption>{p.pack_size}</Caption> : null}
        <Body style={{ fontWeight: '700', fontSize: 20 }}>
          {formatPaise(p.price_paise)}{' '}
          {p.mrp_paise > p.price_paise ? <Caption style={styles.mrp}>{formatPaise(p.mrp_paise)}</Caption> : null}
        </Body>

        {p.needs_prescription ? (
          <View style={styles.rx}>
            <Ionicons name="document-text-outline" size={16} color={theme.modes.drone} />
            <Caption style={{ color: theme.modes.drone, fontWeight: '700', flex: 1 }}>
              Prescription needed — a pharmacist checks it before packing.
            </Caption>
          </View>
        ) : null}

        {p.description ? (
          <Card>
            <Body>{p.description}</Body>
          </Card>
        ) : null}

        <Card style={{ gap: 6 }}>
          <Row label="Weight" value={formatGrams(p.weight_g)} />
          <Row label="Max per order" value={String(p.max_qty_per_order)} />
          <Row label="In stock" value={p.in_stock ? `${p.available_qty}` : 'Out of stock'} />
        </Card>
      </ScrollView>

      <View style={styles.footer}>
        {!p.in_stock ? (
          <Button label="Out of stock" disabled />
        ) : qty > 0 ? (
          <View style={styles.stepper}>
            <Button label="–" size="md" variant="secondary" onPress={() => setQty(p.id, qty - 1)} style={{ flex: 1 }} />
            <Body style={{ fontWeight: '700', minWidth: 40, textAlign: 'center' }}>{qty}</Body>
            <Button label="+" size="md" variant="secondary" disabled={qty >= cap} onPress={() => setQty(p.id, qty + 1)} style={{ flex: 1 }} />
          </View>
        ) : (
          <Button label="Add to cart" onPress={() => addToCart({ product_id: p.id, name: p.name, price_paise: p.price_paise })} />
        )}
      </View>
    </Screen>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Caption>{label}</Caption>
      <Body style={{ fontWeight: '600' }}>{value}</Body>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, gap: 12, paddingBottom: 32 },
  image: { height: 200, borderRadius: 18, backgroundColor: '#EFEAE1' },
  mrp: { textDecorationLine: 'line-through', color: theme.colors.muted },
  rx: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#EEEBFE', borderRadius: 12, padding: 12 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  footer: { padding: 20, paddingTop: 12 },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 12 },
});
