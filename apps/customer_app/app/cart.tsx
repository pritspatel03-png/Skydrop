import { useEffect, useState } from 'react';
import { View, StyleSheet, Pressable, ScrollView, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { Screen, H1, H2, Body, Caption, Card, Button, BackButton, theme, AnimatedBar, SlideBanner, RollingNumber } from '@skydrop/ui-native';
import { formatPaise } from '@skydrop/shared';
import { useAppStore } from '../lib/store';
import { quoteCart, type QuoteLine } from '../lib/catalog';
import { useT } from '../lib/i18n';

// C08 Cart + payload meter. Re-quotes on open and on every qty change (300 ms).
import { usePrescription } from '../lib/rx';
import { DeliveryWindow } from '../components/DeliveryWindow';
import { KiteChoice } from '../components/KiteChoice';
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
  const { data: quote, isFetching, error } = useQuery({
    refetchInterval: 30000, queryKey: ['quote', drop?.id, sig],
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
        <View style={{flexDirection:'row', alignItems:'center', gap:12}}>
          <BackButton onPress={() => router.back()} />
          <H2>{t('yourCart')}</H2>
        </View>
        <View style={styles.empty}>
          <View style={{backgroundColor:'#FFF1D6',width:112,height:112,borderRadius:56,alignItems:'center',justifyContent:'center',marginBottom:10}}>
            <Ionicons name="basket-outline" size={60} color="#8A5300" />
          </View>
          <H2>{t('cartEmpty')}</H2>
          <Body style={{textAlign:'center',maxWidth:270,color:theme.colors.muted}}>{t('emptyCartHint')}</Body>
        </View>
        <View style={{paddingBottom:16}}>
          <Button label={t('startShopping')} onPress={() => router.replace('/home')} />
        </View>
      </Screen>
    );
  }

  const reasons = (quote?.blocking_reasons ?? []).filter(r => r !== 'PRESCRIPTION_REQUIRED' || !approved);
  const pct = quote ? (quote.total_weight_g / quote.payload_limit_g) * 100 : 0;
  const meterColor = pct > 100 ? theme.colors.error : pct >= 80 ? theme.colors.warning : theme.modes.drone;
  const blocked = reasons.length > 0;

  return (
    <Screen padded={false}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.headerRow}>
          <BackButton onPress={() => router.back()} />
          <H1 style={{ fontSize: 24 }}>{t('yourCart')}</H1>
          <Caption>{t('itemsCount', { n: cart.length })}</Caption>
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
              <H2 style={{ fontSize: 16 }}>{t('dronePayload')}</H2>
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
                ? t('tooHeavyGrams', { g: quote.total_weight_g - quote.payload_limit_g })
                : t('fitsDrone')}
            </Caption>
          </Card>
        ) : null}

        {quote && !blocked && (quote.estimate.kite_message
          ? <KiteChoice estimate={quote.estimate} />
          : <DeliveryWindow estimate={quote.estimate} />)}
        {quote?.needs_prescription && <Button label={t(rx ? 'rxOpen' : 'rxUpload')} onPress={() => router.push('/(tabs)/prescriptions')} />}
        {quote && reasons.map((r) => (
          <BlockingCard key={r} reason={r} lines={quote.lines} />
        ))}

        {quote ? (
          <View style={{ gap: 6, paddingHorizontal: 2 }}>
            <Row label={t('sumItems')} value={formatPaise(quote.subtotal_paise)} />
            <Row label={t('sumDelivery')} value={formatPaise(quote.delivery_fee_paise)} />
            {quote.priority_fee_paise > 0 ? <Row label={t('sumPriority')} value={formatPaise(quote.priority_fee_paise)} /> : null}
            <View style={[styles.spaceBetween, { marginTop: 2 }]}>
              <Body style={{ fontWeight: '700', fontSize: 17 }}>{t('sumTotal')}</Body>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                {isFetching ? <ActivityIndicator size="small" color={theme.colors.primary} /> : null}
                <RollingNumber value={formatPaise(quote.total_paise)} style={styles.totalValue} testID="cart-total" />
              </View>
            </View>
          </View>
        ) : isFetching ? (
          <ActivityIndicator color={theme.colors.primary} style={{ marginTop: 12 }} />
        ) : error ? (
          <Caption style={{ color: theme.colors.error }}>{t('priceError')}</Caption>
        ) : null}
      </ScrollView>

      <View style={styles.footer}>
        <Button
          label={quote ? t('proceedTotal', { total: formatPaise(quote.total_paise) }) : t('proceed')}
          disabled={!quote || blocked || isFetching}
          onPress={() => router.push('/checkout')}
        />
      </View>
    </Screen>
  );
}

function BlockingCard({ reason, lines }: { reason: string; lines: QuoteLine[] }) {
  const t = useT();
  let text: string;
  if (reason === 'OVER_PAYLOAD') text = t('blkOverPayload');
  else if (reason === 'BOX_TOO_LARGE') text = t('blkBoxTooLarge');
  else if (reason === 'OUT_OF_STOCK') {
    const low = lines.filter((l) => l.issue === 'OUT_OF_STOCK');
    text = low.length ? t('blkOutOfStockOne', { n: low[0].available_qty ?? 0, name: low[0].name }) : t('blkOutOfStock');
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
