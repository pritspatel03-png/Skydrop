import { useState } from 'react';
import { View, StyleSheet, ScrollView, Switch, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { Screen, H1, H2, Body, Caption, Card, Field, Button, BackButton, ModeBadge, theme } from '@skydrop/ui-native';
import { formatPaise, ApiError } from '@skydrop/shared';
import { useAppStore } from '../lib/store';
import { quoteCart, createOrder } from '../lib/catalog';
import { uuidv4 } from '../lib/uuid';

// C09 Checkout. payment_method 'demo' until Stripe (S5-FE-01). One Idempotency-
// Key per checkout attempt, reused across retries.
export default function Checkout() {
  const router = useRouter();
  const drop = useAppStore((s) => s.defaultDropPoint);
  const cart = useAppStore((s) => s.cart);
  const clearCart = useAppStore((s) => s.clearCart);

  const [priority, setPriority] = useState(false);
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [idempotencyKey] = useState(() => uuidv4());

  const items = cart.map((c) => ({ product_id: c.product_id, qty: c.qty }));
  const { data: quote, isFetching } = useQuery({
    queryKey: ['quote', drop?.id, cart.map((c) => `${c.product_id}:${c.qty}`).join(','), priority],
    enabled: !!drop && cart.length > 0,
    queryFn: () => quoteCart({ drop_point_id: drop!.id, items, priority }),
  });

  const place = async () => {
    if (!drop || busy) return;
    setBusy(true);
    setError(null);
    try {
      const order = await createOrder(
        { drop_point_id: drop.id, items, priority, payment_method: 'demo', notes: notes || null },
        idempotencyKey,
      );
      clearCart();
      router.replace(`/orders/${order.id}/track`);
    } catch (e) {
      if (e instanceof ApiError && e.code === 'STOCK_CHANGED') {
        setError('Stock changed while placing the order. Check your cart.');
        setTimeout(() => router.replace('/cart'), 1200);
      } else if (e instanceof ApiError) {
        setError(e.message);
      } else {
        setError('Could not place the order. Please try again.');
      }
    } finally {
      setBusy(false);
    }
  };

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
            <Body style={{ fontWeight: '600' }}>{drop?.name ?? 'No drop point'}</Body>
          </View>
          <Caption style={styles.link} onPress={() => router.push('/drop-point')}>Change</Caption>
        </Card>

        <Card style={styles.rowCard}>
          <View style={{ flex: 1 }}>
            <Caption style={styles.kicker}>Delivery</Caption>
            <Body style={{ fontWeight: '600' }}>
              {quote ? `Arrives in about ${quote.estimate.drone_eta_min} min` : '—'}
            </Body>
          </View>
          <ModeBadge mode="drone" />
        </Card>

        <Card style={styles.rowCard}>
          <View style={{ flex: 1 }}>
            <Caption style={styles.kicker}>Priority delivery</Caption>
            <Caption>{quote?.priority_fee_paise ? `+ ${formatPaise(quote.priority_fee_paise)}` : 'Faster handling'}</Caption>
          </View>
          <Switch value={priority} onValueChange={setPriority} trackColor={{ true: theme.colors.accent }} />
        </Card>

        <Field label="Notes for the rider (optional)" value={notes} onChangeText={setNotes} placeholder="Call when near the gate" maxLength={200} multiline />

        <H2 style={{ fontSize: 16 }}>Payment</H2>
        <View style={styles.payCard}>
          <View style={styles.radioOn}><View style={styles.radioDot} /></View>
          <View style={{ flex: 1 }}>
            <Body style={{ fontWeight: '700' }}>Demo payment (test)</Body>
            <Caption style={{ marginTop: 4 }}>The order is marked paid right away so you can try the full flow.</Caption>
            <Caption style={styles.testBadge}>Test mode – no real money</Caption>
          </View>
        </View>
        <View style={styles.cardSoon}>
          <View style={styles.radioOff} />
          <Body style={{ color: theme.colors.muted, flex: 1 }}>Card</Body>
          <Caption style={styles.soonBadge}>Coming soon</Caption>
        </View>

        <Card style={{ gap: 6 }}>
          <H2 style={{ fontSize: 16 }}>Order summary</H2>
          {quote ? (
            <>
              <Row label="Items" value={formatPaise(quote.subtotal_paise)} />
              <Row label="Delivery" value={formatPaise(quote.delivery_fee_paise)} />
              {quote.priority_fee_paise > 0 ? <Row label="Priority" value={formatPaise(quote.priority_fee_paise)} /> : null}
              <View style={[styles.spaceBetween, styles.totalRow]}>
                <Body style={{ fontWeight: '700', fontSize: 17 }}>Total</Body>
                <Body style={{ fontWeight: '700', fontSize: 17 }}>{formatPaise(quote.total_paise)}</Body>
              </View>
            </>
          ) : (
            <ActivityIndicator color={theme.colors.primary} />
          )}
        </Card>

        {error ? (
          <View style={styles.errRow}>
            <Ionicons name="alert-circle" size={18} color={theme.colors.error} />
            <Caption style={{ color: theme.colors.error, flex: 1 }}>{error}</Caption>
          </View>
        ) : null}
      </ScrollView>

      <View style={styles.footer}>
        <Button
          label={quote ? `Place order · ${formatPaise(quote.total_paise)}` : 'Place order'}
          disabled={!quote || busy || isFetching}
          loading={busy}
          onPress={place}
        />
        <Caption style={{ textAlign: 'center', marginTop: 10 }}>Medicines are checked by a pharmacist before packing.</Caption>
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
  testBadge: { alignSelf: 'flex-start', marginTop: 8, color: theme.colors.warningText, backgroundColor: theme.colors.warningTint, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 13, fontWeight: '700', overflow: 'hidden' },
  totalRow: { paddingTop: 6, borderTopWidth: 1, borderTopColor: theme.colors.borderInput },
  payCard: { flexDirection: 'row', gap: 12, backgroundColor: theme.colors.surfaceAlt, borderWidth: 2, borderColor: theme.colors.primary, borderRadius: 20, padding: 14 },
  radioOn: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: theme.colors.primary, alignItems: 'center', justifyContent: 'center', marginTop: 2 },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: theme.colors.primary },
  radioOff: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: theme.colors.borderStrong },
  cardSoon: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: theme.colors.sandSoft, borderWidth: 1, borderColor: theme.colors.border, borderRadius: 20, padding: 14 },
  soonBadge: { color: theme.colors.muted, backgroundColor: theme.colors.sand, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 13, fontWeight: '600', overflow: 'hidden' },
  errRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  footer: { padding: 20, paddingTop: 12 },
});
