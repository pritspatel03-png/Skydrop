// S9x-07: delivery, rental and SOS differ by picture and ground, not only by a word. SOS has no price.
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { formatPaise } from '@skydrop/shared';
import { theme } from '@skydrop/ui-native';
import type { Activity } from '../lib/activity';
import { Art } from './Art';

const LOOK = {
  order: { art: 'carry-bag', tint: theme.hub.droneTint },
  rental: { art: 'calculator', tint: theme.colors.surfaceAlt },
  sos: { art: 'first-aid-kit', tint: theme.hub.leafTint },
} as const;

export function ActivityRow({ a }: { a: Activity }) {
  const router = useRouter();
  const go = a.kind === 'order' ? () => router.push(`/orders/${a.id}/detail`) : a.kind === 'rental' ? () => router.push(`/rentals/${a.id}`) : undefined;
  const date = new Date(a.at).toLocaleDateString('en-GB', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short' });
  return (
    <Pressable accessibilityRole={go ? 'button' : undefined} disabled={!go} onPress={go} style={[s.row, { backgroundColor: LOOK[a.kind].tint }]}>
      <Art name={LOOK[a.kind].art} size={52} />
      <View style={{ flex: 1 }}>
        <Text style={s.title} numberOfLines={2}>{a.title}</Text>
        <Text style={s.sub}>{a.status_label} · {date}</Text>
      </View>
      {a.kind !== 'sos' && a.total_paise != null && <Text style={s.title}>{formatPaise(a.total_paise)}</Text>}
    </Pressable>
  );
}

const s = StyleSheet.create({
  row: { minHeight: 80, flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: theme.radius.card },
  title: { fontFamily: theme.fonts.bold, fontSize: 16, color: theme.colors.ink },
  sub: { fontFamily: theme.fonts.regular, fontSize: 14, color: theme.colors.muted },
});
