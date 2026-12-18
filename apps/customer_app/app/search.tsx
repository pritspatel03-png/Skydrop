import { preview } from '../visual/seed';
import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Pressable, FlatList, ScrollView, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Body, Caption, Field, BackButton, theme } from '@skydrop/ui-native';
import { useAppStore } from '../lib/store';
import { getCategories, getProducts, type ProductListItem } from '../lib/catalog';
import { ProductRow } from '../components/ProductRow';

type IoniconName = React.ComponentProps<typeof Ionicons>['name'];
// seed category icon slugs -> Ionicons (fallback keeps unknown ones safe)
const CAT_ICON: Record<string, IoniconName> = {
  pill: 'medkit', medicine: 'medkit', baby: 'happy', firstaid: 'bandage', bandage: 'bandage',
  grocery: 'basket', basket: 'basket', personal: 'sparkles', hygiene: 'sparkles', wellness: 'fitness', household: 'home',
};
const TOP_SEARCHES = ['Paracetamol', 'Vitamin C', 'Hand sanitizer', 'Band-aid', 'Cough syrup', 'ORS', 'Thermometer', 'Face mask'];

// C-search: debounced typo-tolerant search; browse landing when no query yet.
export default function Search() {
  const router = useRouter();
  const hubId = useAppStore((s) => s.defaultDropPoint?.hub_id);
  const initial = preview('S1x-03') ? 'Paracetamol' : preview('S1x-06--no-results') ? 'xyzmed' : '';
  const [text, setText] = useState(initial);
  const [focused, setFocused] = useState(false);
  const [query, setQuery] = useState(initial);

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
  const popular = useQuery({ queryKey: ['popular', hubId], enabled: !!hubId, queryFn: () => getProducts({ hubId: hubId!, limit: 6 }) });

  const items: ProductListItem[] = results.data?.pages.flatMap((p) => p.items) ?? [];

  return (
    <Screen padded={false}>
      <View style={styles.header}>
        <BackButton onPress={() => router.back()} />
        <View style={{ flex: 1 }}>
          <Field
            label=""
            value={text}
            onChangeText={setText}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            focused={focused}
            placeholder="Search e.g. paracetamol"
            autoFocus={!initial}
            returnKeyType="search"
            left={<Ionicons name="search" size={18} color={theme.colors.muted} />}
          />
        </View>
      </View>

      {!enabled ? (
        <ScrollView contentContainerStyle={styles.browse} keyboardShouldPersistTaps="handled">
          <Text style={styles.section}>Top categories</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tileRow}>
            {categories.data?.items.map((c) => (
              <Pressable key={c.id} style={styles.tile} onPress={() => router.push({ pathname: '/products', params: { category: c.id, title: c.name } })}>
                <View style={styles.tileIcon}>
                  <Ionicons name={(c.icon && CAT_ICON[c.icon]) || 'cube'} size={26} color={theme.colors.primary} />
                </View>
                <Caption style={styles.tileLabel} numberOfLines={1}>{c.name}</Caption>
              </Pressable>
            ))}
          </ScrollView>

          <Text style={styles.section}>Top searches</Text>
          <View style={styles.chips}>
            {TOP_SEARCHES.map((s) => (
              <Pressable key={s} style={styles.chip} onPress={() => setText(s)}>
                <Caption style={{ fontWeight: '600', color: theme.colors.ink }}>{s}</Caption>
              </Pressable>
            ))}
          </View>

          {popular.data?.items.length ? (
            <>
              <Text style={styles.section}>Popular right now</Text>
              <View style={{ gap: 10 }}>
                {popular.data.items.map((p) => <ProductRow key={p.id} p={p} />)}
              </View>
            </>
          ) : null}
        </ScrollView>
      ) : results.isLoading ? (
        <ActivityIndicator color={theme.colors.primary} style={{ marginTop: 32 }} />
      ) : results.isError && !items.length ? (
        <View style={styles.center}><Body>Could not load results.</Body>
        <Pressable accessibilityRole="button" onPress={()=>void results.refetch()} style={styles.chip}><Body>Try again</Body></Pressable></View>
      ) : items.length === 0 ? (
        <View style={styles.center}>
          <View style={{padding:25,backgroundColor:theme.colors.surfaceAlt,borderRadius:60}}><Ionicons name="search-outline" size={56} color={theme.colors.primary}/></View>
          <Body style={{ fontFamily:theme.fonts.heading,fontSize:21,textAlign:'center' }}>No results for “{query}”</Body>
          <Caption>Check the spelling or browse a category.</Caption>
          <View style={[styles.chips,{maxWidth:255,justifyContent:'center'}]}>
            {categories.data?.items.map((c) => (
              <Pressable key={c.id} style={[styles.chip,{backgroundColor:theme.colors.surface,borderWidth:1,borderColor:theme.colors.border}]} onPress={() => router.push({ pathname: '/products', params: { category: c.id, title: c.name } })}>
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
          keyboardShouldPersistTaps="handled"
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
  browse: { padding: 16, paddingTop: 4, gap: 14, paddingBottom: 40 },
  section: { fontFamily: theme.fonts.heading, fontSize: 18, color: theme.colors.ink, marginTop: 6 },
  tileRow: { gap: 12, paddingVertical: 2, paddingRight: 8 },
  tile: { width: 72, alignItems: 'center', gap: 6 },
  tileIcon: { width: 64, height: 64, borderRadius: 18, backgroundColor: theme.colors.surfaceAlt, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: theme.colors.border },
  tileLabel: { fontSize: 12, textAlign: 'center', color: theme.colors.ink },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { height: 38, paddingHorizontal: 14, borderRadius: 19, backgroundColor: theme.colors.surfaceAlt, borderWidth: 1, borderColor: theme.colors.border, justifyContent: 'center' },
  list: { padding: 16, gap: 10 },
});
