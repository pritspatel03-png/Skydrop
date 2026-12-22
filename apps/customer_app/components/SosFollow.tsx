// S9-FE-04 · S9x-03: only what is true right now. No minutes, no countdown, no arrival time.
import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useReducedMotion } from 'react-native-reanimated';
import Svg, { Circle, Line, Path, Rect } from 'react-native-svg';
import { ChevronDown } from 'lucide-react-native';
import { haptics, theme } from '@skydrop/ui-native';
import { useT } from '../lib/i18n';
import { callNumber, DONE, type SosView } from '../lib/sos';
import { Art } from './Art';
import { CallButton, Choice, Stay } from './SosParts';

const clock = (iso: string) => new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
const WHY: Record<string, 'sosWhyWeather' | 'sosWhyNoVehicle' | 'sosWhyNoKit' | 'sosWhyArea'> = {
  WEATHER_AND_NO_RIDER: 'sosWhyWeather', NO_VEHICLE: 'sosWhyNoVehicle', NO_KIT: 'sosWhyNoKit', OUT_OF_AREA: 'sosWhyArea',
};
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

/** S9-M4: a dot travels the slack Line only while nobody has answered. */
function Waiting({ hub }: { hub: string }) {
  const reduced = useReducedMotion();
  const at = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduced) return;
    const loop = Animated.loop(Animated.timing(at, { toValue: 1, duration: 1200, delay: 800, useNativeDriver: false }));
    loop.start();
    return () => loop.stop();
  }, [at, reduced]);
  return (
    <View style={s.scene} accessible accessibilityLabel={hub}>
      <Svg viewBox="0 0 390 200" width="100%" height={200}>
        <Circle cx={36} cy={90} r={11} fill={theme.colors.primary} />
        <Path d="M36 90 Q160 170 270 90" fill="none" stroke={theme.colors.muted} strokeWidth={3} />
        <Circle cx={320} cy={78} r={60} fill="none" stroke={theme.colors.muted} strokeWidth={2} strokeDasharray="6 6" />
        {!reduced && (
          <AnimatedCircle r={5} fill={theme.colors.ink}
            cx={at.interpolate({ inputRange: [0, 0.5, 1], outputRange: [36, 156, 270] })}
            cy={at.interpolate({ inputRange: [0, 0.5, 1], outputRange: [90, 130, 90] })} />
        )}
      </Svg>
      <Text style={s.sceneLabel}>{hub}</Text>
    </View>
  );
}

/** Schematic, not a street map: you, the vehicles and where each is going. */
function Lines({ r }: { r: SosView }) {
  const t = useT();
  const pts = [r.place, ...r.vehicles.flatMap((v) => (v.position ? [v.position, v.destination] : [v.destination]))];
  const lats = pts.map((p) => p.lat), lngs = pts.map((p) => p.lng);
  const span = Math.max(Math.max(...lats) - Math.min(...lats), Math.max(...lngs) - Math.min(...lngs), 0.002);
  const xy = (p: { lat: number; lng: number }) => ({
    x: 195 + ((p.lng - (Math.max(...lngs) + Math.min(...lngs)) / 2) / span) * 260,
    y: 130 - ((p.lat - (Math.max(...lats) + Math.min(...lats)) / 2) / span) * 190,
  });
  const you = xy(r.place);
  return (
    <View style={s.scene}>
      <Svg viewBox="0 0 390 260" width="100%" height={260}>
        {r.vehicles.filter((v) => v.status !== 'aborted').map((v) => {
          const to = xy(v.destination), from = v.position ? xy(v.position) : null;
          const colour = v.kind === 'drone' ? theme.modes.drone : theme.modes.bike;
          return [
            from && <Line key={v.kind + 'l'} x1={from.x} y1={from.y} x2={to.x} y2={to.y} stroke={colour} strokeWidth={5} strokeDasharray={v.status === 'assigned' ? '2 8' : undefined} />,
            <Rect key={v.kind + 't'} x={to.x - 7} y={to.y - 7} width={14} height={14} rx={3} fill={colour} />,
            from && (v.kind === 'drone'
              ? <Path key={v.kind + 'm'} d={`M${from.x} ${from.y - 13}l13 13-13 13-13-13z`} fill={colour} />
              : <Circle key={v.kind + 'm'} cx={from.x} cy={from.y} r={11} fill={colour} />),
          ];
        })}
        <Circle cx={you.x} cy={you.y} r={11} fill={theme.colors.primary} stroke={theme.colors.surface} strokeWidth={3} />
      </Svg>
      <Text style={s.sceneLabel}>
        {[t('sosYou'), ...r.vehicles.filter((v) => v.status !== 'aborted').map((v) => (v.stale ? `${v.name}: ${t('sosStale')}` : v.name))].join(' · ')}
      </Text>
    </View>
  );
}

export function SosFollow({ r, onCancel, onDone }: { r: SosView; onCancel: () => void; onDone: () => void }) {
  const t = useT();
  const router = useRouter();
  const [asking, setAsking] = useState(false);
  const number = r.emergency_number;
  const call = () => callNumber(number, router, r.demo);
  const hub = r.hub_phone ? <View style={{ flex: 1 }}><Choice label={t('sosCallHub')} onPress={() => callNumber(r.hub_phone!, router, r.demo)} /></View> : null;

  // S9-M5: one firm tap when a real person confirms.
  const hadOwner = useRef(!!r.owner);
  useEffect(() => {
    if (r.owner && !hadOwner.current) haptics.success();
    hadOwner.current = !!r.owner;
  }, [r.owner]);

  if (DONE.includes(r.status)) {
    const cant = r.status === 'cannot_deliver';
    return (
      <ScrollView contentContainerStyle={s.body}>
        <Text style={s.title} accessibilityRole="header">{t(cant ? 'sosCant' : r.status === 'cancelled' ? 'sosCancelled' : 'sosClosed')}</Text>
        {cant && <Text style={s.lead}>{t('sosStayWith', { number })}</Text>}
        {cant && (
          <View style={s.scene}>
            <Svg viewBox="0 0 390 80" width="100%" height={80}>
              <Line x1={40} y1={40} x2={220} y2={40} stroke={theme.colors.ink} strokeWidth={4} />
              <Rect x={217} y={28} width={6} height={24} fill={theme.colors.warning} />
              <Line x1={228} y1={40} x2={340} y2={40} stroke={theme.colors.muted} strokeWidth={3} strokeDasharray="3 7" />
              <Circle cx={350} cy={40} r={10} fill={theme.colors.primary} />
            </Svg>
            <Text style={s.sceneLabel}>{t('sosHeld')}</Text>
          </View>
        )}
        {cant && <Text style={s.text}>{t(WHY[r.reason ?? ''] ?? 'sosWhyOther')}</Text>}
        <Text style={s.muted}>{t('sosClosedNote', { id: r.id })}</Text>
        {cant && <CallButton number={number} onPress={call} />}
        <View style={s.row}>
          {cant && hub}
          <View style={{ flex: 1 }}><Choice label={t(cant ? 'sosOtherItem' : 'sosNewRequest')} onPress={onDone} /></View>
        </View>
      </ScrollView>
    );
  }

  const rider = r.vehicles.find((v) => v.kind === 'rider' && v.status !== 'aborted');
  const drone = r.vehicles.find((v) => v.kind === 'drone' && v.status !== 'aborted');
  const moving = r.vehicles.some((v) => v.position);
  const hubName = t('sosHubName', { hub: r.owner?.hub ?? 'SkyDrop' });
  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={s.body}>
        <View style={s.topRow}>
          <Pressable accessibilityRole="button" style={s.link} onPress={() => router.navigate('/home')}>
            <ChevronDown size={20} color={theme.colors.ink} />
            <Text style={s.linkText}>{t('sosOtherTabs')}</Text>
          </Pressable>
          <Pressable accessibilityRole="button" style={s.link} onPress={() => setAsking(true)}>
            <Text style={[s.linkText, { textDecorationLine: 'underline' }]}>{t('sosCancel')}</Text>
          </Pressable>
        </View>
        {asking && (
          <View style={{ gap: 10 }} accessibilityRole="alert">
            <Text style={s.lead}>{t('sosCancelConfirm')}</Text>
            <View style={s.row}>
              <View style={{ flex: 1 }}><Choice label={t('sosKeep')} onPress={() => setAsking(false)} /></View>
              <View style={{ flex: 1 }}><Choice label={t('sosYesCancel')} onPress={onCancel} /></View>
            </View>
          </View>
        )}
        {r.owner ? (
          <View style={s.ownerRow}>
            <Art name="hub-coordinator" size={82} />
            <View style={{ flex: 1 }}>
              <Text style={s.ownerName} accessibilityRole="header" accessibilityLiveRegion="polite">{t('sosFollowing', { name: r.owner.name })}</Text>
              <Text style={s.muted}>{t('sosHubSince', { hub: r.owner.hub ?? 'SkyDrop', time: clock(r.owner.confirmed_at) })}</Text>
            </View>
          </View>
        ) : (
          <>
            <Text style={s.title} accessibilityRole="header">{t('sosSent')}</Text>
            <Text style={s.muted}>{t('sosSentTo', { item: r.item.name, place: r.place.label ?? t('sosPinned') })} {t('sosSentAt', { time: clock(r.sent_at) })}</Text>
          </>
        )}
        {moving ? <Lines r={r} /> : <Waiting hub={hubName} />}
        {!r.owner && <Text style={s.strong} accessibilityLiveRegion="polite">{t('sosNobody')}</Text>}
        {rider && <Text style={s.strong}>{t(rider.status === 'arrived' ? 'sosRiderArrived' : 'sosRiding', { name: rider.name })}</Text>}
        {drone && !rider && <Text style={s.strong}>{t('sosDroneFlying', { name: drone.name })}</Text>}
        {(r.collect || (drone && rider)) && <Text style={s.text}>{t('sosDroneCollect', { item: r.item.name, where: r.collect?.where ?? drone!.goes_to })}</Text>}
        <Stay number={number} />
        <Text style={s.muted}>{t('sosNoPromise')}</Text>
      </ScrollView>
      <View style={s.dock}>
        <CallButton size="dock" number={number} onPress={call} />
        {hub}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  body: { padding: 20, gap: 14 },
  title: { fontFamily: theme.fonts.headingX, fontSize: 36, lineHeight: 42, color: theme.colors.ink },
  lead: { fontFamily: theme.fonts.bold, fontSize: 22, lineHeight: 29, color: theme.colors.ink },
  ownerRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  ownerName: { fontFamily: theme.fonts.heading, fontSize: 24, color: theme.colors.ink },
  strong: { fontFamily: theme.fonts.bold, fontSize: 18, color: theme.colors.ink },
  text: { fontFamily: theme.fonts.regular, fontSize: 16, lineHeight: 23, color: theme.colors.ink },
  muted: { fontFamily: theme.fonts.regular, fontSize: 15, lineHeight: 21, color: theme.colors.muted },
  scene: { backgroundColor: theme.colors.sandSoft, marginHorizontal: -20, paddingVertical: 8 },
  sceneLabel: { textAlign: 'center', fontFamily: theme.fonts.semibold, fontSize: 14, color: theme.colors.ink },
  topRow: { flexDirection: 'row', justifyContent: 'space-between' },
  link: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 6 },
  linkText: { fontFamily: theme.fonts.semibold, fontSize: 16, color: theme.colors.ink },
  row: { flexDirection: 'row', gap: 16 },
  dock: { flexDirection: 'row', gap: 16, padding: 20 },
});
