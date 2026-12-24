// HM-02 bottom tab bar (phone). Orders/Pack/Load/Stock/Rx; Rx only for pharmacists.
import { View, Text, Pressable, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Path, Rect } from 'react-native-svg';
import { theme, Pop, haptics } from '@skydrop/ui-native';

const h = theme.hub;

export type HubTab = 'orders' | 'pack' | 'load' | 'stock' | 'rent' | 'rx';

const TABS: { key: HubTab; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { key: 'orders', label: 'Orders', icon: 'file-tray-full-outline' },
  { key: 'pack', label: 'Pack', icon: 'cube-outline' },
  { key: 'load', label: 'Load', icon: 'qr-code-outline' },
  { key: 'stock', label: 'Stock', icon: 'file-tray-stacked-outline' },
  { key: 'rent', label: 'Rent', icon: 'calendar-outline' },
  { key: 'rx', label: 'Rx', icon: 'document-text-outline' },
];

const RAIL_WIDTH = 104;
// The design's 24 px rail icons.
const RAIL_ICONS: Record<HubTab, string> = {
  orders: 'M4 5h16v14H4zM4 10h16',
  pack: 'M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8',
  load: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4z',
  stock: 'M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10',
  rent: 'M5 5h14v15H5zM9 3v4M15 3v4M8 13h8',
  rx: 'M6 3h9l4 4v14H6zM9 13h7M9 17h5',
};

export function useHubLayout() {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const wide = width >= 900 && width > height;
  return {
    wide,
    page: {
      flex: 1,
      backgroundColor: h.bgScreen,
      paddingLeft: wide ? RAIL_WIDTH + insets.left : 0,
      paddingBottom: wide ? insets.bottom : 0,
      paddingRight: wide ? insets.right : 0,
    },
  };
}

export function HubTabBar({ active, onPress, badges = {}, isPharmacist = true }: {
  active: HubTab;
  onPress: (key: HubTab) => void;
  badges?: Partial<Record<HubTab, number>>;
  isPharmacist?: boolean;
}) {
  const { wide } = useHubLayout();
  const router = useRouter();
  const tabs = TABS.filter((t) => t.key !== 'rx' || isPharmacist);
  return (
    <SafeAreaView edges={wide ? ['top', 'left', 'bottom'] : ['bottom']} style={[{ backgroundColor: h.ink }, wide && {position: 'absolute', left: 0, top: 0, bottom: 0}]}>
      <View style={wide ? {width: RAIL_WIDTH, paddingHorizontal: 10, gap: 8} : { flexDirection: 'row', height: 64, paddingHorizontal: 4 }}>
        {wide && (
          <View style={{ height: 88, alignItems: 'center', paddingTop: 26 }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
            <Svg width={40} height={40} viewBox="0 0 40 40"><Rect x={9} y={9} width={22} height={22} rx={3.3} transform="rotate(45 20 20)" fill={h.marigold} /></Svg>
          </View>
        )}
        {tabs.map((t) => {
          const on = t.key === active;
          const badge = badges[t.key];
          const Pill = on ? Pop : View;
          return (
            <Pressable
              key={t.key}
              onPress={() => { haptics.light(); if (t.key === 'rent') router.replace('/rent'); else onPress(t.key); }}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
              accessibilityLabel={t.label}
              style={[{ alignItems: 'center', justifyContent: 'center', gap: 3 }, wide ? { height: 80, gap: 6, borderRadius: 16, backgroundColor: on ? h.marigold : 'transparent' } : { flex: 1 }]}
            >
              {wide ? (
                <>
                  <Svg width={28} height={28} viewBox="0 0 24 24" fill="none" stroke={on ? h.ink : '#E8EEF7'} strokeWidth={2} strokeLinejoin="round">
                    <Path d={RAIL_ICONS[t.key]} />
                  </Svg>
                  {badge ? (
                    <View style={{ position: 'absolute', top: 6, right: 14, minWidth: 18, height: 18, borderRadius: 9, backgroundColor: h.rose, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 }}>
                      <Text style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '800' }}>{badge}</Text>
                    </View>
                  ) : null}
                  <Text style={{ includeFontPadding: false, fontSize: 16, lineHeight: 20, fontFamily: on ? theme.fonts.bold : theme.fonts.regular, color: on ? h.ink : '#E8EEF7' }}>{t.label}</Text>
                </>
              ) : (
                <>
              <Pill style={{ width: 56, height: 32, borderRadius: 16, backgroundColor: on ? h.marigold : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name={t.icon} size={22} color={on ? h.ink : '#E8EEF7'} />
                {badge ? (
                  <View style={{ position: 'absolute', top: -5, right: 0, minWidth: 18, height: 18, borderRadius: 9, backgroundColor: h.rose, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 }}>
                    <Text style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '800' }}>{badge}</Text>
                  </View>
                ) : null}
              </Pill>
              <Text style={{ fontSize: 12, fontWeight: on ? '800' : '600', color: on ? h.marigold : '#E8EEF7' }}>{t.label}</Text>
                </>
              )}
            </Pressable>
          );
        })}
      </View>
    </SafeAreaView>
  );
}
