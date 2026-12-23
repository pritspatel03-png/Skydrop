import { useEffect, useState } from 'react';
import { View, StyleSheet, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import {
  Screen,
  H2,
  Body,
  Caption,
  Button,
  BackButton,
  theme,
  SlideBanner,
} from '@skydrop/ui-native';
import { formatGrams } from '@skydrop/shared';
import { cartMood, kg, takeOut } from '../lib/cartDesign';
import { packArt, rupees } from '../lib/shop';
import { CartView, type ModeRow } from '../components/design/RC04';
import { useAppStore } from '../lib/store';
import { quoteCart, type QuoteLine } from '../lib/catalog';
import { useT } from '../lib/i18n';

// RC-04 cart + payload meter. Re-quotes on open and on every qty change (300 ms).
import { usePrescription } from '../lib/rx';
import { DeliveryWindow } from '../components/DeliveryWindow';
export default function Cart() {
  const router = useRouter();
  const t = useT();
  const rx = usePrescription().data;
  const approved = rx?.status === 'approved' && !rx.order_id;
  const drop = useAppStore((s) => s.defaultDropPoint);
  const cart = useAppStore((s) => s.cart);
  const setQty = useAppStore((s) => s.setQty);

  const [debounced, setDebounced] = useState(cart);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(cart), 300);
    return () => clearTimeout(t);
  }, [cart]);

  const sig = debounced.map((c) => `${c.product_id}:${c.qty}`).join(',');
  const {
    data: quote,
    isFetching,
    error,
  } = useQuery({
    refetchInterval: 30000,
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
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <BackButton onPress={() => router.back()} />
          <H2>{t('yourCart')}</H2>
        </View>
        <View style={styles.empty}>
          <View
            style={{
              backgroundColor: '#FFF1D6',
              width: 112,
              height: 112,
              borderRadius: 56,
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 10,
            }}
          >
            <Ionicons name="basket-outline" size={60} color="#8A5300" />
          </View>
          <H2>{t('cartEmpty')}</H2>
          <Body style={{ textAlign: 'center', maxWidth: 270, color: theme.colors.muted }}>
            {t('emptyCartHint')}
          </Body>
        </View>
        <View style={{ paddingBottom: 16 }}>
          <Button label={t('startShopping')} onPress={() => router.replace('/home')} />
        </View>
      </Screen>
    );
  }

  const reasons = (quote?.blocking_reasons ?? []).filter(
    (r) => r !== 'PRESCRIPTION_REQUIRED' || !approved,
  );
  const blocked = reasons.length > 0;
  const mood = cartMood(quote);
  const items = cart.reduce((n, it) => n + it.qty, 0);
  const fix = quote && mood === 'heavy' ? takeOut(quote) : null;
  const e = quote?.estimate;
  const range = (r?: number[]) => (r ? t('minuteRange', { range: r.join('–') }) : undefined);

  const modes: ModeRow[] = [];
  if (e && e.kite_message) {
    modes.push({
      key: 'bike',
      name: t('bikeNow'),
      value: range(e.bike_range_min ?? e.eta_range_min),
      on: true,
    });
    if (e.kite_until)
      modes.push({
        key: 'drone',
        name: t('droneAfter', { time: e.kite_until }),
        note: t('autoDrone'),
      });
  } else if (e && mood === 'wind') {
    modes.push({ key: 'bike', name: t('bikeNow'), value: range(e.bike_range_min), on: true });
    modes.push({ key: 'drone', name: t('waitForDrone'), note: t('noDroneTime') });
  } else if (e && mood === 'cart' && e.mode !== 'walk') {
    // The API picks the mode; there is no field to choose it, so these rows cannot be tapped.
    if (e.drone_range_min)
      modes.push({
        key: 'drone',
        name: t('drone'),
        value: range(e.drone_range_min),
        on: e.mode === 'drone',
      });
    modes.push({
      key: 'bike',
      name: t('bike'),
      value: range(e.bike_range_min),
      on: e.mode === 'bike',
    });
  }

  const sums: [string, string][] = quote
    ? [
        [t('sumItems'), rupees(quote.subtotal_paise)],
        [t('sumDelivery'), rupees(quote.delivery_fee_paise)],
        ...(quote.priority_fee_paise > 0
          ? ([[t('sumPriority'), rupees(quote.priority_fee_paise)]] as [string, string][])
          : []),
      ]
    : [];

  return (
    <CartView
      state={mood}
      count={t(items === 1 ? 'oneItem' : 'itemsCount', { n: items })}
      onBack={() => router.back()}
      headline={
        mood === 'wind'
          ? e?.kite_message
            ? t('kiteTitle')
            : t('tooWindy')
          : mood === 'heavy'
            ? t('tooHeavyTitle')
            : quote
              ? formatGrams(quote.total_weight_g)
              : ' '
      }
      sub={
        !quote
          ? undefined
          : mood === 'wind'
            ? e?.kite_message
              ? `${e.kite_message} ${t('kiteDanger')}`
              : t('blkWeather')
            : mood === 'heavy'
              ? t('overBy', {
                  g: quote.total_weight_g - quote.payload_limit_g,
                  limit: kg(quote.payload_limit_g),
                })
              : t('ofLimit', { limit: kg(quote.payload_limit_g) })
      }
      weight={
        quote
          ? {
              total: quote.total_weight_g,
              limit: quote.payload_limit_g,
              label:
                mood === 'heavy'
                  ? t('yourParcelKg', { kg: kg(quote.total_weight_g) })
                  : t('yourParcel'),
              limitLabel: kg(quote.payload_limit_g),
            }
          : undefined
      }
      rows={cart.map((it) => ({
        id: it.product_id,
        name: it.name,
        art: it.art ?? packArt({ name: it.name, pack_size: null, needs_prescription: false }),
        price: rupees(it.price_paise * it.qty),
        qty: it.qty,
      }))}
      onQty={setQty}
      modes={modes}
      sums={sums}
      total={quote ? rupees(quote.total_paise) : undefined}
      primary={
        fix
          ? {
              label: t('takeOut', { n: fix.remove, name: fix.name }),
              onPress: () => setQty(fix.productId, fix.qty - fix.remove),
            }
          : {
              label: quote ? t('proceedTotal', { total: rupees(quote.total_paise) }) : t('proceed'),
              disabled: !quote || blocked || isFetching,
              onPress: () => router.push('/checkout'),
            }
      }
      note={fix ? t('thenItFlies', { n: fix.remove, kg: kg(fix.newWeight) }) : undefined}
      extra={
        <View style={styles.extra}>
          {e && !blocked && (e.battery_wait_min || e.mode === 'walk') ? (
            <DeliveryWindow estimate={e} />
          ) : null}
          {quote?.needs_prescription && (
            <Button
              label={t(rx ? 'rxOpen' : 'rxUpload')}
              onPress={() => router.push('/(tabs)/prescriptions')}
            />
          )}
          {quote &&
            reasons
              .filter((r) => r !== 'OVER_PAYLOAD' || !fix)
              .map((r) => <BlockingCard key={r} reason={r} lines={quote.lines} />)}
          {!quote && isFetching ? <ActivityIndicator color={theme.colors.primary} /> : null}
          {!quote && error ? (
            <Caption style={{ color: theme.colors.error }}>{t('priceError')}</Caption>
          ) : null}
        </View>
      }
    />
  );
}

function BlockingCard({ reason, lines }: { reason: string; lines: QuoteLine[] }) {
  const t = useT();
  let text: string;
  if (reason === 'OVER_PAYLOAD') text = t('blkOverPayload');
  else if (reason === 'BOX_TOO_LARGE') text = t('blkBoxTooLarge');
  else if (reason === 'OUT_OF_STOCK') {
    const low = lines.filter((l) => l.issue === 'OUT_OF_STOCK');
    text = low.length
      ? t('blkOutOfStockOne', { n: low[0].available_qty ?? 0, name: low[0].name })
      : t('blkOutOfStock');
  } else if (reason === 'QTY_ABOVE_MAX') text = t('blkQtyMax');
  else if (reason === 'PRESCRIPTION_REQUIRED') text = t('blkRxRequired');
  else if (reason === 'DROP_POINT_RESTRICTED') text = t('blkDropRestricted');
  else if (reason === 'WEATHER_HOLD') text = t('blkWeather');
  else if (reason === 'KITE_MODE') text = t('blkKite');
  else if (reason === 'HUB_CLOSED') text = t('blkHubClosed');
  else text = reason;

  return (
    <SlideBanner from="top" testID={`cart-warning-${reason}`}>
      <View style={styles.block}>
        <Ionicons
          name="warning-outline"
          size={18}
          color={theme.colors.warningText}
          style={{ marginTop: 2 }}
        />
        <Caption style={{ color: theme.colors.warningText, flex: 1 }}>{text}</Caption>
      </View>
    </SlideBanner>
  );
}

const styles = StyleSheet.create({
  extra: { paddingHorizontal: 20, paddingVertical: 8, gap: 12 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14 },
  block: {
    flexDirection: 'row',
    gap: 10,
    borderRadius: 16,
    backgroundColor: theme.colors.warningTint,
    padding: 12,
  },
});
