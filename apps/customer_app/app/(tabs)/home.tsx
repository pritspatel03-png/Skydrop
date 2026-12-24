// C06 / S9x-01 Home: a live order, else a refill reminder, else what do you need.
import { useEffect } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { CloudOff } from 'lucide-react-native';
import { Screen, Button, H2, Caption, theme, Shimmer } from '@skydrop/ui-native';
import { Art, Scene } from '@skydrop/ui-native/src/art';
import { useAppStore } from '../../lib/store';
import { getCategories } from '../../lib/catalog';
import { getMyOrders, getOrder } from '../../lib/orders';
import { useT } from '../../lib/i18n';
import { RefillSlot } from '../../components/RefillSlot';
import { HomeView, type HomeProps } from '../../components/design/S9x01';
import { scenes } from '../../components/design/scenes-s9x01';

const hm = (iso: string) =>
  new Date(iso).toLocaleTimeString('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' });

export default function Home() {
  const router = useRouter();
  const t = useT();
  const drop = useAppStore((s) => s.defaultDropPoint);
  const user = useAppStore((s) => s.user);

  useEffect(() => {
    if (!drop) router.replace('/drop-point');
  }, [drop, router]);

  const categories = useQuery({ queryKey: ['categories'], queryFn: getCategories });
  const orders = useQuery({ queryKey: ['my-orders', 'live'], queryFn: () => getMyOrders(undefined, 5), enabled: !!user });
  const live = orders.data?.items.find((o) => !['delivered', 'cancelled', 'failed'].includes(o.status));
  const order = useQuery({ queryKey: ['order', live?.id], queryFn: () => getOrder(live!.id), enabled: !!live, refetchInterval: 15000 });

  if (!categories.data && (categories.error || categories.isPaused))
    return (
      <Screen>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14 }}>
          <View style={{ padding: 28, borderRadius: 60, backgroundColor: theme.colors.sand }}>
            <CloudOff size={54} color={theme.colors.ink} />
          </View>
          <H2>{t(categories.isPaused ? 'noConnection' : 'productsError')}</H2>
          <Caption style={{ textAlign: 'center' }}>{t('connectionHint')}</Caption>
        </View>
        <Button label={t('retryHome')} onPress={() => void categories.refetch()} />
      </Screen>
    );
  if (categories.isLoading)
    return (
      <Screen>
        <View style={{ gap: 14 }}>
          <Shimmer style={{ width: '64%', height: 28 }} />
          <Shimmer style={{ height: 60, borderRadius: 18 }} />
          {[0, 1].map((i) => (
            <Shimmer key={i} testID={'product-skeleton-' + i} style={{ height: 160, borderRadius: 18 }} />
          ))}
        </View>
      </Screen>
    );

  const toCategory = (i: number) => () => {
    const c = categories.data?.items[i];
    if (c) router.push({ pathname: '/products', params: { category: c.id, title: c.name } });
    else router.push('/search');
  };
  const area = drop?.name?.split(',')[0];
  const place = { label: area ?? t('homeAddress'), onPress: () => router.push('/drop-point') };
  const bays: HomeProps['bays'] = [
    { label: t('homeMedicines'), onPress: toCategory(0) },
    { label: t('homePrescription'), onPress: () => router.push('/(tabs)/prescriptions') },
    { label: t('homeEssentials'), onPress: toCategory(2) },
  ];

  const o = order.data;
  const wait = o?.battery_wait;
  const follow = () => router.push(`/orders/${live!.id}/track`);
  const home = (
    <HomeView
      place={place}
      orders={{ label: t('ordersButton'), onPress: () => router.push('/activity') }}
      live={
        live
          ? {
              title: t('homeArrives', { id: live.id.slice(-6).toUpperCase() }),
              window: wait ? `${hm(wait.arrive_from)}–${hm(wait.arrive_to)}` : o?.estimate ? hm(o.estimate.promise_by) : ' ',
              art:
                o?.mode === 'bike' ? (
                  <View style={{ width: 390, height: 304, alignItems: 'center', justifyContent: 'center' }}>
                    <Art name="bike-rider" width={220} />
                  </View>
                ) : (
                  <Scene xml={scenes.hero} width={390} height={304} />
                ),
              status: wait ? t('waitingCharge') : (o?.status_label ?? ''),
              line: wait ? t('leavesItself', { drone: wait.drone_name, need: wait.needed_pct }) : (o?.drop_point.name ?? ''),
              follow: { label: t('homeFollow'), a11y: t('homeFollowA11y', { id: live.id.slice(-6).toUpperCase() }), onPress: follow },
            }
          : undefined
      }
      heading={t('homeNeed')}
      search={{
        placeholder: t(live ? 'homeSearchPlaceholder' : 'homeSearchName'),
        button: t('homeSearchButton'),
        onPress: () => router.push('/search'),
      }}
      talk={{ label: t('homeTalk'), a11y: t('talkTile'), hint: t('homeHoldHint'), onPress: () => router.push('/talk') }}
      bays={bays}
      upload={t('homeUpload')}
      note={t('homeDeliveryNote')}
      refreshing={orders.isFetching && !orders.isLoading}
      onRefresh={() => {
        void categories.refetch();
        void orders.refetch();
      }}
    />
  );
  if (live) return home;

  const hour = Number(new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit' }).slice(0, 2));
  const name = user?.name?.split(' ')[0] ?? t('friend');
  return (
    <RefillSlot
      fallback={home}
      place={place.label}
      onPlace={place.onPress}
      initial={name[0]!.toUpperCase()}
      onProfile={() => router.push('/(tabs)/profile')}
      greeting={t(hour < 12 ? 'greetMorning' : hour < 17 ? 'greetAfternoon' : 'greetEvening', { name })}
      search={{ label: t('homeSearchPlaceholder'), onPress: () => router.push('/search') }}
      tiles={[
        { label: t('homeMedicines'), onPress: toCategory(0) },
        { label: t('homeUpload'), onPress: () => router.push('/(tabs)/prescriptions') },
        { label: t('homeEssentials'), onPress: toCategory(2) },
        { label: t('talkTile'), onPress: () => router.push('/talk') },
      ]}
    />
  );
}
