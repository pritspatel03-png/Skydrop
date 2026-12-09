import { useEffect } from 'react';
import { View, StyleSheet, Pressable, ScrollView, RefreshControl, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { Screen, H1, H2, Body, Caption, Card, theme } from '@skydrop/ui-native';
import { formatPaise } from '@skydrop/shared';
import { useAppStore, cartCount, cartSubtotalPaise } from '../../lib/store';
import { getCategories, getProducts, type ProductListItem } from '../../lib/catalog';

// C06 Home: categories + popular products for the chosen hub.
export default function Home() {
  const router = useRouter();
  const drop = useAppStore((s) => s.defaultDropPoint);
  const user = useAppStore((s) => s.user);
  const cart = useAppStore((s) => s.cart);
  const hubId = drop?.hub_id;

  useEffect(() => {
    if (!drop) router.replace('/drop-point');
  }, [drop, router]);

  const categories = useQuery({ queryKey: ['categories'], queryFn: getCategories });
  const products = useQuery({
    queryKey: ['products', hubId, 'popular'],
    queryFn: () => getProducts({ hubId: hubId!, limit: 10 }),
    enabled: !!hubId,
  });

  const count = cartCount(cart);
  const total = cartSubtotalPaise(cart);
  const area = drop?.name?.split(',')[0] ?? 'Choose drop point';

  return (
    <Screen padded={false}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={products.isFetching && !products.isLoading}
            onRefresh={() => {
              categories.refetch();
              products.refetch();
            }}
          />
        }
      >
        <View style={styles.headerRow}>
          <Pressable style={styles.locChip} onPress={() => router.push('/drop-point')}>
            <Ionicons name="location" size={16} color={theme.colors.primary} />
            <Body style={{ fontWeight: '600', fontSize: 14 }} numberOfLines={1}>{area}</Body>
            <Ionicons name="chevron-down" size={14} color={theme.colors.ink} />
          </Pressable>
          <View style={styles.etaChip}>
            <Ionicons name="time-outline" size={14} color={theme.colors.ink} />
            <Caption style={{ fontWeight: '600', color: theme.colors.ink }}>About 10 min</Caption>
          </View>
        </View>

        <H1>Hello {user?.name ?? 'there'}</H1>

        <Pressable style={styles.search} onPress={() => router.push('/search')}>
          <Ionicons name="search" size={20} color={theme.colors.muted} />
          <Caption style={{ fontSize: 16, flex: 1 }}>Search medicines, tests, essentials</Caption>
        </Pressable>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          {categories.data?.items.map((c) => (
            <Pressable
              key={c.id}
              style={styles.catChip}
              onPress={() => router.push({ pathname: '/products', params: { category: c.id, title: c.name } })}
            >
              <Caption style={{ fontWeight: '600', color: theme.colors.ink }}>{c.name}</Caption>
            </Pressable>
          ))}
        </ScrollView>

        <H2>Popular near you</H2>
        {products.isLoading ? (
          <ActivityIndicator color={theme.colors.primary} style={{ marginTop: 20 }} />
        ) : products.error ? (
          <Caption style={{ color: theme.colors.muted }}>Could not load products. Pull to retry.</Caption>
        ) : (
          products.data?.items.map((p) => <ProductRow key={p.id} p={p} />)
        )}
      </ScrollView>

      {count > 0 ? (
        <View style={styles.footer}>
          <Pressable style={styles.cartBar} onPress={() => router.push('/cart')}>
            <Body style={{ color: '#fff' }}>
              <Body style={{ color: '#fff', fontWeight: '700' }}>{count} items</Body> · {formatPaise(total)}
            </Body>
            <Body style={{ color: theme.colors.accent, fontWeight: '700' }}>View cart →</Body>
          </Pressable>
        </View>
      ) : null}
    </Screen>
  );
}

export function ProductRow({ p }: { p: ProductListItem }) {
  const router = useRouter();
  const cart = useAppStore((s) => s.cart);
  const addToCart = useAppStore((s) => s.addToCart);
  const setQty = useAppStore((s) => s.setQty);
  const qty = cart.find((c) => c.product_id === p.id)?.qty ?? 0;

  return (
    <Card style={styles.productRow}>
      <Pressable style={styles.thumb} onPress={() => router.push(`/product/${p.id}`)} />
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
            <View style={styles.stepper}>
              <Pressable onPress={() => setQty(p.id, qty - 1)} style={styles.stepBtn}>
                <Body style={styles.stepTxt}>–</Body>
              </Pressable>
              <Body style={{ fontWeight: '700', width: 22, textAlign: 'center' }}>{qty}</Body>
              <Pressable
                onPress={() => qty < p.available_qty && setQty(p.id, qty + 1)}
                style={styles.stepBtn}
              >
                <Body style={styles.stepTxt}>+</Body>
              </Pressable>
            </View>
          ) : (
            <Pressable
              onPress={() => addToCart({ product_id: p.id, name: p.name, price_paise: p.price_paise })}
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
  content: { padding: 20, paddingBottom: 32, gap: 14 },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  locChip: {
    height: 36, paddingHorizontal: 12, borderRadius: 18, maxWidth: '70%',
    backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.border,
    flexDirection: 'row', alignItems: 'center', gap: 6,
  },
  etaChip: {
    height: 36, paddingHorizontal: 12, borderRadius: 18, backgroundColor: theme.colors.surfaceAlt,
    flexDirection: 'row', alignItems: 'center', gap: 6,
  },
  search: {
    height: 50, borderRadius: 25, backgroundColor: theme.colors.surface, borderWidth: 1.5,
    borderColor: theme.colors.border, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16,
  },
  catChip: { height: 36, paddingHorizontal: 14, borderRadius: 18, backgroundColor: '#EFEAE1', justifyContent: 'center' },
  productRow: { flexDirection: 'row', gap: 12 },
  thumb: { width: 76, height: 76, borderRadius: 14, backgroundColor: '#EFEAE1' },
  priceRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 2 },
  addBtn: { height: 40, paddingHorizontal: 20, borderRadius: 20, backgroundColor: theme.colors.accent, justifyContent: 'center' },
  stepper: { height: 40, borderRadius: 20, backgroundColor: theme.colors.accent, flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 4 },
  stepBtn: { width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.5)', alignItems: 'center', justifyContent: 'center' },
  stepTxt: { fontSize: 18, fontWeight: '700', color: theme.colors.ink },
  footer: { padding: 20, paddingTop: 12 },
  cartBar: {
    height: 56, borderRadius: 28, backgroundColor: theme.colors.ink, flexDirection: 'row',
    alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20,
  },
});
