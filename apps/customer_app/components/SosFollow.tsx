// S9-FE-04 · S9x-03: only what is true right now. No minutes, no countdown, no arrival time.
import { useEffect, useRef, useState } from 'react';
import { Animated, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useReducedMotion } from 'react-native-reanimated';
import Svg, { Circle, Line, Path, Rect } from 'react-native-svg';
import { haptics, theme } from '@skydrop/ui-native';
import { useT } from '../lib/i18n';
import { callNumber, DONE, type SosView } from '../lib/sos';
import { Choice } from './SosParts';
import { CantView, FollowFrame, OwnerHeader, SentHeader, StayBlock, Status, WaitingArt } from './design/S9x03';

const clock = (iso: string) => new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
const WHY: Record<string, 'sosWhyWeather' | 'sosWhyNoVehicle' | 'sosWhyNoKit' | 'sosWhyArea'> = {
  WEATHER_AND_NO_RIDER: 'sosWhyWeather', NO_VEHICLE: 'sosWhyNoVehicle', NO_KIT: 'sosWhyNoKit', OUT_OF_AREA: 'sosWhyArea',
};

/** S9-M4: a dot travels the slack Line only while nobody has answered. */
function Travel() {
  const reduced = useReducedMotion();
  const at = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduced) return;
    const loop = Animated.loop(Animated.timing(at, { toValue: 1, duration: 1200, delay: 800, useNativeDriver: false }));
    loop.start();
    return () => loop.stop();
  }, [at, reduced]);
  if (reduced) return null;
  // The same curve as the design's line, from you to the hub.
  return (
    <Animated.View
      style={[s.dot, {
        left: at.interpolate({ inputRange: [0, 0.5, 1], outputRange: [57, 149, 239] }),
        top: at.interpolate({ inputRange: [0, 0.5, 1], outputRange: [119, 159, 119] }),
      }]}
    />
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

const clockS = (iso: string) => new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

export function SosFollow({ r, onCancel, onDone }: { r: SosView; onCancel: () => void; onDone: () => void }) {
  const t = useT();
  const router = useRouter();
  const [asking, setAsking] = useState(false);
  const number = r.emergency_number;
  const call = { label: t('sosCall', { number }), onPress: () => callNumber(number, router, r.demo) };
  const hub = r.hub_phone ? { label: t('sosCallHub'), onPress: () => callNumber(r.hub_phone!, router, r.demo) } : undefined;

  // S9-M5: one firm tap when a real person confirms.
  const hadOwner = useRef(!!r.owner);
  useEffect(() => {
    if (r.owner && !hadOwner.current) haptics.success();
    hadOwner.current = !!r.owner;
  }, [r.owner]);

  if (DONE.includes(r.status)) {
    const cant = r.status === 'cannot_deliver';
    const closed = t('sosClosedNote', { id: r.id });
    if (!cant) {
      return (
        <ScrollView contentContainerStyle={s.body}>
          <Text style={s.title} accessibilityRole="header">{t(r.status === 'cancelled' ? 'sosCancelled' : 'sosClosed')}</Text>
          <Text style={s.muted}>{closed}</Text>
          <Choice label={t('sosNewRequest')} onPress={onDone} />
        </ScrollView>
      );
    }
    return (
      <CantView
        title={t('sosCant')}
        stay={t('sosStayWith', { number })}
        item={{ name: r.item.name, you: r.place.label ?? t('sosYou'), held: t('sosHeld') }}
        why={t(WHY[r.reason ?? ''] ?? 'sosWhyOther')}
        closed={closed}
        call={call}
        hub={hub}
        other={{ label: t('sosOtherItem'), onPress: onDone }}
      />
    );
  }

  const rider = r.vehicles.find((v) => v.kind === 'rider' && v.status !== 'aborted');
  const drone = r.vehicles.find((v) => v.kind === 'drone' && v.status !== 'aborted');
  const moving = r.vehicles.some((v) => v.position);
  const hubName = t('sosHubName', { hub: r.owner?.hub ?? 'SkyDrop' });
  const last = r.vehicles.map((v) => v.updated_at).filter((x): x is string => !!x).sort().pop();
  const ago = last ? Math.max(0, Math.round((Date.now() - Date.parse(last)) / 1000)) : null;
  const collect = r.collect || (drone && rider) ? t('sosDroneCollect', { item: r.item.name, where: r.collect?.where ?? drone!.goes_to }) : undefined;
  const riding = rider
    ? t(rider.status === 'arrived' ? 'sosRiderArrived' : 'sosRiding', { name: rider.name })
    : drone ? t('sosDroneFlying', { name: drone.name }) : undefined;
  return (
    <FollowFrame
      other={{ label: t('sosOtherTabs'), onPress: () => router.navigate('/home') }}
      cancel={{ label: t('sosCancel'), onPress: () => setAsking(true) }}
      call={call}
      hub={hub}
    >
      {asking && (
        <View style={s.ask} accessibilityRole="alert">
          <Text style={s.lead}>{t('sosCancelConfirm')}</Text>
          <View style={s.row}>
            <View style={{ flex: 1 }}><Choice label={t('sosKeep')} onPress={() => setAsking(false)} /></View>
            <View style={{ flex: 1 }}><Choice label={t('sosYesCancel')} onPress={onCancel} /></View>
          </View>
        </View>
      )}
      {r.owner ? (
        <OwnerHeader
          title={t('sosFollowing', { name: r.owner.name })}
          since={t('sosHubSince', { hub: r.owner.hub ?? 'SkyDrop', time: clock(r.owner.confirmed_at) })}
          updated={ago === null ? undefined : t('sosUpdated', { n: ago })}
        />
      ) : (
        <SentHeader
          title={t('sosSent')}
          sub={`${t('sosSentTo', { item: r.item.name, place: r.place.label ?? t('sosPinned') })} ${t('sosSentAt', { time: clockS(r.sent_at) })}`}
        />
      )}
      {moving ? <Lines r={r} /> : <WaitingArt you={t('sosYou')} hub={hubName} dot={<Travel />} />}
      {!r.owner && <Status first={t('sosNobody')} />}
      {(riding || collect) && <Status strong first={riding ?? collect!} second={riding ? collect : undefined} />}
      <StayBlock stay={t('sosStay', { number })} alone={t('sosAlone')} note={t('sosNoPromise')} tight={!!(riding && collect)} />
    </FollowFrame>
  );
}

const s = StyleSheet.create({
  body: { padding: 20, gap: 14 },
  title: { fontFamily: theme.fonts.headingX, fontSize: 36, lineHeight: 42, color: theme.colors.ink },
  lead: { fontFamily: theme.fonts.bold, fontSize: 22, lineHeight: 29, color: theme.colors.ink },
  ask: { gap: 10, marginHorizontal: 20, marginTop: 8 },
  muted: { fontFamily: theme.fonts.regular, fontSize: 15, lineHeight: 21, color: theme.colors.muted },
  scene: { backgroundColor: theme.colors.sandSoft, paddingVertical: 8, marginTop: 8 },
  sceneLabel: { textAlign: 'center', fontFamily: theme.fonts.semibold, fontSize: 14, color: theme.colors.ink },
  row: { flexDirection: 'row', gap: 16 },
  dot: { position: 'absolute', width: 10, height: 10, borderRadius: 5, backgroundColor: theme.colors.ink },
});
