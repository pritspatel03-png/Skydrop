// S3-UI-01 DroneCard + HubLoginLayout.
import { Pressable, Text, View, type ViewProps } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { theme, Logo } from '@skydrop/ui-native';

const h = theme.hub;

// HM-04/05 phone top bar: back button + title + sub.
export function HubScreenTopBar({ title, sub, onBack }: { title: string; sub?: string; onBack: () => void }) {
  return (
    <SafeAreaView edges={['top']} style={{ backgroundColor: h.bgScreen }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingTop: 10, paddingBottom: 10 }}>
        <Pressable onPress={onBack} accessibilityLabel="Back" style={{ width: 48, height: 48, borderRadius: 14, borderWidth: 2, borderColor: h.ink, alignItems: 'center', justifyContent: 'center', backgroundColor: h.bgCard }}>
          <Ionicons name="chevron-back" size={24} color={h.ink} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 24, fontWeight: '800', color: h.ink, fontFamily: theme.fonts.heading }} numberOfLines={1}>{title}</Text>
          {sub ? <Text style={{ fontSize: 14, color: h.slate }}>{sub}</Text> : null}
        </View>
      </View>
    </SafeAreaView>
  );
}

export function DroneCard({ name, bay, batteryPct, state }: { name: string; bay: string; batteryPct: number; state: string }) {
  return (
    <View style={{ borderWidth: 2, borderColor: h.lineStrong, borderRadius: 16, padding: 14, gap: 10, backgroundColor: h.bgCard }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={{ width: 64, height: 64, borderRadius: 14, backgroundColor: h.droneTint, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ fontSize: 28 }}>🛸</Text>
        </View>
        <View>
          <Text style={{ fontSize: 26, fontWeight: '700', color: h.ink, fontFamily: theme.fonts.heading }}>{name}</Text>
          <Text style={{ fontSize: 16, color: h.slate }}>{bay} · battery {batteryPct}% · {state}</Text>
        </View>
      </View>
    </View>
  );
}

// HM-01 frame: dark navy header (logo + slogan + subtitle) over a light body.
export function HubLoginLayout({ slogan, subtitle, children }: { slogan: string; subtitle: string; children: ViewProps['children'] }) {
  return (
    <View style={{ flex: 1, backgroundColor: h.ink }}>
      <SafeAreaView edges={['top']} style={{ backgroundColor: h.ink }}>
        <View style={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 22, gap: 12 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: h.marigold, alignItems: 'center', justifyContent: 'center' }}>
              <Logo variant="mark" tone="mono-ink" size={26} />
            </View>
            <Text style={{ fontSize: 19, fontWeight: '700', color: '#FFFFFF' }}>SkyDrop Hub</Text>
          </View>
          <Text style={{ fontSize: 30, lineHeight: 36, fontWeight: '800', color: '#FFFFFF', fontFamily: theme.fonts.heading }}>{slogan}</Text>
          <Text style={{ fontSize: 13, color: '#9FB0C7' }}>{subtitle}</Text>
        </View>
      </SafeAreaView>
      <SafeAreaView edges={['left', 'right', 'bottom']} style={{ flex: 1, backgroundColor: h.bgScreen }}>
        <View style={{ flex: 1, width: '100%', maxWidth: 600, alignSelf: 'center', paddingHorizontal: 16, paddingTop: 18 }}>{children}</View>
      </SafeAreaView>
    </View>
  );
}
