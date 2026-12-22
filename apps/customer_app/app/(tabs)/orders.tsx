import { useState } from 'react';
import { View, Text, StyleSheet, RefreshControl, Pressable } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useRouter } from 'expo-router';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { Screen, theme, DroneLoader, useDronePull, DronePullIndicator } from '@skydrop/ui-native';
import { getMyOrders, type MyOrder } from '../../lib/orders';
import { EmptyScene } from '../../components/EmptyScene';

const PAGE_SIZE = 8;
const ist = (iso: string, opts: Intl.DateTimeFormatOptions) =>
  new Date(iso).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', ...opts });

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
// Fallback label when the API does not send status_label (was leaving the pill blank).
const STATUS_LABEL: Record<string, string> = {
  delivered: 'Delivered', cancelled: 'Cancelled', failed: 'Failed', in_flight: 'In flight',
  arrived: 'Arrived', on_hold: 'On hold', packing: 'Packing', placed: 'Placed', paid: 'Placed',
  accepted: 'Accepted', ready: 'Ready',
};

export default function Orders() {
  const router = useRouter();

  // Page-based pagination over the cursor API: one cursor per visited page.
  const [stack, setStack] = useState<(string | undefined)[]>([undefined]);
  const cursor = stack[stack.length - 1];
  const page = stack.length;

  const q = useQuery({
    queryKey: ['my-orders', cursor ?? 'first'],
    queryFn: () => getMyOrders(cursor, PAGE_SIZE),
    placeholderData: keepPreviousData,
  });

  const items = q.data?.items ?? [];
  const hasNext = !!q.data?.next_cursor;
  const hasPrev = stack.length > 1;

  const pull = useDronePull(() => q.refetch()); // B-M3 pull-to-refresh drone

  if (q.isLoading) return <Screen><View style={{ flex: 1, justifyContent: 'center' }}><DroneLoader /></View></Screen>;

  return (
    <Screen padded={false}>
      <Text style={styles.h1}>My orders</Text>
      <View style={{ flex: 1 }}>
        {!pull.reduced ? <DronePullIndicator pull={pull.pull} refreshing={pull.refreshing} /> : null}
        <Animated.FlatList
          style={{ flex: 1 }}
          data={items}
          keyExtractor={(o: MyOrder) => o.id}
          contentContainerStyle={{ padding: 20, paddingTop: 4, gap: 12 }}
          onScroll={pull.scrollHandler}
          scrollEventThrottle={16}
          refreshControl={pull.reduced ? <RefreshControl refreshing={pull.refreshing} onRefresh={pull.trigger} tintColor={theme.colors.primary} /> : undefined}
          ListEmptyComponent={<EmptyScene scene="carry-bag" title="No orders yet" body="Your orders show here once you place one." />}
          renderItem={({ item, index }: { item: MyOrder; index: number }) => {
            const [fg, bg] = TAG[item.status] ?? ['#4A5568', '#EFEAE1'];
            return (
              <Animated.View entering={FadeInDown.duration(200).delay(Math.min(index, 6) * 40)} style={styles.row}>
                <View style={styles.dateChip}>
                  <Text style={styles.dateMon}>{ist(item.created_at, { month: 'short' }).toUpperCase()}</Text>
                  <Text style={styles.dateDay}>{ist(item.created_at, { day: 'numeric' })}</Text>
                </View>
                <Pressable style={[styles.card, { flex: 1 }]} onPress={() => router.push({ pathname: '/orders/[id]/detail', params: { id: item.id } })}>
                  <View style={styles.cardTop}>
                    <Text style={styles.date}>{ist(item.created_at, { hour: '2-digit', minute: '2-digit' })}</Text>
                    <View style={[styles.tag, { backgroundColor: bg }]}>
                      <Text style={[styles.tagText, { color: fg }]}>{item.status_label || STATUS_LABEL[item.status] || item.status}</Text>
                    </View>
                  </View>
                  <Text style={styles.total}>
                    ₹{Math.round(item.total_paise / 100)} · {item.items_count} item(s)
                    {item.delivery_minutes != null ? ` · ${item.delivery_minutes} min` : ''}
                  </Text>
                </Pressable>
              </Animated.View>
            );
          }}
        />
      </View>
      {(hasPrev || hasNext) && (
        <View style={styles.pager}>
          <Pressable disabled={!hasPrev} onPress={() => setStack((s) => s.slice(0, -1))} style={[styles.pageBtn, !hasPrev && styles.pageBtnOff]}>
            <Text style={styles.pageBtnText}>‹ Prev</Text>
          </Pressable>
          <Text style={styles.pageNum}>Page {page}{q.isFetching ? ' …' : ''}</Text>
          <Pressable disabled={!hasNext} onPress={() => setStack((s) => [...s, q.data!.next_cursor ?? undefined])} style={[styles.pageBtn, !hasNext && styles.pageBtnOff]}>
            <Text style={styles.pageBtnText}>Next ›</Text>
          </Pressable>
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  h1: { fontFamily: theme.fonts.heading, fontSize: 24, color: theme.colors.ink, padding: 20, paddingBottom: 8 },
  card: { backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.border, borderRadius: 20, padding: 14, gap: 6 },
  cardTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  date: { fontFamily: theme.fonts.semibold, fontSize: 15, color: theme.colors.ink, flexShrink: 1 },
  tag: { borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4, marginLeft: 8 },
  tagText: { fontFamily: theme.fonts.bold, fontSize: 12 },
  total: { fontFamily: theme.fonts.semibold, color: theme.colors.ink, marginTop: 2 },
  empty: { color: theme.colors.muted, textAlign: 'center', marginTop: 40 },
  row: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  dateChip: { width: 52, borderRadius: 14, backgroundColor: theme.colors.surfaceAlt, alignItems: 'center', justifyContent: 'center', paddingVertical: 10, borderWidth: 1, borderColor: theme.colors.border },
  dateMon: { fontFamily: theme.fonts.bold, fontSize: 12, color: theme.colors.muted, letterSpacing: 0.5 },
  dateDay: { fontFamily: theme.fonts.heading, fontSize: 20, color: theme.colors.ink },
  pager: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 12, borderTopWidth: 1, borderTopColor: theme.colors.border, gap: 12 },
  pageBtn: { backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.border, borderRadius: 14, paddingHorizontal: 18, paddingVertical: 10, minWidth: 92, alignItems: 'center' },
  pageBtnOff: { opacity: 0.4 },
  pageBtnText: { fontFamily: theme.fonts.bold, color: theme.colors.ink, fontSize: 14 },
  pageNum: { fontFamily: theme.fonts.semibold, color: theme.colors.muted, fontSize: 14 },
});
