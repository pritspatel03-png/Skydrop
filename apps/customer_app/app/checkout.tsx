import { preview } from '../visual/seed';
import Animated, {
  FadeIn,
  FadeInUp,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  Easing,
  useAnimatedProps,
} from 'react-native-reanimated';
import { haptics, useMotion } from '@skydrop/ui-native';
import Svg, { Path } from 'react-native-svg';
import { useEffect } from 'react';
import { useState } from 'react';
import { View, StyleSheet, ScrollView, Pressable, Switch, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import {
  Screen,
  H1,
  H2,
  Body,
  Caption,
  Card,
  Field,
  Button,
  BackButton,
  ModeBadge,
  theme,
} from '@skydrop/ui-native';
import { formatPaise, ApiError } from '@skydrop/shared';
import { useAppStore } from '../lib/store';
import { quoteCart, createOrder } from '../lib/catalog';
import { uuidv4 } from '../lib/uuid';
import { useT } from '../lib/i18n';

import { api } from '../lib/api';
import { payByCard } from '../lib/card';

const AnimatedPath = Animated.createAnimatedComponent(Path);
function PaymentMark({ complete }: { complete: boolean }) {
  const { reduced } = useMotion();
  const p = useSharedValue(0);
  useEffect(() => {
    p.value = 0;
    p.value = reduced
      ? 1
      : complete
        ? withTiming(1, { duration: 400 })
        : withRepeat(withTiming(1, { duration: 1000, easing: Easing.linear }), -1, false);
  }, [complete, p, reduced]);
  const spin = useAnimatedStyle(() => ({ transform: [{ rotate: p.value * 360 + 'deg' }] }));
  const draw = useAnimatedProps(() => ({ strokeDashoffset: 28 * (1 - p.value) }));
  return complete ? (
    <Svg width={34} height={34} viewBox="0 0 32 32">
      <AnimatedPath
        d="M6 16 L13 23 L26 9"
        fill="none"
        stroke={theme.colors.success}
        strokeWidth={3}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray="28 28"
        animatedProps={draw}
      />
    </Svg>
  ) : (
    <Animated.View
      style={[
        {
          width: 30,
          height: 30,
          borderRadius: 15,
          borderWidth: 3,
          borderColor: theme.colors.primary,
          borderRightColor: theme.colors.border,
        },
        spin,
      ]}
    />
  );
}
// One Idempotency-
// Key per checkout attempt, reused across retries.
export default function Checkout() {
  const router = useRouter();
  const t = useT();
  const drop = useAppStore((s) => s.defaultDropPoint);
  const cart = useAppStore((s) => s.cart);
  const rxId = useAppStore((s) => s.rxId);
  const clearCart = useAppStore((s) => s.clearCart);

  const { reduced } = useMotion();
  const [complete, setComplete] = useState(false);
  const [card, setCard] = useState(preview('C09','S5x-01--choose','S5x-01--confirming','S5x-01--declined'));
  const [locked, setLocked] = useState(false);
  const [confirming, setConfirming] = useState(preview('S5x-01--confirming'));
  const [priority, setPriority] = useState(false);
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(preview('S5x-01--confirming'));
  const [error, setError] = useState<string | null>(preview('S5x-01--declined') ? t('paymentError') : null);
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
      setLocked(true);
      const order = await createOrder(
        {
          drop_point_id: drop.id,
          items,
          priority,
          prescription_file_id: quote?.needs_prescription ? rxId : null,
          payment_method: card ? 'card' : 'demo',
          notes: notes || null,
        },
        idempotencyKey,
      );
      if (order.payment.method === 'card' && order.payment.status !== 'paid') {
        await payByCard(order.id);
        setConfirming(true);
        let paid = false;
        for (let attempt = 0; attempt < 15; attempt++) {
          await new Promise((resolve) => setTimeout(resolve, 2000));
          const current = await api.get<{ payment: { status: string } }>(
            `/api/v1/orders/${order.id}`,
          );
          if (current.payment.status === 'paid') {
            paid = true;
            break;
          }
        }
        if (!paid) {
          setError(t('paymentPending'));
          return;
        }
      }
      if (order.payment.method === 'card') {
        setComplete(true);
        haptics.success();
        await new Promise((resolve) => setTimeout(resolve, reduced ? 150 : 450));
      }
      clearCart();
      router.replace(`/orders/${order.id}/track`);
    } catch (e) {
      haptics.error();
      if (e instanceof ApiError && e.code === 'STOCK_CHANGED') {
        setError(t('errStockChanged'));
        setTimeout(() => router.replace('/cart'), 1200);
      } else if (e instanceof ApiError) {
        setError(e.message);
      } else {
        setError(t(card ? 'paymentError' : 'errPlaceOrder'));
      }
    } finally {
      setConfirming(false);
      setBusy(false);
    }
  };

  return (
    <Screen padded={false}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.headerRow}>
          <BackButton onPress={() => router.back()} />
          <H1 style={{ fontSize: 24 }}>{t('checkout')}</H1>
        </View>

        <Card style={styles.rowCard}>
          <View style={{ flex: 1 }}>
            <Caption style={styles.kicker}>{t('deliverTo')}</Caption>
            <Body style={{ fontWeight: '600' }}>{drop?.name ?? t('noDropPoint')}</Body>
          </View>
          <Caption style={styles.link} onPress={() => router.push('/drop-point')}>
            {t('change')}
          </Caption>
        </Card>

        <Card style={styles.rowCard}>
          <View style={{ flex: 1 }}>
            <Caption style={styles.kicker}>{t('sumDelivery')}</Caption>
            <Body style={{ fontWeight: '600' }}>
              {quote
                ? t('arrivesIn', {
                    min: quote.estimate.eta_range_min?.join('–') ?? quote.estimate.drone_eta_min,
                  })
                : '—'}
            </Body>
          </View>
          <ModeBadge mode={quote?.estimate.mode ?? 'drone'} />
        </Card>

        <Card style={styles.rowCard}>
          <View style={{ flex: 1 }}>
            <Caption style={styles.kicker}>{t('priorityDelivery')}</Caption>
            <Caption>
              {quote?.priority_fee_paise
                ? t('priorityFee', { fee: formatPaise(quote.priority_fee_paise) })
                : t('fasterHandling')}
            </Caption>
          </View>
          <Switch
            disabled={locked}
            value={priority}
            onValueChange={setPriority}
            trackColor={{ true: theme.colors.accent }}
          />
        </Card>

        <Field
          label={t('notesLabel')}
          value={notes}
          onChangeText={setNotes}
          placeholder={t('notesPlaceholder')}
          maxLength={200}
          multiline
        />

        <H2 style={{ fontSize: 16 }}>{t('payment')}</H2>
        <Pressable
          disabled={locked}
          onPress={() => setCard(false)}
          accessibilityRole="radio"
          accessibilityState={{ checked: !card }}
          style={card ? styles.cardSoon : styles.payCard}
        >
          <View style={card ? styles.radioOff : styles.radioOn}>
            {!card && <View style={styles.radioDot} />}
          </View>
          <View style={{ flex: 1 }}>
            <Body style={{ fontWeight: '700' }}>{t('demoPay')}</Body>
            <Caption style={{ marginTop: 4 }}>{t('demoPaySub')}</Caption>
            <Caption style={styles.testBadge}>{t('testMode')}</Caption>
          </View>
        </Pressable>
        <Pressable
          disabled={locked}
          onPress={() => setCard(true)}
          accessibilityRole="radio"
          accessibilityState={{ checked: card }}
          style={card ? styles.payCard : styles.cardSoon}
        >
          <View style={card ? styles.radioOn : styles.radioOff}>
            {card && <View style={styles.radioDot} />}
          </View>
          <Body style={{ color: card ? theme.colors.ink : theme.colors.muted, flex: 1 }}>
            {t('card')}
          </Body>
          <Caption style={styles.soonBadge}>{t('testMode')}</Caption>
        </Pressable>

        <Card style={{ gap: 6 }}>
          <H2 style={{ fontSize: 16 }}>{t('orderSummary')}</H2>
          {quote ? (
            <>
              <Row label={t('sumItems')} value={formatPaise(quote.subtotal_paise)} />
              <Row label={t('sumDelivery')} value={formatPaise(quote.delivery_fee_paise)} />
              {quote.priority_fee_paise > 0 ? (
                <Row label={t('sumPriority')} value={formatPaise(quote.priority_fee_paise)} />
              ) : null}
              <View style={[styles.spaceBetween, styles.totalRow]}>
                <Body style={{ fontWeight: '700', fontSize: 17 }}>{t('sumTotal')}</Body>
                <Body style={{ fontWeight: '700', fontSize: 17 }}>
                  {formatPaise(quote.total_paise)}
                </Body>
              </View>
            </>
          ) : (
            <ActivityIndicator color={theme.colors.primary} />
          )}
        </Card>
      </ScrollView>
      <View style={styles.footer}>
        {error && (
          <Animated.View
            entering={
              reduced
                ? undefined
                : FadeInUp.withInitialValues({
                    opacity: 0,
                    transform: [{ translateY: -16 }],
                  }).duration(250)
            }
            style={[
              styles.errRow,
              {
                padding: 12,
                marginBottom: 10,
                backgroundColor: theme.hub.roseTint,
                borderRadius: 14,
              },
            ]}
            accessibilityLiveRegion="polite"
          >
            <Ionicons name="alert-circle" size={18} color={theme.colors.error} />
            <Caption style={{ flex: 1, color: theme.colors.error }}>{error}</Caption>
          </Animated.View>
        )}
        {confirming || complete ? (
          <Animated.View
            entering={reduced ? undefined : FadeIn.duration(150)}
            style={{
              height: 56,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 12,
              borderRadius: 18,
              backgroundColor: complete ? theme.hub.leafTint : theme.colors.surfaceAlt,
            }}
          >
            <PaymentMark key={String(complete)} complete={complete} />
            {!complete && <Body>{t('confirmingCard')}</Body>}
          </Animated.View>
        ) : (
          <Animated.View
            key={error || 'idle'}
            entering={reduced ? undefined : FadeIn.duration(150)}
          >
            <Button
              label={
                confirming
                  ? t('confirmingCard')
                  : locked && card
                    ? t('retryCard')
                    : quote
                      ? t('placeOrderTotal', { total: formatPaise(quote.total_paise) })
                      : t('placeOrder')
              }
              disabled={!quote || busy || isFetching}
              loading={busy}
              onPress={place}
            />
          </Animated.View>
        )}
        <Caption style={{ textAlign: 'center', marginTop: 10 }}>{t('pharmacistNote')}</Caption>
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
  testBadge: {
    alignSelf: 'flex-start',
    marginTop: 8,
    color: theme.colors.warningText,
    backgroundColor: theme.colors.warningTint,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 13,
    fontWeight: '700',
    overflow: 'hidden',
  },
  totalRow: { paddingTop: 6, borderTopWidth: 1, borderTopColor: theme.colors.borderInput },
  payCard: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: theme.colors.surfaceAlt,
    borderWidth: 2,
    borderColor: theme.colors.primary,
    borderRadius: 20,
    padding: 14,
  },
  radioOn: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: theme.colors.primary },
  radioOff: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: theme.colors.borderStrong,
  },
  cardSoon: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: theme.colors.sandSoft,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 20,
    padding: 14,
  },
  soonBadge: {
    color: theme.colors.muted,
    backgroundColor: theme.colors.sand,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 13,
    fontWeight: '600',
    overflow: 'hidden',
  },
  errRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  footer: { padding: 20, paddingTop: 12 },
});
