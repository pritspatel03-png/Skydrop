import { View, StyleSheet, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Body, Caption, Card, theme, Pop } from '@skydrop/ui-native';
import { formatPaise } from '@skydrop/shared';
import { useAppStore } from '../lib/store';
import type { ProductListItem } from '../lib/catalog';
import { packArt } from '../lib/shop';
import { ProductImage } from './ProductImage';

// List row used by the product list and search results (C07 / S1x-03).
export function ProductRow({ p }: { p: ProductListItem }) {
  const router = useRouter();
  const cart = useAppStore((s) => s.cart);
  const addToCart = useAppStore((s) => s.addToCart);
  const setQty = useAppStore((s) => s.setQty);
  const qty = cart.find((c) => c.product_id === p.id)?.qty ?? 0;

  return (
    <Card style={styles.productRow}>
      <Pressable onPress={() => router.push(`/product/${p.id}`)}>
        <ProductImage url={p.image_url} style={styles.thumb} iconSize={30} />
      </Pressable>
      <View style={{ flex: 1, gap: 4 }}>
        <Pressable onPress={() => router.push(`/product/${p.id}`)}>
          <Body style={{ fontWeight: '600' }}>{p.name}</Body>
        </Pressable>
        {p.pack_size ? <Caption>{p.pack_size}</Caption> : null}
        {p.needs_prescription ? <Caption style={{ color: theme.modes.drone, fontWeight: '700' }}>Prescription needed</Caption> : null}
        <View style={styles.priceRow}>
          <Body style={{ fontWeight: '700', fontSize: 17 }}>{formatPaise(p.price_paise)}</Body>
          {!p.in_stock ? (
            <Caption style={{ color: theme.colors.error, fontWeight: '700' }}>Out of stock</Caption>
          ) : qty > 0 ? (
            <Pop style={styles.stepper} testID={`cart-stepper-${p.id}`}>
              <Pressable onPress={() => setQty(p.id, qty - 1)} style={styles.stepBtn}>
                <Body style={styles.stepTxt}>–</Body>
              </Pressable>
              <Body style={{ fontWeight: '700', width: 22, textAlign: 'center' }}>{qty}</Body>
              <Pressable onPress={() => qty < p.available_qty && setQty(p.id, qty + 1)} style={styles.stepBtn}>
                <Body style={styles.stepTxt}>+</Body>
              </Pressable>
            </Pop>
          ) : (
            <Pressable
              onPress={() => addToCart({ product_id: p.id, name: p.name, price_paise: p.price_paise, art: packArt(p) })}
              style={styles.addBtn}
            >
              <Body style={{ fontWeight: '600', color: theme.colors.ink }}>Add</Body>
            </Pressable>
          )}
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  productRow: { flexDirection: 'row', gap: 12 },
  thumb: { width: 76, height: 76, borderRadius: 14, backgroundColor: '#EFEAE1' },
  priceRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 2 },
  addBtn: { height: 40, paddingHorizontal: 20, borderRadius: 20, backgroundColor: theme.colors.accent, justifyContent: 'center' },
  stepper: { height: 40, borderRadius: 20, backgroundColor: theme.colors.accent, flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 4 },
  stepBtn: { width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.5)', alignItems: 'center', justifyContent: 'center' },
  stepTxt: { fontSize: 18, fontWeight: '700', color: theme.colors.ink },
});
