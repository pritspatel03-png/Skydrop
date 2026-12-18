import { preview } from '../../visual/seed';
import { useState } from 'react';
import { View, StyleSheet, ScrollView, ActivityIndicator, Pressable, Text } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { Screen, H1, Body, Caption, Card, Button, BackButton, theme } from '@skydrop/ui-native';
import { formatPaise, formatGrams } from '@skydrop/shared';
import { useAppStore } from '../../lib/store';
import { getProduct } from '../../lib/catalog';
import { ProductImage } from '../../components/ProductImage';

// Product detail. Stepper is capped at min(max_qty_per_order, available_qty).
export default function Product() {
  const { id: routeId } = useLocalSearchParams<{ id: string }>();
  const id = preview() ? 'para' : routeId;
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

  const inCart = cart.find((c) => c.product_id === id)?.qty ?? 0;
  const [pick, setPick] = useState(1);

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
        <ProductImage url={p.image_url} style={styles.image} iconSize={72} />
        <H1 style={{ fontSize: 26 }}>{p.name}</H1>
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
          <Button label="Out of stock" disabled style={{ flex: 1 }} />
        ) : (
          <>
            <View style={styles.stepper}>
              <Pressable accessibilityLabel="Remove one" hitSlop={8} onPress={() => setPick((q) => Math.max(1, q - 1))} style={styles.stepBtn}>
                <Text style={styles.stepTxt}>−</Text>
              </Pressable>
              <Text style={styles.stepCount}>{pick}</Text>
              <Pressable accessibilityLabel="Add one" hitSlop={8} disabled={pick >= cap} onPress={() => setPick((q) => Math.min(cap, q + 1))} style={styles.stepBtn}>
                <Text style={styles.stepTxt}>+</Text>
              </Pressable>
            </View>
            <Button
              label={inCart > 0 ? `Update · ${formatPaise(p.price_paise * pick)}` : `Add to cart · ${formatPaise(p.price_paise * pick)}`}
              style={{ flex: 1 }}
              onPress={() => {
                if (inCart > 0) setQty(p.id, pick);
                else addToCart({ product_id: p.id, name: p.name, price_paise: p.price_paise }, pick);
              }}
            />
          </>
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
  image: { height: 230, borderRadius: 20, backgroundColor: theme.colors.surfaceAlt },
  mrp: { textDecorationLine: 'line-through', color: theme.colors.muted },
  rx: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#EEEBFE', borderRadius: 12, padding: 12 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  footer: {
    flexDirection: 'row', alignItems: 'center', gap: 12, padding: 20, paddingTop: 12,
    borderTopWidth: 1, borderTopColor: theme.colors.border, backgroundColor: theme.colors.surface,
  },
  stepper: {
    flexDirection: 'row', alignItems: 'center', height: 48, borderRadius: 24,
    backgroundColor: theme.colors.accent, paddingHorizontal: 4,
  },
  stepBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  stepTxt: { fontFamily: theme.fonts.bold, fontSize: 22, color: theme.colors.ink },
  stepCount: { fontFamily: theme.fonts.bold, fontSize: 16, color: theme.colors.ink, minWidth: 22, textAlign: 'center' },
});
