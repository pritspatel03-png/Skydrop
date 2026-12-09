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

        <Card style={{ gap: 6 }}>
          <View style={styles.spaceBetween}>
            <H2 style={{ fontSize: 16 }}>Payment</H2>
            <Caption style={styles.testBadge}>Demo — no real money</Caption>
          </View>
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
  totalRow: { paddingTop: 6, borderTopWidth: 1, borderTopColor: '#E3DED4' },
  errRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  footer: { padding: 20, paddingTop: 12 },
});
