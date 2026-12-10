import { useState, useEffect } from 'react';
import { View, StyleSheet, Pressable, FlatList, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Body, Caption, Field, BackButton, theme } from '@skydrop/ui-native';
import { useAppStore } from '../lib/store';
import { getCategories, getProducts, type ProductListItem } from '../lib/catalog';
import { ProductRow } from '../components/ProductRow';

// C-search: debounced typo-tolerant search with cursor-paged infinite scroll.
export default function Search() {
  const router = useRouter();
  const hubId = useAppStore((s) => s.defaultDropPoint?.hub_id);
  const [text, setText] = useState('');
  const [focused, setFocused] = useState(false);
  const [query, setQuery] = useState('');

  // 400 ms debounce, min 2 chars.
  useEffect(() => {
    const t = setTimeout(() => setQuery(text.trim()), 400);
    return () => clearTimeout(t);
  }, [text]);

  const enabled = !!hubId && query.length >= 2;
  const results = useInfiniteQuery({
    queryKey: ['search', hubId, query],
    enabled,
    initialPageParam: '',
    queryFn: ({ pageParam }) => getProducts({ hubId: hubId!, query, limit: 20, cursor: pageParam || undefined }),
    getNextPageParam: (last) => last.next_cursor ?? undefined,
  });
  const categories = useQuery({ queryKey: ['categories'], queryFn: getCategories });

  const items: ProductListItem[] = results.data?.pages.flatMap((p) => p.items) ?? [];

  return (
    <Screen padded={false}>
      <View style={styles.header}>
        <BackButton onPress={() => router.back()} />
        <Field
          label=""
          value={text}
          onChangeText={setText}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          focused={focused}
          placeholder="Search e.g. paracetamol"
          left={<Ionicons name="search" size={18} color={theme.colors.muted} />}
        />
      </View>

      {!enabled ? (
        <View style={styles.center}>
          <Caption>Type at least 2 letters to search.</Caption>
        </View>
      ) : results.isLoading ? (
        <ActivityIndicator color={theme.colors.primary} style={{ marginTop: 32 }} />
      ) : items.length === 0 ? (
        <View style={styles.center}>
          <Body style={{ fontWeight: '600' }}>No results for “{query}”</Body>
          <View style={styles.chips}>
            {categories.data?.items.map((c) => (
              <Pressable key={c.id} style={styles.chip} onPress={() => router.push({ pathname: '/products', params: { category: c.id, title: c.name } })}>
                <Caption style={{ fontWeight: '600', color: theme.colors.ink }}>{c.name}</Caption>
              </Pressable>
            ))}
          </View>
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(p) => p.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => <ProductRow p={item} />}
          onEndReachedThreshold={0.4}
          onEndReached={() => results.hasNextPage && !results.isFetchingNextPage && results.fetchNextPage()}
          ListFooterComponent={results.isFetchingNextPage ? <ActivityIndicator color={theme.colors.primary} style={{ margin: 16 }} /> : undefined}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 16 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14, padding: 24 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' },
  chip: { height: 36, paddingHorizontal: 14, borderRadius: 18, backgroundColor: '#EFEAE1', justifyContent: 'center' },
  list: { padding: 16, gap: 10 },
});
