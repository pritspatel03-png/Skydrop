import { useEffect } from 'react';
import { View, StyleSheet, Pressable, ScrollView, RefreshControl, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import {
  CloudOff,
  MapPin,
  ChevronDown,
  Search,
  Mic,
  FileText,
  Pill,
  FlaskConical,
  ShoppingBasket,
  Baby,
} from 'lucide-react-native';
import { Screen, Button, H1, H2, Caption, theme, Shimmer, StaggerItem } from '@skydrop/ui-native';
import { formatPaise } from '@skydrop/shared';
import { useAppStore, cartCount, cartSubtotalPaise } from '../../lib/store';
import { getCategories, getProducts } from '../../lib/catalog';
import { ProductImage } from '../../components/ProductImage';
import { useT } from '../../lib/i18n';
import { RefillSlot } from '../../components/RefillSlot';

// Icons + accent colour for the first four categories (C06 grid).
const CAT_STYLE = [
  { Icon: Pill, color: theme.modes.walk },
  { Icon: FlaskConical, color: theme.modes.drone },
  { Icon: ShoppingBasket, color: theme.modes.bike },
  { Icon: Baby, color: theme.colors.error },
];

// C06 Home.
import { DeliveryWindow } from '../../components/DeliveryWindow';
export default function Home() {
  const router = useRouter();
  const t = useT();
  const drop = useAppStore((s) => s.defaultDropPoint);
  const user = useAppStore((s) => s.user);
  const cart = useAppStore((s) => s.cart);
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

  const count = cartCount(cart);
  const total = cartSubtotalPaise(cart);
  const area = drop?.name?.split(',')[0] ?? t('chooseDropPoint');
  const firstName = user?.name?.split(' ')[0] ?? t('friend');
  const initial = (user?.name ?? 'S').charAt(0).toUpperCase();
  const h = new Date().getHours();
  const greet = t(h < 12 ? 'greetingMorning' : h < 17 ? 'greetingAfternoon' : 'greetingEvening');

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
  return (
    <Screen padded={false}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={products.isFetching && !products.isLoading}
            onRefresh={() => {
              categories.refetch();
              products.refetch();
            }}
          />
        }
      >
        <View style={styles.headerRow}>
          <Pressable style={styles.locChip} hitSlop={8} onPress={() => router.push('/drop-point')}>
            <MapPin size={16} color={theme.colors.primary} strokeWidth={2} />
            <Text style={styles.locText} numberOfLines={1}>
              {area}
            </Text>
            <ChevronDown size={16} color={theme.colors.ink} strokeWidth={2} />
          </Pressable>
          <Pressable
            style={styles.avatar}
            hitSlop={8}
            onPress={() => router.push('/profile')}
            accessibilityRole="button"
            accessibilityLabel="Profile"
          >
            <Text style={styles.avatarText}>{initial}</Text>
          </Pressable>
        </View>

        <H1>{t('greetingLine', { greeting: greet, name: firstName })}</H1>

        <RefillSlot />

        {/* search */}
        <Pressable style={styles.search} onPress={() => router.push('/search')}>
          <Search size={20} color={theme.colors.muted} strokeWidth={2} />
          <Text style={styles.searchText} numberOfLines={1}>
            {t('searchPlaceholder')}
          </Text>
        </Pressable>

        <Pressable accessibilityRole="button" style={styles.talk} onPress={() => router.push('/talk')}>
          <View style={styles.talkIcon}>
            <Mic size={22} color={theme.colors.ink} strokeWidth={2} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.rxTitle}>{t('talkTile')}</Text>
            <Text style={styles.rxSub}>{t('talkTileSub')}</Text>
          </View>
        </Pressable>

        {/* upload prescription */}
        <Pressable style={styles.rxCard} onPress={() => router.push('/search')}>
          <View style={styles.rxIcon}>
            <FileText size={24} color="#FFFFFF" strokeWidth={2} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.rxTitle}>{t('uploadRx')}</Text>
            <Text style={styles.rxSub}>{t('uploadRxSub')}</Text>
          </View>
        </Pressable>

        {/* category grid */}
        <View style={styles.grid}>
          {(categories.data?.items ?? []).slice(0, 4).map((c, i) => {
            const { Icon, color } = CAT_STYLE[i] ?? CAT_STYLE[0];
            return (
              <Pressable
                key={c.id}
                style={styles.catCard}
                onPress={() =>
                  router.push({ pathname: '/products', params: { category: c.id, title: c.name } })
                }
              >
                <Icon size={26} color={color} strokeWidth={2} />
                <Text style={styles.catName}>{c.name}</Text>
              </Pressable>
            );
          })}
        </View>

        <DeliveryWindow />
        <View style={styles.sectionHead}>
          <H2>{t('orderAgain')}</H2>
          <Pressable onPress={() => router.push('/search')}>
            <Text style={styles.seeAll}>{t('seeAll')}</Text>
          </Pressable>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 12 }}
        >
          {(products.data?.items ?? []).slice(0, 8).map((p, i) => (
            <StaggerItem key={p.id} index={i}>
              <Pressable style={styles.tile} onPress={() => router.push(`/product/${p.id}`)}>
                <ProductImage url={p.image_url} style={styles.tileImg} iconSize={26} />
                <Text style={styles.tileName} numberOfLines={2}>
                  {p.name}
                </Text>
                <Text style={styles.tilePrice}>{formatPaise(p.price_paise)}</Text>
              </Pressable>
            </StaggerItem>
          ))}
        </ScrollView>
      </ScrollView>

      {count > 0 ? (
        <View style={styles.footer}>
          <Pressable style={styles.cartBar} onPress={() => router.push('/cart')}>
            <Text style={{ color: '#fff', fontFamily: theme.fonts.semibold, fontSize: 15 }}>
              {t('cartBar', { count, total: formatPaise(total) })}
            </Text>
            <Text
              style={{ color: theme.colors.accent, fontFamily: theme.fonts.bold, fontSize: 15 }}
            >
              {t('viewCart')}
            </Text>
          </Pressable>
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, paddingBottom: 32, gap: 16 },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  locChip: {
    height: 36,
    paddingHorizontal: 12,
    borderRadius: 18,
    maxWidth: '75%',
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  locText: {
    flexShrink: 1,
    fontFamily: theme.fonts.semibold,
    fontSize: 14,
    color: theme.colors.ink,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontFamily: theme.fonts.bold, fontSize: 16, color: theme.colors.primary },
  search: {
    height: 50,
    borderRadius: 25,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
  },
  searchText: { flex: 1, fontFamily: theme.fonts.regular, fontSize: 16, color: theme.colors.muted },
  talk: { borderRadius: 20, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.border },
  talkIcon: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.colors.accent },
  rxCard: {
    backgroundColor: theme.colors.surfaceAlt,
    borderRadius: 20,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  rxIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rxTitle: { fontFamily: theme.fonts.heading, fontSize: 18, color: theme.colors.ink },
  rxSub: { fontFamily: theme.fonts.regular, fontSize: 14, color: theme.colors.muted, marginTop: 2 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  catCard: {
    width: '48%',
    minHeight: 92,
    borderRadius: 20,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: 14,
    justifyContent: 'space-between',
    gap: 24,
  },
  catName: { fontFamily: theme.fonts.bold, fontSize: 16, color: theme.colors.ink },
  sectionHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  seeAll: {
    fontFamily: theme.fonts.semibold,
    fontSize: 14,
    color: theme.colors.primary,
    textDecorationLine: 'underline',
  },
  tile: {
    width: 108,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 16,
    padding: 8,
    gap: 6,
  },
  tileImg: { height: 56, borderRadius: 10, backgroundColor: theme.colors.sand },
  tileName: { fontFamily: theme.fonts.semibold, fontSize: 13, color: theme.colors.ink },
  tilePrice: { fontFamily: theme.fonts.regular, fontSize: 13, color: theme.colors.muted },
  footer: { padding: 20, paddingTop: 12 },
  cartBar: {
    height: 56,
    borderRadius: 28,
    backgroundColor: theme.colors.ink,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },
});
