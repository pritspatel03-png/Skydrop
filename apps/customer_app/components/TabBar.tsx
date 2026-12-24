// S9-FE-01 · S9-M1: four tabs, the cart bar above them and the way back to an open SOS request.
import { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { theme } from '@skydrop/ui-native';
import { Art } from '@skydrop/ui-native/src/art';
import { packArt, rupees } from '../lib/shop';
import { quoteCart } from '../lib/catalog';
import { cartCount, cartSubtotalPaise, useAppStore } from '../lib/store';
import { useSos } from '../lib/sos';
import { useT } from '../lib/i18n';

export const TABS = [
  { name: 'home', label: 'tabHome' }, { name: 'sos', label: 'tabSos' }, { name: 'rent', label: 'tabRent' }, { name: 'profile', label: 'tabProfile' },
] as const;

/** SOS keeps its leaf tile with a white cross: found first, but not red. */
const SosMark = () => (
  <Svg width={30} height={26} viewBox="0 0 30 26">
    <Rect x={2} width={26} height={26} rx={7} fill={theme.colors.success} />
    <Path d="M12.2 4.5h5.6v5.7h5.7v5.6h-5.7v5.7h-5.6v-5.7h-5.7v-5.6h5.7z" fill={theme.colors.surface} />
  </Svg>
);

/** The design's own tab drawings: outlined when resting, filled when chosen. */
function TabIcon({ name, on }: { name: string; on: boolean }) {
  const stroke = on ? theme.colors.ink : theme.colors.muted;
  const fill = on ? theme.colors.ink : 'none';
  const inner = on ? theme.colors.surface : stroke;
  return (
    <Svg width={26} height={26} viewBox="0 0 26 26" fill="none" stroke={stroke} strokeWidth={on ? 2.2 : 2} strokeLinejoin="round" strokeLinecap="round">
      {name === 'home' ? (
        <Path d="M4 12L13 4l9 8v10h-6v-6h-6v6H4z" fill={fill} />
      ) : name === 'rent' ? (
        <>
          <Rect x={4} y={5} width={18} height={17} rx={3} fill={fill} />
          <Path d="M9 2.5V7M17 2.5V7" />
          <Path d="M8.5 14.5h9" stroke={inner} />
          <Circle cx={8.5} cy={14.5} r={1.6} fill={inner} stroke="none" />
          <Circle cx={17.5} cy={14.5} r={1.6} fill={inner} stroke="none" />
        </>
      ) : (
        <>
          <Circle cx={13} cy={8.5} r={4.5} fill={fill} />
          <Path d="M4.5 22c0-5 3.8-7 8.5-7s8.5 2 8.5 7z" fill={fill} />
        </>
      )}
    </Svg>
  );
}

/** The ink bar above the tabs: what is in the cart and the way to it. */
export function CartStrip({ art, items, total, view, onPress }: { art?: React.ReactNode; items: string; total: string; view: string; onPress: () => void }) {
  const [before, after = ''] = items.split(total);
  return (
    <Pressable accessibilityRole="button" style={s.cart} onPress={onPress}>
      {art}
      <Text style={s.cartText}>
        {before}
        <Text style={s.cartTotal}>{total}</Text>
        {after}
      </Text>
      <View style={s.view}><Text style={s.viewText}>{view}</Text></View>
    </Pressable>
  );
}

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
  const total = rupees(quote.data?.subtotal_paise ?? cartSubtotalPaise(cart));
  return (
    <CartStrip
      art={
        <View style={s.packs}>
          {cart.slice(0, 2).map((c, i) => (
            <View key={c.product_id} style={{ marginLeft: i ? -10 : 0 }}>
              <Art name={packArt({ name: c.name, pack_size: null, needs_prescription: false })} width={44} />
            </View>
          ))}
        </View>
      }
      items={t(count === 1 ? 'barOneItem' : 'barItems', { count, total })}
      total={total}
      view={t('barView')}
      onPress={() => router.push('/cart')}
    />
  );
}

/** The four tabs on their own, so the design gallery can draw them. */
export function Tabs({ active, width, bottom, line, onPress }: { active?: string; width: number; bottom: number; line?: Animated.AnimatedInterpolation<number> | number; onPress: (name: (typeof TABS)[number]['name'], on: boolean) => void }) {
  const t = useT();
  const tabW = (width - 16) / TABS.length;
  const at = TABS.findIndex((x) => x.name === active);
  return (
    <View style={[s.bar, { paddingBottom: bottom }]} accessibilityRole="tablist">
      {at >= 0 && (
        <Animated.View style={[s.line, { left: 8 + tabW / 2 - 20, transform: [{ translateX: line ?? at * tabW }] }]} />
      )}
      {TABS.map((tab) => {
        const on = tab.name === active;
        return (
          <Pressable key={tab.name} testID={`tab-${tab.name}`} accessibilityRole="tab" accessibilityState={{ selected: on }} style={s.tab}
            onPress={() => onPress(tab.name, on)}>
            {tab.name === 'sos' ? <SosMark /> : <TabIcon name={tab.name} on={on} />}
            <Text style={[s.label, { color: on || tab.name === 'sos' ? theme.colors.ink : theme.colors.muted }, (on || tab.name === 'sos') && s.labelOn]}>{t(tab.label)}</Text>
          </Pressable>
        );
      })}
    </View>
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
  const tabW = (width - 16) / TABS.length;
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
      <Tabs
        active={active}
        width={width}
        bottom={insets.bottom}
        line={x.interpolate({ inputRange: [0, 3], outputRange: [0, tabW * 3] })}
        onPress={(name, on) => { if (on && name === 'sos') reset(); go(name); }}
      />
    </View>
  );
}

const s = StyleSheet.create({
  bar: { flexDirection: 'row', minHeight: 78, paddingHorizontal: 8, backgroundColor: theme.colors.surface, borderTopWidth: 1, borderColor: '#E6DFD3' },
  line: { position: 'absolute', top: -1, width: 40, height: 4, borderBottomLeftRadius: 3, borderBottomRightRadius: 3, backgroundColor: theme.colors.ink },
  tab: { flex: 1, height: 60, alignItems: 'center', justifyContent: 'center', gap: 4 },
  label: { includeFontPadding: false, fontFamily: theme.fonts.regular, fontSize: 14, lineHeight: 18 },
  labelOn: { fontFamily: theme.fonts.bold },
  cart: { minHeight: 68, flexDirection: 'row', alignItems: 'center', gap: 10, paddingLeft: 14, paddingRight: 12, backgroundColor: theme.colors.ink },
  packs: { flexDirection: 'row' },
  cartText: { flex: 1, includeFontPadding: false, fontFamily: theme.fonts.regular, fontSize: 16, color: theme.colors.surface },
  cartTotal: { fontFamily: theme.fonts.bold },
  view: { minHeight: 48, minWidth: 126, borderRadius: theme.radius.input, backgroundColor: theme.colors.accent, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12 },
  viewText: { includeFontPadding: false, fontFamily: theme.fonts.bold, fontSize: 16, color: theme.colors.ink },
  strip: { minHeight: 72, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, backgroundColor: theme.colors.success },
  stripMark: { width: 44, height: 44, borderRadius: 12, backgroundColor: theme.colors.surface, alignItems: 'center', justifyContent: 'center' },
  stripTitle: { fontFamily: theme.fonts.bold, fontSize: 17, color: theme.colors.surface },
  stripSub: { fontFamily: theme.fonts.regular, fontSize: 16, color: theme.colors.surface },
});
