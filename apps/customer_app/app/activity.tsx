// S9-FE-02 · S9x-07: all orders, rentals and SOS requests, newest first.
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { Button, Screen, Shimmer, theme } from '@skydrop/ui-native';
import { getActivity, isOver, type Activity } from '../lib/activity';
import { listItems } from '../lib/rent';
import { rupees } from '../lib/shop';
import { useT } from '../lib/i18n';
import { ItemArt } from '../components/design/S9x05';
import { ArrivingCard, BagArt, EntryRow, History, PacksArt, SosRow } from '../components/design/S9x07';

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
  const rentItems = useQuery({ queryKey: ['rent-items'], queryFn: listItems }).data?.items;
  const date = (at: string) => new Date(at).toLocaleDateString('en-GB', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short' });
  const rentArt = (title: string, width: number) => <ItemArt id={rentItems?.find((i) => title.startsWith(i.name))?.id ?? ''} width={width} />;
  return (
    <Screen padded={false}>
      <History
        back={{ label: t('rentBack'), onPress: () => (router.canGoBack() ? router.back() : router.replace('/home')) }}
        title={t('activityTitle')}
        tabs={FILTERS.map(([value, label]) => ({ key: label, label: t(label), on: kind === value, onPress: () => setKind(value) }))}
        more={q.hasNextPage ? { label: t('activityMore'), onPress: () => void q.fetchNextPage() } : undefined}
      >
        {q.isLoading && <View style={s.pad}>{[0, 1, 2].map((i) => <Shimmer key={i} style={{ height: 80 }} />)}</View>}
        {q.isError && <View style={s.pad}><Text style={s.text}>{(q.error as Error).message}</Text><Button label={t('retry')} onPress={() => void q.refetch()} /></View>}
        {q.data && !items.length && <Text style={[s.text, s.pad]}>{t('activityEmpty')}</Text>}
        {items.map((a) => {
          const sub = `${a.status_label} · ${date(a.at)}`;
          const price = a.total_paise != null ? rupees(a.total_paise) : undefined;
          if (a.kind === 'sos') return <SosRow key={a.kind + a.id} name={a.title} sub={sub} />;
          if (a.kind === 'rental') return <EntryRow key={a.kind + a.id} tall art={rentArt(a.title, 60)} name={a.title} sub={sub} price={price} onPress={() => router.push(`/rentals/${a.id}`)} />;
          const open = () => router.push(`/orders/${a.id}/detail`);
          if (!isOver(a)) return <ArrivingCard key={a.kind + a.id} label={t('activityOnItsWay')} big={a.status_label} note={a.title} art={<BagArt />} onPress={open} />;
          return <EntryRow key={a.kind + a.id} art={<PacksArt />} name={a.title} sub={sub} price={price} onPress={open} />;
        })}
      </History>
    </Screen>
  );
}

const s = StyleSheet.create({
  pad: { padding: 20, gap: 10 },
  text: { fontFamily: theme.fonts.regular, fontSize: 16, color: theme.colors.ink },
});
