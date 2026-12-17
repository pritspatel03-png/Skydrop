import { useEffect, useState } from 'react';
import { View, StyleSheet, Pressable, ScrollView, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { Screen, H1, H2, Body, Caption, Card, Button, BackButton, theme, AnimatedBar, SlideBanner, RollingNumber } from '@skydrop/ui-native';
import { formatPaise } from '@skydrop/shared';
import { useAppStore } from '../lib/store';
import { quoteCart, type QuoteLine } from '../lib/catalog';

// C08 Cart + payload meter. Re-quotes on open and on every qty change (300 ms).
export default function Cart() {
  const router = useRouter();
  const drop = useAppStore((s) => s.defaultDropPoint);
  const cart = useAppStore((s) => s.cart);
  const setQty = useAppStore((s) => s.setQty);

  const [debounced, setDebounced] = useState(cart);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(cart), 300);
    return () => clearTimeout(t);
  }, [cart]);

  const sig = debounced.map((c) => `${c.product_id}:${c.qty}`).join(',');
  const { data: quote, isFetching, error } = useQuery({
    queryKey: ['quote', drop?.id, sig],
    enabled: !!drop && debounced.length > 0,
    queryFn: () =>
      quoteCart({
        drop_point_id: drop!.id,
        items: debounced.map((c) => ({ product_id: c.product_id, qty: c.qty })),
        priority: false,
      }),
    placeholderData: keepPreviousData, // keep the last price on screen while re-pricing (no flicker)
  });

  if (cart.length === 0) {
    return (
      <Screen>
        <BackButton onPress={() => router.back()} />
        <View style={styles.empty}>
          <Ionicons name="cart-outline" size={48} color={theme.colors.muted} />
          <Body style={{ fontWeight: '600' }}>Your cart is empty</Body>
          <Button label="Browse products" variant="secondary" onPress={() => router.replace('/home')} />
        </View>
      </Screen>
    );
  }

  const pct = quote ? (quote.total_weight_g / quote.payload_limit_g) * 100 : 0;
  const meterColor = pct > 100 ? theme.colors.error : pct >= 80 ? theme.colors.warning : theme.modes.drone;
  const blocked = (quote?.blocking_reasons.length ?? 0) > 0;

  return (
    <Screen padded={false}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.headerRow}>
          <BackButton onPress={() => router.back()} />
          <H1 style={{ fontSize: 24 }}>Your cart</H1>
          <Caption>{cart.length} items</Caption>
        </View>

        <Card style={{ paddingVertical: 4 }}>
          {cart.map((it, i) => (
            <View key={it.product_id} style={[styles.itemRow, i < cart.length - 1 && styles.itemDivider]}>
              <View style={{ flex: 1 }}>
                <Body style={{ fontWeight: '600' }}>{it.name}</Body>
                <Caption>{formatPaise(it.price_paise)} each</Caption>
              </View>
              <View style={styles.stepper}>
                <Pressable onPress={() => setQty(it.product_id, it.qty - 1)} style={styles.stepBtn} hitSlop={10} accessibilityRole="button" accessibilityLabel={`Decrease ${it.name}`}>
                  <Body style={styles.stepTxt}>–</Body>
                </Pressable>
                <Body style={{ fontWeight: '700', width: 22, textAlign: 'center' }}>{it.qty}</Body>
                <Pressable onPress={() => setQty(it.product_id, it.qty + 1)} style={styles.stepBtn} hitSlop={10} accessibilityRole="button" accessibilityLabel={`Increase ${it.name}`}>
                  <Body style={styles.stepTxt}>+</Body>
                </Pressable>
              </View>
            </View>
          ))}
        </Card>

        {quote ? (
          <Card style={{ gap: 10 }}>
            <View style={styles.spaceBetween}>
              <H2 style={{ fontSize: 16 }}>Drone payload</H2>
              <Body style={{ fontWeight: '700' }}>
                {quote.total_weight_g} / {quote.payload_limit_g} g
              </Body>
            </View>
            <View>
              <AnimatedBar progress={Math.min(1, pct / 100)} color={meterColor} trackColor={theme.colors.sand} height={14} testID="payload-meter" />
              <View style={styles.meterCap} />
            </View>
            <Caption style={{ color: meterColor, fontWeight: '600' }}>
              {pct > 100
                ? `Too heavy for one drone — remove ${quote.total_weight_g - quote.payload_limit_g} g`
                : 'Fits in a drone'}
            </Caption>
          </Card>
        ) : null}

        {quote?.blocking_reasons.map((r) => (
          <BlockingCard key={r} reason={r} lines={quote.lines} />
        ))}

        {quote ? (
          <View style={{ gap: 6, paddingHorizontal: 2 }}>
            <Row label="Items" value={formatPaise(quote.subtotal_paise)} />
            <Row label="Delivery" value={formatPaise(quote.delivery_fee_paise)} />
            {quote.priority_fee_paise > 0 ? <Row label="Priority" value={formatPaise(quote.priority_fee_paise)} /> : null}
            <View style={[styles.spaceBetween, { marginTop: 2 }]}>
              <Body style={{ fontWeight: '700', fontSize: 17 }}>Total</Body>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                {isFetching ? <ActivityIndicator size="small" color={theme.colors.primary} /> : null}
                <RollingNumber value={formatPaise(quote.total_paise)} style={styles.totalValue} testID="cart-total" />
              </View>
            </View>
          </View>
        ) : isFetching ? (
          <ActivityIndicator color={theme.colors.primary} style={{ marginTop: 12 }} />
        ) : error ? (
          <Caption style={{ color: theme.colors.error }}>Could not price the cart. Try again.</Caption>
        ) : null}
      </ScrollView>

      <View style={styles.footer}>
        <Button
          label={quote ? `Proceed · ${formatPaise(quote.total_paise)}` : 'Proceed'}
          disabled={!quote || blocked || isFetching}
          onPress={() => router.push('/checkout')}
        />
      </View>
    </Screen>
  );
}

function BlockingCard({ reason, lines }: { reason: string; lines: QuoteLine[] }) {
  let text: string;
  if (reason === 'OVER_PAYLOAD') text = 'Too heavy for one drone — remove some items.';
  else if (reason === 'BOX_TOO_LARGE') text = 'An item is too large for a drone.';
  else if (reason === 'OUT_OF_STOCK') {
    const low = lines.filter((l) => l.issue === 'OUT_OF_STOCK');
    text = low.length ? `Only ${low[0].available_qty} left of ${low[0].name} — reduce the quantity.` : 'Some items are out of stock.';
  } else if (reason === 'QTY_ABOVE_MAX') text = 'Over the per-order limit — reduce the quantity.';
  else if (reason === 'PRESCRIPTION_REQUIRED') text = 'This order needs a pharmacist-approved prescription.';
  else if (reason === 'DROP_POINT_RESTRICTED') text = 'This drop point is not serviceable.';
  else if (reason === 'WEATHER_HOLD') text = 'Weather hold — deliveries are paused right now.';
  else if (reason === 'KITE_MODE') text = 'Kite season — drone deliveries are limited right now.';
  else if (reason === 'HUB_CLOSED') text = 'The hub is closed right now.';
  else text = reason;

  return (
    <SlideBanner from="top" testID={`cart-warning-${reason}`}>
      <View style={styles.block}>
        <Ionicons name="warning-outline" size={18} color={theme.colors.warningText} style={{ marginTop: 2 }} />
        <Caption style={{ color: theme.colors.warningText, flex: 1 }}>{text}</Caption>
      </View>
    </SlideBanner>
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
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14 },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  itemRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, paddingHorizontal: 10 },
  itemDivider: { borderBottomWidth: 1, borderBottomColor: theme.colors.borderSoft },
  spaceBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  stepper: { height: 36, borderRadius: 18, backgroundColor: theme.colors.surfaceAlt, flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 4 },
  stepBtn: { width: 28, height: 28, borderRadius: 14, backgroundColor: theme.colors.surface, alignItems: 'center', justifyContent: 'center' },
  stepTxt: { fontSize: 18, fontWeight: '700', color: theme.colors.ink },
  meterCap: { position: 'absolute', right: 0, top: -4, width: 3, height: 22, borderRadius: 2, backgroundColor: theme.colors.ink },
  totalValue: { fontFamily: theme.fonts.bold, fontSize: 17, color: theme.colors.ink },
  block: { flexDirection: 'row', gap: 10, borderRadius: 16, backgroundColor: theme.colors.warningTint, padding: 12 },
  footer: { padding: 20, paddingTop: 12 },
});
