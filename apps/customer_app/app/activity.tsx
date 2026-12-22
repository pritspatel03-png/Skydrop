// S9-FE-02 · S9x-07: all orders, rentals and SOS requests, newest first.
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useInfiniteQuery } from '@tanstack/react-query';
import { BackButton, Button, H1, Screen, Shimmer, theme } from '@skydrop/ui-native';
import { getActivity, type Activity } from '../lib/activity';
import { useT } from '../lib/i18n';
import { ActivityRow } from '../components/ActivityRow';

const FILTERS = [[undefined, 'activityAll'], ['order', 'activityOrder'], ['rental', 'activityRental'], ['sos', 'activitySos']] as const;

export default function ActivityScreen() {
  const t = useT();
  const router = useRouter();
  const [kind, setKind] = useState<Activity['kind'] | undefined>();
  const q = useInfiniteQuery({
    queryKey: ['activity', kind ?? 'all'], initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam }) => getActivity(kind, pageParam), getNextPageParam: (last) => last.next_cursor ?? undefined,
  });
  const items = q.data?.pages.flatMap((p) => p.items) ?? [];
  return (
    <Screen padded={false}>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 10 }}>
        <BackButton onPress={() => (router.canGoBack() ? router.back() : router.replace('/home'))} />
        <H1>{t('activityTitle')}</H1>
        <View style={s.filters}>
          {FILTERS.map(([value, label]) => (
            <Pressable key={label} accessibilityRole="button" accessibilityState={{ selected: kind === value }} style={[s.chip, kind === value && s.on]} onPress={() => setKind(value)}>
              <Text style={[s.chipText, kind === value && { color: theme.colors.surface }]}>{t(label)}</Text>
            </Pressable>
          ))}
        </View>
        {q.isLoading && [0, 1, 2].map((i) => <Shimmer key={i} style={{ height: 80 }} />)}
        {q.isError && <><Text style={s.text}>{(q.error as Error).message}</Text><Button label={t('retry')} onPress={() => void q.refetch()} /></>}
        {q.data && !items.length && <Text style={s.text}>{t('activityEmpty')}</Text>}
        {items.map((a) => <ActivityRow key={a.kind + a.id} a={a} />)}
        {q.hasNextPage && <Button label={t('activityMore')} variant="secondary" loading={q.isFetchingNextPage} onPress={() => void q.fetchNextPage()} />}
      </ScrollView>
    </Screen>
  );
}

const s = StyleSheet.create({
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 16, borderRadius: theme.radius.pill, borderWidth: 1, borderColor: theme.colors.ink },
  on: { backgroundColor: theme.colors.ink },
  chipText: { fontFamily: theme.fonts.semibold, fontSize: 15, color: theme.colors.ink },
  text: { fontFamily: theme.fonts.regular, fontSize: 16, color: theme.colors.ink },
});
