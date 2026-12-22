import { View, StyleSheet, Pressable, FlatList, ActivityIndicator } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useInfiniteQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { Screen, H1, Body, BackButton, theme } from '@skydrop/ui-native';
import { formatPaise } from '@skydrop/shared';
import { useAppStore, cartCount, cartSubtotalPaise } from '../lib/store';
import { getProducts, type ProductListItem } from '../lib/catalog';
import { ProductRow } from '../components/ProductRow';
import { EmptyScene } from '../components/EmptyScene';

// C07 Product list for a category.
export default function Products() {
  const router = useRouter();
  const { category, title } = useLocalSearchParams<{ category?: string; title?: string }>();
  const hubId = useAppStore((s) => s.defaultDropPoint?.hub_id);
  const cart = useAppStore((s) => s.cart);

  const q = useInfiniteQuery({
    queryKey: ['products', hubId, category ?? 'all'],
    enabled: !!hubId,
    initialPageParam: '',
    queryFn: ({ pageParam }) => getProducts({ hubId: hubId!, category, limit: 20, cursor: pageParam || undefined }),
    getNextPageParam: (last) => last.next_cursor ?? undefined,
  });
  const items: ProductListItem[] = q.data?.pages.flatMap((p) => p.items) ?? [];
  const count = cartCount(cart);
  const total = cartSubtotalPaise(cart);

  return (
    <Screen padded={false}>
      <View style={styles.header}>
        <BackButton onPress={() => router.back()} />
        <H1 style={{ flex: 1, fontSize: 24 }}>{title ?? 'Products'}</H1>
        <Pressable style={styles.round} onPress={() => router.push('/search')}>
          <Ionicons name="search" size={20} color={theme.colors.ink} />
        </Pressable>
      </View>

      {q.isLoading ? (
        <ActivityIndicator color={theme.colors.primary} style={{ marginTop: 32 }} />
      ) : items.length === 0 ? (
        <EmptyScene scene="bottle" title="Nothing here yet" body="This shelf is empty at your hub. Check another category." />
      ) : (
        <FlatList
          data={items}
          keyExtractor={(p) => p.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => <ProductRow p={item} />}
          onEndReachedThreshold={0.4}
          onEndReached={() => q.hasNextPage && !q.isFetchingNextPage && q.fetchNextPage()}
          ListFooterComponent={q.isFetchingNextPage ? <ActivityIndicator color={theme.colors.primary} style={{ margin: 16 }} /> : undefined}
        />
      )}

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

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 20, paddingTop: 16 },
  round: {
    width: 44, height: 44, borderRadius: 22, backgroundColor: theme.colors.surface,
    borderWidth: 1, borderColor: theme.colors.border, alignItems: 'center', justifyContent: 'center',
  },
  list: { padding: 20, gap: 10 },
  empty: { textAlign: 'center', marginTop: 40, color: theme.colors.muted },
  footer: { padding: 20, paddingTop: 12 },
  cartBar: {
    height: 56, borderRadius: 28, backgroundColor: theme.colors.ink, flexDirection: 'row',
    alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20,
  },
});
