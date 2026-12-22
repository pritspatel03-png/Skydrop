// S9-FE-01 · S9-M1: four tabs, the cart bar above them and the way back to an open SOS request.
import { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CalendarDays, House, User } from 'lucide-react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { theme } from '@skydrop/ui-native';
import { formatPaise } from '@skydrop/shared';
import { quoteCart } from '../lib/catalog';
import { cartCount, cartSubtotalPaise, useAppStore } from '../lib/store';
import { useSos } from '../lib/sos';
import { useT } from '../lib/i18n';

export const TABS = [
  { name: 'home', label: 'tabHome' }, { name: 'sos', label: 'tabSos' }, { name: 'rent', label: 'tabRent' }, { name: 'profile', label: 'tabProfile' },
] as const;

/** SOS keeps its leaf tile with a white cross: found first, but not red. */
const SosMark = () => (
  <Svg width={26} height={26} viewBox="0 0 26 26">
    <Rect width={26} height={26} rx={7} fill={theme.colors.success} />
    <Path d="M10.5 6h5v4.5H20v5h-4.5V20h-5v-4.5H6v-5h4.5z" fill={theme.colors.surface} />
  </Svg>
);

export function CartBar() {
  const t = useT();
  const router = useRouter();
  const cart = useAppStore((s) => s.cart);
  const drop = useAppStore((s) => s.defaultDropPoint);
  const sig = cart.map((c) => `${c.product_id}:${c.qty}`).join(',');
  // Same key and request as the cart screen, so the two totals are the same number.
  const quote = useQuery({
    queryKey: ['quote', drop?.id, sig], enabled: !!drop && cart.length > 0, placeholderData: keepPreviousData,
    queryFn: () => quoteCart({ drop_point_id: drop!.id, items: cart.map((c) => ({ product_id: c.product_id, qty: c.qty })), priority: false }),
  });
  const count = cartCount(cart);
  if (!count) return null;
  const total = formatPaise(quote.data?.subtotal_paise ?? cartSubtotalPaise(cart));
  return (
    <Pressable accessibilityRole="button" style={s.cart} onPress={() => router.push('/cart')}>
      <Text style={s.cartText}>{t(count === 1 ? 'barOneItem' : 'barItems', { count, total })}</Text>
      <View style={s.view}><Text style={s.viewText}>{t('barView')}</Text></View>
    </Pressable>
  );
}

interface Props {
  state: { index: number; routes: { name: string; key: string }[] };
  navigateToTab: (routeKey: string) => void;
}

export function TabBar({ state, navigateToTab }: Props) {
  const go = (name: string) => { const r = state.routes.find((x) => x.name === name); if (r) navigateToTab(r.key); };
  const t = useT();
  const insets = useSafeAreaInsets();
  const reduced = useReducedMotion();
  const { width } = useWindowDimensions();
  const active = state.routes[state.index]?.name;
  const at = TABS.findIndex((x) => x.name === active);
  const open = useSos((x) => x.open);
  const reset = useSos((x) => x.reset);
  const x = useRef(new Animated.Value(Math.max(at, 0))).current;
  useEffect(() => {
    if (at < 0) return;
    if (reduced) x.setValue(at);
    else Animated.spring(x, { toValue: at, stiffness: 322, damping: 35.9, mass: 1, useNativeDriver: true }).start();
  }, [at, reduced, x]);

  // During an open request the SOS screen has its own "Other tabs" button instead.
  if (active === 'sos' && open) return null;
  const tabW = width / TABS.length;
  return (
    <View>
      {active !== 'sos' && <CartBar />}
      {open && (
        <Pressable accessibilityRole="button" style={s.strip} onPress={() => go('sos')}>
          <View style={s.stripMark}><SosMark /></View>
          <View style={{ flex: 1 }}>
            <Text style={s.stripTitle}>{t('stripTitle')}</Text>
            <Text style={s.stripSub}>{open.owner ? t('stripFollows', { name: open.owner }) : t('stripNobody')}</Text>
          </View>
        </Pressable>
      )}
      <View style={[s.bar, { paddingBottom: Math.max(insets.bottom, 18) }]} accessibilityRole="tablist">
        {at >= 0 && (
          <Animated.View style={[s.line, { left: tabW / 2 - 20, transform: [{ translateX: x.interpolate({ inputRange: [0, 3], outputRange: [0, tabW * 3] }) }] }]} />
        )}
        {TABS.map((tab) => {
          const on = tab.name === active;
          const colour = on ? theme.colors.ink : theme.colors.muted;
          const Icon = tab.name === 'home' ? House : tab.name === 'rent' ? CalendarDays : User;
          return (
            <Pressable key={tab.name} testID={`tab-${tab.name}`} accessibilityRole="tab" accessibilityState={{ selected: on }} style={s.tab}
              onPress={() => { if (on && tab.name === 'sos') reset(); go(tab.name); }}>
              {tab.name === 'sos' ? <SosMark /> : <Icon size={26} color={colour} fill={on ? colour : 'none'} />}
              <Text style={[s.label, { color: colour }, (on || tab.name === 'sos') && s.labelOn, tab.name === 'sos' && { color: theme.colors.ink }]}>{t(tab.label)}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  bar: { flexDirection: 'row', backgroundColor: theme.colors.surface, borderTopWidth: 1, borderColor: theme.colors.border },
  line: { position: 'absolute', top: 0, width: 40, height: 4, backgroundColor: theme.colors.ink },
  tab: { flex: 1, minHeight: 60, alignItems: 'center', justifyContent: 'center', gap: 4, paddingTop: 6 },
  label: { fontFamily: theme.fonts.regular, fontSize: 14, lineHeight: 18 },
  labelOn: { fontFamily: theme.fonts.bold },
  cart: { minHeight: 68, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, backgroundColor: theme.colors.ink },
  cartText: { fontFamily: theme.fonts.semibold, fontSize: 16, color: theme.colors.surface },
  view: { minHeight: 48, minWidth: 126, borderRadius: theme.radius.input, backgroundColor: theme.colors.accent, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12 },
  viewText: { fontFamily: theme.fonts.bold, fontSize: 16, color: theme.colors.ink },
  strip: { minHeight: 72, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, backgroundColor: theme.colors.success },
  stripMark: { width: 44, height: 44, borderRadius: 12, backgroundColor: theme.colors.surface, alignItems: 'center', justifyContent: 'center' },
  stripTitle: { fontFamily: theme.fonts.bold, fontSize: 17, color: theme.colors.surface },
  stripSub: { fontFamily: theme.fonts.regular, fontSize: 16, color: theme.colors.surface },
});
