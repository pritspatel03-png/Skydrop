// S3-UI-01 DroneCard + HubLoginLayout.
import { Text, View, type ViewProps } from 'react-native';
import { theme } from '@skydrop/ui-native';

const h = theme.hub;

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

export function HubLoginLayout({ slogan, children }: { slogan: string; children: ViewProps['children'] }) {
  return (
    <View style={{ flex: 1, flexDirection: 'row', backgroundColor: h.bgScreen }}>
      <View style={{ width: 420, backgroundColor: h.ink, padding: 48, justifyContent: 'center', gap: 20 }}>
        <View style={{ width: 48, height: 48, borderRadius: 12, backgroundColor: h.marigold }} />
        <Text style={{ fontSize: 30, lineHeight: 38, fontWeight: '700', color: '#FFFFFF', fontFamily: theme.fonts.heading }}>{slogan}</Text>
        <Text style={{ fontSize: 16, lineHeight: 24, color: h.navInactive }}>SkyDrop hub — staff only</Text>
      </View>
      <View style={{ flex: 1, paddingVertical: 72, paddingHorizontal: 64, justifyContent: 'center', gap: 16 }}>{children}</View>
    </View>
  );
}
