import { useState } from 'react';
import { View, Text, StyleSheet, FlatList, Pressable, ActivityIndicator, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useInfiniteQuery } from '@tanstack/react-query';
import { Screen, theme } from '@skydrop/ui-native';
import { getMyOrders, getOrder, type MyOrder } from '../../lib/orders';
import { quoteCart } from '../../lib/catalog';
import { useAppStore } from '../../lib/store';

const TERMINAL = ['delivered', 'cancelled', 'failed'];
// status -> [text, tint bg]
const TAG: Record<string, [string, string]> = {
  delivered: ['#0B7A5A', '#E3F5EE'],
  cancelled: ['#4A5568', '#EFEAE1'],
  failed: ['#C62F3A', '#FDECEC'],
  in_flight: ['#5B4BD6', '#F3F1FE'],
  arrived: ['#0B7A5A', '#E3F5EE'],
  on_hold: ['#8A5300', '#FFF1D6'],
  packing: ['#8A5300', '#FFF1D6'],
  placed: ['#1659D6', '#EAF2FF'],
};

export default function Orders() {
  const router = useRouter();
  const addToCart = useAppStore((s) => s.addToCart);
  const [busyId, setBusyId] = useState<string | null>(null);

  const q = useInfiniteQuery({
    queryKey: ['my-orders'],
    queryFn: ({ pageParam }) => getMyOrders(pageParam as string | undefined),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) => last.next_cursor ?? undefined,
  });

  const items = q.data?.pages.flatMap((p) => p.items) ?? [];

  async function reorder(id: string) {
    setBusyId(id);
    try {
      const order = await getOrder(id);
      const quote = await quoteCart({
        drop_point_id: order.drop_point.id,
        items: order.items.map((i) => ({ product_id: i.product_id, qty: i.qty })),
        priority: false,
      });
      const ok = quote.lines.filter((l) => l.ok);
      const skipped = quote.lines.length - ok.length;
      ok.forEach((l) => addToCart({ product_id: l.product_id, name: l.name, price_paise: l.unit_price_paise }, l.qty));
      if (ok.length === 0) Alert.alert('Reorder', 'None of these items are available right now.');
      else if (skipped > 0) Alert.alert('Reorder', `Added ${ok.length} item(s). ${skipped} out of stock and skipped.`);
      router.push('/cart');
    } catch {
      Alert.alert('Reorder', 'Could not reorder right now.');
    } finally {
      setBusyId(null);
    }
  }

  if (q.isLoading) return <Screen><ActivityIndicator color={theme.colors.primary} /></Screen>;

  return (
    <Screen padded={false}>
      <Text style={styles.h1}>My orders</Text>
      <FlatList
        data={items}
        keyExtractor={(o) => o.id}
        contentContainerStyle={{ padding: 20, paddingTop: 4, gap: 12 }}
        onEndReached={() => q.hasNextPage && q.fetchNextPage()}
        onEndReachedThreshold={0.4}
        ListEmptyComponent={<Text style={styles.empty}>No orders yet.</Text>}
        renderItem={({ item }: { item: MyOrder }) => {
          const [fg, bg] = TAG[item.status] ?? ['#4A5568', '#EFEAE1'];
          return (
            <Pressable style={styles.card} onPress={() => router.push(`/orders/${item.id}/track`)}>
              <View style={styles.cardTop}>
                <Text style={styles.oid}>{item.id}</Text>
                <View style={[styles.tag, { backgroundColor: bg }]}>
                  <Text style={[styles.tagText, { color: fg }]}>{item.status_label}</Text>
                </View>
              </View>
              <Text style={styles.meta}>
                {new Date(item.created_at).toLocaleString()}
                {item.delivery_minutes != null ? ` · ${item.delivery_minutes} min` : ''}
              </Text>
              <View style={styles.cardBot}>
                <Text style={styles.total}>₹{Math.round(item.total_paise / 100)} · {item.items_count} item(s)</Text>
                {TERMINAL.includes(item.status) && (
                  <Pressable onPress={() => reorder(item.id)} disabled={busyId === item.id} style={styles.reorder} hitSlop={6}>
                    <Text style={styles.reorderText}>{busyId === item.id ? '…' : 'Reorder'}</Text>
                  </Pressable>
                )}
              </View>
            </Pressable>
          );
        }}
        ListFooterComponent={q.isFetchingNextPage ? <ActivityIndicator color={theme.colors.primary} style={{ margin: 16 }} /> : undefined}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  h1: { fontFamily: theme.fonts.heading, fontSize: 24, color: theme.colors.ink, padding: 20, paddingBottom: 8 },
  card: { backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.border, borderRadius: 20, padding: 14, gap: 6 },
  cardTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  oid: { fontFamily: theme.fonts.semibold, fontSize: 14, color: theme.colors.ink },
  tag: { borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4 },
  tagText: { fontFamily: theme.fonts.bold, fontSize: 12 },
  meta: { fontFamily: theme.fonts.regular, color: theme.colors.muted, fontSize: 13 },
  cardBot: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 2 },
  total: { fontFamily: theme.fonts.semibold, color: theme.colors.ink },
  reorder: { backgroundColor: theme.colors.accent, borderRadius: 14, paddingHorizontal: 16, paddingVertical: 8 },
  reorderText: { fontFamily: theme.fonts.bold, color: theme.colors.ink, fontSize: 13 },
  empty: { color: theme.colors.muted, textAlign: 'center', marginTop: 40 },
});
