// HM-02 bottom tab bar (phone). Orders/Pack/Load/Stock/Rx; Rx only for pharmacists.
import { View, Text, Pressable, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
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
      <View style={wide ? {width: RAIL_WIDTH, paddingHorizontal: 12, gap: 8} : { flexDirection: 'row', height: 64, paddingHorizontal: 4 }}>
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
              style={[{ alignItems: 'center', justifyContent: 'center', gap: 3 }, wide ? { height: 72, borderRadius: 16, backgroundColor: on ? h.marigold : 'transparent' } : { flex: 1 }]}
            >
              <Pill style={{ width: 56, height: 32, borderRadius: 16, backgroundColor: on ? h.marigold : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name={t.icon} size={22} color={on ? h.ink : '#E8EEF7'} />
                {badge ? (
                  <View style={{ position: 'absolute', top: -5, right: 0, minWidth: 18, height: 18, borderRadius: 9, backgroundColor: h.rose, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 }}>
                    <Text style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '800' }}>{badge}</Text>
                  </View>
                ) : null}
              </Pill>
              <Text style={{ fontSize: 12, fontWeight: on ? '800' : '600', color: on ? (wide ? h.ink : h.marigold) : '#E8EEF7' }}>{t.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </SafeAreaView>
  );
}
