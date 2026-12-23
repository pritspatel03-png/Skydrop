import { useState } from 'react';
import { ActivityIndicator, StyleSheet, Text } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { BackButton, Screen, theme } from '@skydrop/ui-native';
import { formatGrams } from '@skydrop/shared';
import { useAppStore } from '../../lib/store';
import { getProduct } from '../../lib/catalog';
import { useT } from '../../lib/i18n';
import { packArt, rupees } from '../../lib/shop';
import { Product } from '../../components/design/RC03';

// RC-03 product. The stepper is capped at min(max_qty_per_order, available_qty).
export default function ProductScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const t = useT();
  const hubId = useAppStore((s) => s.defaultDropPoint?.hub_id);
  const cart = useAppStore((s) => s.cart);
  const addToCart = useAppStore((s) => s.addToCart);
  const setQty = useAppStore((s) => s.setQty);
  const [pick, setPick] = useState(1);

  const {
    data: p,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['product', id, hubId],
    queryFn: () => getProduct(id!, hubId!),
    enabled: !!id && !!hubId,
  });

  if (isLoading || !hubId || error || !p) {
    return (
      <Screen>
        <BackButton onPress={() => router.back()} />
        {error ? (
          <Text style={styles.error}>{t('productError')}</Text>
        ) : (
          <ActivityIndicator color={theme.colors.primary} style={styles.spin} />
        )}
      </Screen>
    );
  }

  const cap = Math.min(p.max_qty_per_order, p.available_qty);
  const inCart = cart.some((c) => c.product_id === p.id);
  const total = rupees(p.price_paise * pick);

  return (
    <Product
      name={p.name}
      art={packArt(p)}
      price={rupees(p.price_paise)}
      mrp={p.mrp_paise > p.price_paise ? rupees(p.mrp_paise) : undefined}
      rows={[
        [t('inThePack'), [p.pack_size, formatGrams(p.weight_g)].filter(Boolean).join(', ')],
        [t('prescription'), p.needs_prescription ? t('needed') : t('notNeeded')],
        [t('mostPerOrder'), String(p.max_qty_per_order)],
        [t('inStockNear'), p.in_stock ? String(p.available_qty) : t('outOfStock')],
      ]}
      label={p.description}
      qty={pick}
      onQty={(d) => setPick((q) => Math.min(Math.max(cap, 1), Math.max(1, q + d)))}
      cta={{
        label: !p.in_stock
          ? t('outOfStock')
          : t(inCart ? 'updateQty' : 'addQty', { qty: pick, total }),
        disabled: !p.in_stock,
        onPress: () => {
          if (inCart) setQty(p.id, pick);
          else addToCart({ product_id: p.id, name: p.name, price_paise: p.price_paise, art: packArt(p) }, pick);
        },
      }}
      onBack={() => router.back()}
    />
  );
}

const styles = StyleSheet.create({
  error: {
    marginTop: 20,
    color: theme.colors.muted,
    fontFamily: theme.fonts.regular,
    fontSize: 16,
  },
  spin: { marginTop: 40 },
});
