// S8x-05 cold box card. Motion S8-M5: tiles count up, the recommended bar drains, then success haptic.
import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { CountUp, Pop, theme, useMotion } from '@skydrop/ui-native';
import { HubButton } from './primitives';
import { ICE_PACKS, type Box, type ColdBox } from '../../lib/coldbox';

const h = theme.hub;
const NAMES: Record<Box, string> = { normal: 'Normal bag', insulated: 'Insulated + 1 pack', insulated_2_packs: 'Insulated + 2 packs' };
const packs = (n: number) => `${n} ice pack${n === 1 ? '' : 's'}`;

function Drain({ from, to }: { from: number; to: number }) {
  const { reduced } = useMotion();
  const level = useSharedValue(reduced ? to : from);
  useEffect(() => {
    level.value = reduced ? to : withTiming(to, { duration: 500 });
  }, [to, reduced]);
  const anim = useAnimatedStyle(() => ({ width: `${Math.max(2, level.value * 100)}%` }));
  return (
    <View style={styles.track}>
      <Animated.View style={[styles.level, anim]} />
    </View>
  );
}

export function ColdBoxCard({ data, saving, error, onConfirm }: {
  data: Extract<ColdBox, { required: true }>; saving?: boolean; error?: string | null; onConfirm: () => void;
}) {
  const box = data.recommended;
  const n = ICE_PACKS[box];
  const p = (b: Box) => data.options.find((o) => o.box === b)?.p_excursion;
  const normal = p('normal'), chosen = p(box);
  const tile = (b: Box, value: number, good: boolean) => (
    <View style={[styles.tile, { backgroundColor: good ? h.leafTint : h.roseTint }]}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={styles.small}>{NAMES[b]}</Text>
        {good ? <Pop delay={500}><Text style={{ color: h.skyStrong }}>❄</Text></Pop> : null}
      </View>
      <CountUp to={value * 100} duration={400} format={(v) => `${Math.round(v)}%`} style={[styles.percent, { color: good ? h.leaf : h.rose }]} />
      <Text style={styles.tiny}>chance it leaves 2–8 °C</Text>
      {good && normal !== undefined ? <Drain from={normal} to={value} /> : null}
    </View>
  );
  return (
    <View style={{ gap: 12 }}>
      <View style={styles.card}>
        <Text style={styles.title}>{box === 'normal' ? 'A normal bag is enough' : 'Use the insulated box'}</Text>
        <Text style={styles.body}>
          With <Text style={{ fontWeight: '700' }}>{packs(n)}</Text>. Outside {Math.round(data.outside_c)} °C
          {data.weather_assumed ? ' (assumed)' : ''}, trip about {Math.round(data.route_min)} min by {data.mode}.
        </Text>
        {data.model_available && normal !== undefined && chosen !== undefined ? (
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {tile('normal', normal, false)}
            {box !== 'normal' ? tile(box, chosen, true) : null}
          </View>
        ) : (
          <Text style={[styles.body, { color: h.amber }]}>Risk numbers are unavailable. Pack for the hottest case.</Text>
        )}
        <Text style={styles.note}>
          Model trained on simulated runs; not a certification. Pharmacist rules come first.
        </Text>
        {error ? <Text accessibilityRole="alert" style={[styles.note, { color: h.rose }]}>{error}</Text> : null}
        {data.confirmed ? (
          <Pop>
            <Text style={styles.done}>✓ Box confirmed with {packs(data.confirmed.ice_packs)}</Text>
          </Pop>
        ) : (
          <HubButton label={saving ? 'Saving…' : `Box packed with ${packs(n)}`} variant={saving ? 'disabled' : 'primary'} onPress={onConfirm} />
        )}
      </View>
      {data.drone_paused ? (
        <Text style={styles.paused}>
          <Text style={{ fontWeight: '700' }}>Prefer bike today.</Text> Drone is paused for cold items in this heat (team rule).
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: h.bgCard, borderWidth: 3, borderColor: h.skyStrong, borderRadius: 20, padding: 18, gap: 12 },
  title: { fontFamily: theme.fonts.heading, fontSize: 22, color: h.ink },
  body: { fontFamily: theme.fonts.regular, fontSize: 16, lineHeight: 22, color: h.ink },
  tile: { flex: 1, borderRadius: 12, padding: 10, gap: 2 },
  small: { fontFamily: theme.fonts.regular, fontSize: 13, color: h.slate },
  percent: { fontFamily: theme.fonts.headingX, fontSize: 24 },
  tiny: { fontFamily: theme.fonts.regular, fontSize: 12, color: h.slate },
  track: { height: 4, borderRadius: 2, backgroundColor: h.bgCard, marginTop: 4, overflow: 'hidden' },
  level: { height: 4, backgroundColor: h.leaf },
  note: { fontFamily: theme.fonts.regular, fontSize: 13, lineHeight: 18, color: h.slate },
  done: { fontFamily: theme.fonts.bold, fontSize: 17, color: h.leaf, textAlign: 'center', paddingVertical: 14 },
  paused: { backgroundColor: h.amberTint, borderRadius: 16, padding: 14, fontFamily: theme.fonts.regular, fontSize: 15, lineHeight: 20, color: h.ink, overflow: 'hidden' },
});
