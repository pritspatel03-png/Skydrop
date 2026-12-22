import { useEffect } from 'react';
import { View, StyleSheet, Pressable, ScrollView, RefreshControl, Text, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { CloudOff, ChevronDown, Search, Mic, ReceiptText } from 'lucide-react-native';
import { Screen, Button, H2, Caption, theme, Shimmer, StaggerItem } from '@skydrop/ui-native';
import { formatPaise } from '@skydrop/shared';
import { useAppStore } from '../../lib/store';
import { getCategories, getProducts } from '../../lib/catalog';
import { getMyOrders, getOrder } from '../../lib/orders';
import { ProductImage } from '../../components/ProductImage';
import { Art } from '../../components/Art';
import type { ArtName } from '../../components/artSvg';
import { SCENES } from '../../components/scenes';
import { useT } from '../../lib/i18n';
import { RefillSlot } from '../../components/RefillSlot';

// C06 Home.
import { DeliveryWindow } from '../../components/DeliveryWindow';
export default function Home() {
  const router = useRouter();
  const t = useT();
  const drop = useAppStore((s) => s.defaultDropPoint);
  const user = useAppStore((s) => s.user);
  const hubId = drop?.hub_id;

  useEffect(() => {
    if (!drop) router.replace('/drop-point');
  }, [drop, router]);

  const categories = useQuery({ queryKey: ['categories'], queryFn: getCategories });
  const products = useQuery({
    queryKey: ['products', hubId, 'popular'],
    queryFn: () => getProducts({ hubId: hubId!, limit: 10 }),
    enabled: !!hubId,
  });

  const orders = useQuery({ queryKey: ['my-orders', 'live'], queryFn: () => getMyOrders(undefined, 5), enabled: !!user });
  const live = orders.data?.items.find((o) => !['delivered', 'cancelled', 'failed'].includes(o.status));
  const toCategory = (i: number) => () => {
    const c = categories.data?.items[i];
    if (c) router.push({ pathname: '/products', params: { category: c.id, title: c.name } });
    else router.push('/search');
  };
  const shelf: { label: 'homeMedicines' | 'homePrescription' | 'homeEssentials'; art: ArtName[]; go: () => void }[] = [
    { label: 'homeMedicines', art: ['bottle', 'strip'], go: toCategory(0) },
    { label: 'homePrescription', art: ['injection-pen'], go: () => router.push('/(tabs)/prescriptions') },
    { label: 'homeEssentials', art: ['carry-bag', 'sachet'], go: toCategory(2) },
  ];
  const area = drop?.name?.split(',')[0] ?? t('chooseDropPoint');

  if (!products.data && (products.error || products.isPaused))
    return (
      <Screen>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14 }}>
          <View style={{ padding: 28, borderRadius: 60, backgroundColor: '#EFEAE1' }}>
            <CloudOff size={54} color={theme.colors.ink} />
          </View>
          <H2>{t(products.isPaused ? 'noConnection' : 'productsError')}</H2>
          <Caption style={{ textAlign: 'center' }}>{t('connectionHint')}</Caption>
        </View>
        <Button
          label={t('retryHome')}
          onPress={() => {
            void categories.refetch();
            void products.refetch();
          }}
        />
      </Screen>
    );
  if (products.isLoading)
    return (
      <Screen>
        <View style={{ gap: 14 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Shimmer style={{ height: 44, width: 44, borderRadius: 22 }} />
            <Shimmer style={{ height: 44, width: 44, borderRadius: 22 }} />
          </View>
          <Shimmer style={{ width: '64%', height: 28 }} />
          <Shimmer style={{ height: 52, borderRadius: 16 }} />
          {[0, 1].map((i) => (
            <View key={i} style={{ flexDirection: 'row', gap: 12 }}>
              {[0, 1].map((j) => (
                <Shimmer key={j} style={{ flex: 1, height: 120, borderRadius: 18 }} />
              ))}
            </View>
          ))}
          <Shimmer style={{ width: 150, height: 18 }} />
          <View style={{ flexDirection: 'row', gap: 12 }}>
            {[0, 1].map((i) => (
              <Shimmer
                key={i}
                testID={'product-skeleton-' + i}
                style={{ flex: 1, height: 120, borderRadius: 18 }}
              />
            ))}
          </View>
        </View>
      </Screen>
    );
  const empty = !live;
  return (
    <Screen padded={false}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={products.isFetching && !products.isLoading}
            onRefresh={() => {
              void categories.refetch();
              void products.refetch();
              void orders.refetch();
            }}
          />
        }
      >
        <View style={styles.headerRow}>
          <Pressable accessibilityRole="button" style={styles.locChip} onPress={() => router.push('/drop-point')}>
            <Text style={styles.locText} numberOfLines={1}>{drop ? area : t('homeAddress')}</Text>
            <ChevronDown size={16} color={theme.colors.ink} strokeWidth={2} />
          </Pressable>
          <Pressable accessibilityRole="button" style={styles.orders} onPress={() => router.push('/activity')}>
            <ReceiptText size={20} color={theme.colors.ink} />
            <Text style={styles.locText}>{t('ordersButton')}</Text>
          </Pressable>
        </View>

        {live ? <LiveOrder id={live.id} onFollow={() => router.push(`/orders/${live.id}/track`)} /> : (
          <Text style={styles.need} accessibilityRole="header">{t('homeNeed')}</Text>
        )}
        <RefillSlot />

        <View style={styles.search}>
          <Pressable accessibilityRole="search" style={styles.searchPart} onPress={() => router.push('/search')}>
            <Search size={20} color={theme.colors.muted} strokeWidth={2} />
            <Text style={styles.searchText} numberOfLines={1}>{t('homeSearchPlaceholder')}</Text>
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel={t('talkTile')} style={[styles.talk, empty && styles.talkPrimary]} onPress={() => router.push('/talk')}>
            <Mic size={20} color={empty ? theme.colors.ink : theme.colors.accent} />
            <Text style={[styles.talkText, empty && { color: theme.colors.ink }]}>{t('homeTalk')}</Text>
          </Pressable>
        </View>

        <View style={styles.shelf}>
          {shelf.map((bay) => (
            <Pressable key={bay.label} accessibilityRole="button" style={styles.bay} onPress={bay.go}>
              <View style={styles.packs}>{bay.art.map((name) => <Art key={name} name={name} size={empty ? 72 : 52} />)}</View>
              <View style={styles.plank} />
              <Text style={styles.bayLabel}>{t(bay.label)}</Text>
            </Pressable>
          ))}
        </View>

        <DeliveryWindow />
        {(products.data?.items?.length ?? 0) > 0 && !empty && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>
            {products.data!.items.slice(0, 8).map((p, i) => (
              <StaggerItem key={p.id} index={i}>
                <Pressable style={styles.tile} onPress={() => router.push(`/product/${p.id}`)}>
                  <ProductImage url={p.image_url} style={styles.tileImg} iconSize={26} />
                  <Text style={styles.tileName} numberOfLines={2}>{p.name}</Text>
                  <Text style={styles.tilePrice}>{formatPaise(p.price_paise)}</Text>
                </Pressable>
              </StaggerItem>
            ))}
          </ScrollView>
        )}
        <Caption>{t('homeDeliveryNote')}</Caption>
      </ScrollView>
    </Screen>
  );
}

/** The order is the hero while there is one. A window, never a single promised minute. */
function LiveOrder({ id, onFollow }: { id: string; onFollow: () => void }) {
  const t = useT();
  const order = useQuery({ queryKey: ['order', id], queryFn: () => getOrder(id), refetchInterval: 15000 });
  const o = order.data;
  const hm = (iso: string) => new Date(iso).toLocaleTimeString('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' });
  const range = o?.battery_wait ? `${hm(o.battery_wait.arrive_from)}–${hm(o.battery_wait.arrive_to)}`
    : o?.estimate ? hm(o.estimate.promise_by) : null;
  return (
    <View style={{ gap: 8 }}>
      <Text style={styles.hero}>{t('homeArrives', { id })}</Text>
      {range && <Text style={styles.range}>{range}</Text>}
      <View style={styles.heroScene}>
        <Image source={SCENES[o?.mode === 'bike' ? 'bike-rider' : 'drone-side']} style={{ width: 180, height: 150 }} resizeMode="contain" />
      </View>
      <View style={styles.headerRow}>
        <Text style={styles.locText}>{o?.status_label ?? ''}</Text>
        <Pressable accessibilityRole="button" style={styles.follow} onPress={onFollow}>
          <Text style={styles.seeAll}>{t('homeFollow')}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, paddingBottom: 32, gap: 16 },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  locChip: { minHeight: 48, maxWidth: '65%', flexDirection: 'row', alignItems: 'center', gap: 6 },
  locText: { flexShrink: 1, fontFamily: theme.fonts.semibold, fontSize: 16, color: theme.colors.ink },
  orders: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 6 },
  need: { fontFamily: theme.fonts.headingX, fontSize: 36, lineHeight: 42, color: theme.colors.ink },
  hero: { fontFamily: theme.fonts.regular, fontSize: 16, color: theme.colors.muted },
  range: { fontFamily: theme.fonts.headingX, fontSize: 52, lineHeight: 60, color: theme.colors.ink },
  heroScene: { backgroundColor: theme.colors.sandSoft, marginHorizontal: -20, alignItems: 'center', paddingVertical: 16 },
  follow: { minHeight: 48, justifyContent: 'center' },
  search: { minHeight: 56, flexDirection: 'row', borderRadius: theme.radius.input, overflow: 'hidden', borderWidth: 2, borderColor: theme.colors.ink, backgroundColor: theme.colors.surface },
  searchPart: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16 },
  searchText: { flex: 1, fontFamily: theme.fonts.regular, fontSize: 16, color: theme.colors.muted },
  talk: { minWidth: 104, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: theme.colors.ink },
  talkPrimary: { backgroundColor: theme.colors.accent },
  talkText: { fontFamily: theme.fonts.bold, fontSize: 16, color: theme.colors.surface },
  shelf: { flexDirection: 'row', flexWrap: 'wrap', backgroundColor: theme.colors.sand, marginHorizontal: -20, paddingTop: 8 },
  bay: { flexGrow: 1, flexBasis: '30%', alignItems: 'center', minHeight: 104 },
  packs: { flex: 1, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center' },
  plank: { alignSelf: 'stretch', height: 10, backgroundColor: theme.colors.borderStrong, borderTopWidth: 2, borderColor: theme.colors.ink },
  bayLabel: { fontFamily: theme.fonts.bold, fontSize: 15, color: theme.colors.ink, paddingVertical: 8 },
  seeAll: { fontFamily: theme.fonts.semibold, fontSize: 16, color: theme.colors.primary },
  tile: { width: 108, backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.border, borderRadius: 16, padding: 8, gap: 6 },
  tileImg: { height: 56, borderRadius: 10, backgroundColor: theme.colors.sand },
  tileName: { fontFamily: theme.fonts.semibold, fontSize: 13, color: theme.colors.ink },
  tilePrice: { fontFamily: theme.fonts.regular, fontSize: 13, color: theme.colors.muted },
});
