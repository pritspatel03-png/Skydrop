import { useState } from 'react';
import { View, Text, StyleSheet, FlatList, Pressable, ActivityIndicator, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useInfiniteQuery } from '@tanstack/react-query';
import { Screen, theme } from '@skydrop/ui-native';
import { getMyOrders, getOrder, type MyOrder } from '../../lib/orders';
import { quoteCart } from '../../lib/catalog';
import { useAppStore } from '../../lib/store';

const TERMINAL = ['delivered', 'cancelled', 'failed'];
const TAG: Record<string, string> = {
  delivered: theme.colors.success, cancelled: theme.colors.text, failed: theme.colors.error,
  in_flight: theme.colors.primary, arrived: theme.colors.accent, on_hold: theme.colors.warning,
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

  if (q.isLoading) return <Screen><ActivityIndicator /></Screen>;

  return (
    <Screen>
      <Text style={styles.h1}>My orders</Text>
      <FlatList
        data={items}
        keyExtractor={(o) => o.id}
        onEndReached={() => q.hasNextPage && q.fetchNextPage()}
        onEndReachedThreshold={0.4}
        ListEmptyComponent={<Text style={styles.empty}>No orders yet.</Text>}
        ItemSeparatorComponent={() => <View style={styles.sep} />}
        renderItem={({ item }: { item: MyOrder }) => (
          <Pressable style={styles.row} onPress={() => router.push(`/orders/${item.id}/track`)}>
            <View style={{ flex: 1 }}>
              <Text style={styles.oid}>{item.id}</Text>
              <Text style={styles.meta}>
                {new Date(item.created_at).toLocaleString()}
                {item.delivery_minutes != null ? ` · ${item.delivery_minutes} min` : ''}
              </Text>
              <Text style={styles.total}>₹{Math.round(item.total_paise / 100)} · {item.items_count} item(s)</Text>
            </View>
            <View style={styles.right}>
              <Text style={[styles.tag, { color: TAG[item.status] ?? theme.colors.text }]}>{item.status_label}</Text>
              {TERMINAL.includes(item.status) && (
                <Pressable onPress={() => reorder(item.id)} disabled={busyId === item.id} style={styles.reorder}>
                  <Text style={styles.reorderText}>{busyId === item.id ? '…' : 'Reorder'}</Text>
                </Pressable>
              )}
            </View>
          </Pressable>
        )}
        ListFooterComponent={q.isFetchingNextPage ? <ActivityIndicator style={{ margin: 16 }} /> : undefined}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  h1: { fontSize: 24, fontWeight: '700', color: theme.colors.text, marginBottom: 12 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12 },
  sep: { height: 1, backgroundColor: '#eef2f7' },
  oid: { fontFamily: 'Inter', fontSize: 13, color: theme.colors.text, fontWeight: '600' },
  meta: { color: theme.colors.text, opacity: 0.55, fontSize: 12, marginTop: 2 },
  total: { color: theme.colors.text, marginTop: 4, fontWeight: '600' },
  right: { alignItems: 'flex-end', gap: 8 },
  tag: { fontWeight: '700', fontSize: 12 },
  reorder: { backgroundColor: theme.colors.accent, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 6 },
  reorderText: { color: theme.colors.text, fontWeight: '700', fontSize: 12 },
  empty: { color: theme.colors.text, opacity: 0.5, textAlign: 'center', marginTop: 40 },
});
