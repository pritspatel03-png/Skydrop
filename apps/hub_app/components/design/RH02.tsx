// RH-02 hub order board (tablet): the most urgent order on top, the rest as a timeline. Sizes are the design's.
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions, type RefreshControlProps } from 'react-native';
import Svg, { Line, Path, Rect, Circle } from 'react-native-svg';
import { theme } from '@skydrop/ui-native';
import { Scene } from '@skydrop/ui-native/src/art';
import { scenes } from './scenes-rh02';

const c = theme.colors;
const f = theme.fonts;
// Hairline, on-the-way band and priority red in the design; no tokens for them.
const rule = '#D9D0BF';
const band = '#E4EDFB';
const urgent = '#A3222D';
// The design's lighter drone violet and bike haldi on the timeline.
const lane = { drone: '#7C6CF2', bike: '#FFC63D' } as const;

/** Width of the design's timeline column: 410 px at 7.2 px a minute, gridlines 15 minutes apart. */
const PX_PER_MIN = 7.2;
const TICKS = [0, 115.2, 223.2, 331.2];

export interface Trip {
  /** Minutes until it has to leave, and until it was promised. */
  leave: number;
  promised: number;
  mode: 'drone' | 'bike';
  leaveAt?: string;
  promisedAt: string;
}

export interface BoardAction {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}

export interface BoardOrder {
  key: string;
  big: number;
  unit: string;
  code: string;
  tag: { label: string; tone: 'urgent' | 'plain' | 'done' };
  lines: string[];
  note?: string;
  trip?: Trip;
  art?: ReactNode;
  action?: BoardAction;
  reject?: BoardAction;
  aside?: { art: ReactNode; text: string; time: string };
}

export interface BoardRider {
  key: string;
  art: 'droneLoaded' | 'walker' | 'bike';
  name: string;
  stops: { code: string; time: string }[];
}

export function HubBoard(p: {
  hub?: string;
  tabs: { key: string; label: string; count: number; on: boolean; onPress: () => void }[];
  open: { label: string; toggle?: () => void };
  now?: string;
  ticks?: string[];
  error?: string | null;
  orders: BoardOrder[];
  empty?: ReactNode;
  riders?: BoardRider[];
  refreshControl?: React.ReactElement<RefreshControlProps>;
}) {
  const { width } = useWindowDimensions();
  const timeline = Math.max(0, width - 104 - 680);
  const scale = timeline / 410;
  const [first, ...rest] = p.orders;
  return (
    <View style={s.page}>
      <View style={s.header}>
        <View style={s.titleBox}>
          <Text accessibilityRole="header" style={s.title}>Orders</Text>
          {p.hub ? <Text numberOfLines={1} style={s.hub}>{p.hub}</Text> : null}
        </View>
        <View accessibilityRole="tablist" style={s.tabs}>
          {p.tabs.map((t) => (
            <Pressable key={t.key} accessibilityRole="tab" accessibilityState={{ selected: t.on }} onPress={t.onPress} style={s.tab}>
              <Text style={[s.tabText, t.on && s.bold]}>{t.label} <Text style={s.bold}>{t.count}</Text></Text>
              {t.on && <View style={s.tabBar} />}
            </Pressable>
          ))}
        </View>
        <Pressable
          accessibilityRole={p.open.toggle ? 'switch' : undefined}
          accessibilityState={p.open.toggle ? { checked: true } : undefined}
          disabled={!p.open.toggle}
          onPress={p.open.toggle}
          style={s.open}
        >
          <Text style={s.openText}>{p.open.label}</Text>
          <View style={s.switch}><View style={s.knob} /></View>
        </Pressable>
        <View style={s.avatar}><View style={s.avatarArt}><Scene xml={scenes.portrait} width={54} height={57} /></View></View>
      </View>
      {p.error ? <Text accessibilityRole="alert" style={s.error}>{p.error}</Text> : null}

      {!first ? (
        <View style={s.empty}>{p.empty}</View>
      ) : (
        <ScrollView refreshControl={p.refreshControl}>
          <View style={s.hero}>
            {p.ticks && <Grid scale={scale} top={24} />}
            {p.ticks && [p.now, ...p.ticks].map((t, i) => (
              <Text key={i} style={[s.tick, i === 0 && s.tickNow, { left: 392 + TICKS[i] * scale - 50 }]}>{t}</Text>
            ))}
            <Text numberOfLines={1} adjustsFontSizeToFit style={s.heroBig}>{first.big}</Text>
            <Text style={s.heroUnit}>{first.unit}</Text>
            <View style={s.heroCode}>
              <Text style={s.heroCodeText}>{first.code}</Text>
              <Text style={[s.tag, tone[first.tag.tone]]}>{first.tag.label}</Text>
            </View>
            <View style={s.heroInfo}>
              <Text style={s.heroLines}>{first.lines.join('\n')}</Text>
              {first.note ? <Text style={s.heroNote}>{first.note}</Text> : null}
            </View>
            {first.trip && <HeroTrip trip={first.trip} scale={scale} />}
            {first.art && <View style={s.heroArt}>{first.art}</View>}
            {first.action && (
              <Pressable accessibilityRole="button" disabled={first.action.disabled} onPress={first.action.onPress} style={[s.cta, first.action.disabled && s.dim]}>
                <Text style={s.ctaText}>{first.action.label}</Text>
              </Pressable>
            )}
            <View style={s.heroRule} />
          </View>
          {rest.map((o, i) => (
            <View key={o.key} style={[s.row, i % 2 === 0 && { backgroundColor: c.surface }]}>
              {p.ticks && <Grid scale={scale} top={0} />}
              <Text numberOfLines={1} adjustsFontSizeToFit style={s.big}>{o.big}</Text>
              <Text style={s.unit}>{o.unit}</Text>
              <View style={s.code}>
                <Text style={s.codeText}>{o.code}</Text>
                <Text style={[s.tag, tone[o.tag.tone]]}>{o.tag.label}</Text>
              </View>
              <Text numberOfLines={1} style={s.line1}>{o.lines[0]}</Text>
              <Text numberOfLines={1} style={s.line2}>{o.lines[1]}</Text>
              {o.trip && (
                <>
                  <View style={s.trip}><TripBar trip={o.trip} scale={scale} /></View>
                  <View style={[s.by, { left: 392 + o.trip.promised * PX_PER_MIN * scale - 50 }]}>
                    <Text style={[s.byText, i % 2 === 0 && { backgroundColor: c.surface }]}>by {o.trip.promisedAt}</Text>
                  </View>
                </>
              )}
              <View style={s.actions}>
                {o.aside ? (
                  <>
                    <View style={s.asideArt}>{o.aside.art}</View>
                    <Text style={s.aside}>{o.aside.text}{'\n'}<Text style={s.bold}>{o.aside.time}</Text></Text>
                  </>
                ) : (
                  <>
                    {o.action && (
                      <Pressable accessibilityRole="button" disabled={o.action.disabled} onPress={o.action.onPress} style={[s.accept, o.action.disabled && s.dim]}>
                        <Text style={s.acceptText}>{o.action.label}</Text>
                      </Pressable>
                    )}
                    {o.reject && (
                      <Pressable accessibilityRole="button" disabled={o.reject.disabled} onPress={o.reject.onPress} style={s.reject}>
                        <Text style={s.rejectText}>{o.reject.label}</Text>
                      </Pressable>
                    )}
                  </>
                )}
              </View>
              <View style={s.rowRule} />
            </View>
          ))}
        </ScrollView>
      )}

      {p.riders?.length ? <Riders riders={p.riders} /> : null}
    </View>
  );
}

function Grid({ scale, top }: { scale: number; top: number }) {
  return (
    <View pointerEvents="none" style={[s.grid, { top }]}>
      {TICKS.map((x, i) => <View key={i} style={[s.gridLine, { left: 391 + x * scale, backgroundColor: i ? rule : c.ink }]} />)}
    </View>
  );
}

const modeColor = (mode: Trip['mode']) => lane[mode];

/** Ink until it leaves, then the way it travels, ending in that mode's shape. */
function TripBar({ trip, scale }: { trip: Trip; scale: number }) {
  const leave = trip.leave * PX_PER_MIN * scale;
  const end = trip.promised * PX_PER_MIN * scale;
  return (
    <Svg width={410 * scale + 24} height={40}>
      {trip.mode === 'bike' && <Path d={`M${leave + 4} 20H${end}`} stroke="#8A5200" strokeWidth={8} strokeLinecap="round" />}
      <Path d={`M${leave + 4} 20H${end}`} stroke={modeColor(trip.mode)} strokeWidth={5} strokeLinecap="round" />
      <Path d={`M0 20H${leave}`} stroke={c.ink} strokeWidth={6} />
      <Path d={`M${leave} 10V30`} stroke={c.ink} strokeWidth={3} />
      {trip.mode === 'drone'
        ? <Rect x={end - 7} y={13} width={14} height={14} rx={2} transform={`rotate(45 ${end} 20)`} fill={modeColor(trip.mode)} stroke={c.surface} strokeWidth={2} />
        : <Circle cx={end} cy={20} r={7} fill={modeColor(trip.mode)} stroke="#8A5200" strokeWidth={2.5} />}
    </Svg>
  );
}

function HeroTrip({ trip, scale }: { trip: Trip; scale: number }) {
  const leave = trip.leave * PX_PER_MIN * scale;
  const end = trip.promised * PX_PER_MIN * scale;
  const color = modeColor(trip.mode);
  return (
    <>
      <View style={s.heroTrip}>
        <Svg width={410 * scale + 24} height={40}>
          <Path d={`M${leave + 4} 20H${end}`} stroke={c.surface} strokeWidth={12} strokeLinecap="round" />
          <Path d={`M${leave + 4} 20H${end}`} stroke={color} strokeWidth={8} strokeLinecap="round" />
          <Line x1={0} y1={20} x2={leave} y2={20} stroke={c.ink} strokeWidth={9} />
          <Line x1={leave} y1={5} x2={leave} y2={35} stroke={c.ink} strokeWidth={4} />
          {trip.mode === 'drone'
            ? <Rect x={end - 11} y={9} width={22} height={22} rx={3.3} transform={`rotate(45 ${end} 20)`} fill={color} stroke={c.surface} strokeWidth={3} />
            : <Circle cx={end} cy={20} r={11} fill={color} stroke="#8A5200" strokeWidth={3} />}
        </Svg>
      </View>
      {([['Leave', trip.leaveAt, leave], ['Promised', trip.promisedAt, end]] as const).map(([label, at, x]) => (
        <View key={label} style={[s.stamp, { left: 392 + x - 65 }]}>
          <Text style={s.stampText}>{label}</Text>
          <Text style={s.stampText}>{at}</Text>
        </View>
      ))}
    </>
  );
}

const RIDER_ART = { droneLoaded: [100, 70], walker: [54, 90], bike: [86, 68] } as const;

function Riders({ riders }: { riders: BoardRider[] }) {
  return (
    <ScrollView horizontal style={s.band} contentContainerStyle={s.bandRow}>
      <View style={s.bandTitleBox}>
        <Text style={s.bandTitle}>On the way</Text>
        <Text style={s.bandNote}>{'They need\nnothing from you'}</Text>
      </View>
      {riders.map((r) => (
        <View key={r.key} style={s.rider}>
          <View style={[s.riderArt, r.art === 'walker' && { width: 88, marginTop: -2 }, r.art === 'droneLoaded' && { marginTop: 8 }, r.art === 'bike' && { marginTop: 2 }]}>
            <Scene xml={scenes[r.art]} width={RIDER_ART[r.art][0]} height={RIDER_ART[r.art][1]} />
          </View>
          <View style={s.riderText}>
            <Text style={s.riderName}>{r.name}</Text>
            {r.stops.map((st) => (
              <Text key={st.code} style={s.riderStop}>{st.code} <Text style={s.semi}>{st.time}</Text></Text>
            ))}
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

export const DroneBack = () => <Scene xml={scenes.drone} width={100} height={70} />;
// The lid rises above the drawing's own box, so the viewBox is opened upwards.
const boxXml = scenes.box.replace('height="122" viewBox="0 0 180 122"', 'height="154" viewBox="0 -32 180 154"');
export const BoxArt = () => <Scene xml={boxXml} width={180} height={154} />;

const text = { includeFontPadding: false, color: c.ink, fontFamily: f.regular } as const;
const nums = { ...text, fontVariant: ['tabular-nums' as const] };
const head = { ...nums, fontFamily: f.heading };
const bold = { ...text, fontFamily: f.bold };
const semi = { ...text, fontFamily: f.semibold };
const tone = StyleSheet.create({ urgent: { color: urgent }, plain: { color: c.ink }, done: { color: c.success } });

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: c.background },
  bold: { fontFamily: f.bold },
  semi: { fontFamily: f.semibold },
  dim: { opacity: 0.5 },
  header: { flexDirection: 'row', alignItems: 'flex-start', height: 80, paddingLeft: 24, paddingRight: 24 },
  titleBox: { flex: 1, flexDirection: 'row', alignItems: 'flex-start', marginTop: 20 },
  title: { ...head, fontSize: 34, lineHeight: 44, letterSpacing: -0.68, minWidth: 128 },
  hub: { ...text, flexShrink: 1, color: c.muted, fontSize: 18, lineHeight: 28, marginTop: 11 },
  tabs: { flexDirection: 'row', marginTop: 16, gap: 2 },
  tab: { height: 56, paddingHorizontal: 17, minWidth: 72, alignItems: 'center', justifyContent: 'center' },
  tabText: { ...nums, fontSize: 17 },
  tabBar: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 4, backgroundColor: c.ink },
  open: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 10, height: 56, marginTop: 16, marginLeft: 20, minWidth: 146 },
  openText: { ...bold, fontSize: 17 },
  switch: { width: 52, height: 32, borderRadius: 16, backgroundColor: c.success },
  knob: { position: 'absolute', right: 4, top: 4, width: 24, height: 24, borderRadius: 12, backgroundColor: c.surface },
  avatar: { width: 60, height: 60, borderRadius: 30, marginTop: 12, marginLeft: 16, backgroundColor: band, overflow: 'hidden' },
  avatarArt: { marginLeft: 3, marginTop: 7 },
  error: { ...semi, color: c.error, fontSize: 17, paddingHorizontal: 24, paddingVertical: 8 },
  empty: { flex: 1, paddingHorizontal: 24 },

  grid: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  gridLine: { position: 'absolute', top: 0, bottom: 0, width: 2 },
  hero: { height: 224 },
  tick: { ...nums, position: 'absolute', top: 0, width: 100, textAlign: 'center', color: c.muted, fontSize: 16, lineHeight: 24 },
  tickNow: { color: c.ink, fontFamily: f.semibold },
  heroBig: { ...head, position: 'absolute', left: 8, top: 32, width: 110, textAlign: 'right', fontSize: 150, lineHeight: 164, letterSpacing: -7.5 },
  heroUnit: { ...semi, position: 'absolute', left: 24, top: 182, width: 140, fontSize: 17, lineHeight: 24 },
  heroCode: { position: 'absolute', left: 148, top: 50, width: 236, height: 32, flexDirection: 'row', alignItems: 'center', gap: 10 },
  heroCodeText: { ...bold, fontSize: 26 },
  tag: { ...bold, fontSize: 16 },
  heroInfo: { position: 'absolute', left: 148, top: 88, width: 236 },
  heroLines: { ...semi, fontSize: 18, lineHeight: 26, minHeight: 52 },
  heroNote: { ...text, color: c.muted, fontSize: 17, lineHeight: 24, marginTop: 4 },
  heroTrip: { position: 'absolute', left: 392, top: 86 },
  stamp: { position: 'absolute', top: 132, width: 130, alignItems: 'center' },
  stampText: { ...semi, fontSize: 17, lineHeight: 24, paddingHorizontal: 4, backgroundColor: c.background },
  heroArt: { position: 'absolute', right: 58, top: -10 },
  cta: { position: 'absolute', right: 24, top: 148, width: 260, height: 68, borderRadius: 18, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center' },
  ctaText: { ...bold, fontSize: 20, lineHeight: 25 },
  heroRule: { position: 'absolute', left: 24, right: 24, bottom: 0, height: 2, backgroundColor: c.ink },

  row: { height: 130 },
  rowRule: { position: 'absolute', left: 24, right: 24, bottom: 0, height: 1, backgroundColor: rule },
  big: { ...head, position: 'absolute', left: 24, top: 31, width: 64, textAlign: 'right', fontSize: 50, lineHeight: 60, letterSpacing: -1 },
  unit: { ...text, position: 'absolute', left: 96, top: 53, width: 48, color: c.muted, fontSize: 16, lineHeight: 24 },
  code: { position: 'absolute', left: 148, top: 22, width: 236, height: 32, flexDirection: 'row', alignItems: 'center', gap: 10 },
  codeText: { ...bold, fontSize: 21 },
  line1: { ...text, position: 'absolute', left: 148, top: 54, width: 240, fontSize: 17, lineHeight: 24 },
  line2: { ...text, position: 'absolute', left: 148, top: 78, width: 240, color: c.muted, fontSize: 17, lineHeight: 24 },
  trip: { position: 'absolute', left: 392, top: 42 },
  by: { position: 'absolute', top: 74, width: 100, alignItems: 'center' },
  byText: { ...nums, color: c.muted, fontSize: 16, lineHeight: 24, paddingHorizontal: 4, backgroundColor: c.background },
  actions: { position: 'absolute', right: 24, top: 35, height: 60, width: 260, flexDirection: 'row', alignItems: 'center', gap: 10 },
  accept: { width: 152, height: 60, borderRadius: 16, borderWidth: 2, borderColor: c.ink, backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center' },
  acceptText: { ...bold, fontSize: 18, lineHeight: 22 },
  reject: { width: 98, height: 60, alignItems: 'center', justifyContent: 'center' },
  rejectText: { ...bold, fontSize: 17, lineHeight: 21, textDecorationLine: 'underline' },
  asideArt: { marginLeft: -8 },
  aside: { ...nums, flex: 1, fontSize: 18, lineHeight: 26, marginLeft: 4 },

  band: { flexGrow: 0, height: 136, backgroundColor: band },
  bandRow: { paddingLeft: 24, paddingRight: 24, alignItems: 'flex-start' },
  bandTitleBox: { width: 172, paddingTop: 26 },
  bandTitle: { ...head, fontSize: 20, lineHeight: 28, letterSpacing: -0.4 },
  bandNote: { ...text, color: c.muted, fontSize: 16, lineHeight: 22 },
  rider: { flexDirection: 'row', alignItems: 'flex-start', minWidth: 218, paddingTop: 22 },
  riderArt: { width: 112, marginTop: 8 },
  riderText: { paddingRight: 24 },
  riderName: { ...bold, fontSize: 19, lineHeight: 26 },
  riderStop: { ...text, fontSize: 16, lineHeight: 22 },
});
