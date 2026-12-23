import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { theme } from '@skydrop/ui-native';
import { useAppStore } from '../lib/store';
import { getCategories, getProducts, type ProductListItem } from '../lib/catalog';
import { useT } from '../lib/i18n';
import { packArt, toShopItem } from '../lib/shop';
import { NoResult, Results } from '../components/design/RC03';

const TOP_SEARCHES = [
  'Paracetamol',
  'Vitamin C',
  'Hand sanitizer',
  'Band-aid',
  'Cough syrup',
  'ORS',
  'Thermometer',
  'Face mask',
];

// RC-03: debounced typo-tolerant search; popular products while there is no query.
export default function Search() {
  const router = useRouter();
  const t = useT();
  const hubId = useAppStore((s) => s.defaultDropPoint?.hub_id);
  const addToCart = useAppStore((s) => s.addToCart);
  const [text, setText] = useState('');
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState('all');

  // 400 ms debounce, min 2 chars.
  useEffect(() => {
    const id = setTimeout(() => setQuery(text.trim()), 400);
    return () => clearTimeout(id);
  }, [text]);

  const searching = query.length >= 2;
  const results = useInfiniteQuery({
    queryKey: ['search', hubId, searching ? query : '', kind],
    enabled: !!hubId,
    initialPageParam: '',
    queryFn: ({ pageParam }) =>
      getProducts({
        hubId: hubId!,
        query: searching ? query : undefined,
        category: kind === 'all' ? undefined : kind,
        limit: searching ? 20 : 6,
        cursor: pageParam || undefined,
      }),
    getNextPageParam: (last) => last.next_cursor ?? undefined,
  });
  const categories = useQuery({ queryKey: ['categories'], queryFn: getCategories });
  const items: ProductListItem[] = results.data?.pages.flatMap((p) => p.items) ?? [];

  const shared = {
    query: text,
    onQuery: setText,
    kinds: [{ id: 'all', name: t('all') }, ...(categories.data?.items ?? [])],
    kind,
    onKind: setKind,
  };

  if (searching && results.isSuccess && items.length === 0 && kind === 'all') {
    return (
      <NoResult
        {...shared}
        query={query}
        onCategory={(id) => {
          setText('');
          setKind(id);
        }}
      />
    );
  }

  // The API gives no total, so a count is only shown when every result is loaded.
  const count =
    searching && results.isSuccess && !results.hasNextPage
      ? items.length === 1
        ? t('oneResultFor', { q: query })
        : t('resultsFor', { n: items.length, q: query })
      : undefined;

  const footer = (
    <View style={styles.footer}>
      {results.isLoading || results.isFetchingNextPage ? (
        <ActivityIndicator color={theme.colors.primary} />
      ) : null}
      {results.isError ? (
        <Pressable
          accessibilityRole="button"
          onPress={() => void results.refetch()}
          style={styles.chip}
        >
          <Text style={styles.chipText}>{`${t('searchError')} ${t('tryAgain')}`}</Text>
        </Pressable>
      ) : null}
      {searching && results.isSuccess && items.length === 0 ? (
        <Text style={styles.chipText}>{t('notOnShelves', { q: query })}</Text>
      ) : null}
      {results.hasNextPage && !results.isFetchingNextPage ? (
        <Pressable
          accessibilityRole="button"
          onPress={() => void results.fetchNextPage()}
          style={styles.chip}
        >
          <Text style={styles.chipText}>{t('showMore')}</Text>
        </Pressable>
      ) : null}
      {!searching &&
        TOP_SEARCHES.map((s) => (
          <Pressable
            key={s}
            accessibilityRole="button"
            onPress={() => setText(s)}
            style={styles.chip}
          >
            <Text style={styles.chipText}>{s}</Text>
          </Pressable>
        ))}
    </View>
  );

  return (
    <Results
      {...shared}
      count={count}
      items={items.map(toShopItem)}
      footer={footer}
      onOpen={(id) => router.push(`/product/${id}`)}
      onAdd={(id) => {
        const p = items.find((x) => x.id === id);
        if (p) addToCart({ product_id: p.id, name: p.name, price_paise: p.price_paise, art: packArt(p) }, 1);
      }}
    />
  );
}

const styles = StyleSheet.create({
  footer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: theme.space(1),
    padding: theme.space(2),
  },
  chip: {
    minHeight: 48,
    justifyContent: 'center',
    paddingHorizontal: 14,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: theme.colors.borderStrong,
    backgroundColor: theme.colors.surface,
  },
  chipText: { fontFamily: theme.fonts.semibold, fontSize: 15, color: theme.colors.ink },
});
