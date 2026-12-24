// RH-12 the hub app on a phone: sign in, orders and reject. Sizes and colours are the design's.
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View, type RefreshControlProps } from 'react-native';
import Svg, { Circle, Line, Path, Rect } from 'react-native-svg';
import { theme } from '@skydrop/ui-native';
import { Scene } from '@skydrop/ui-native/src/art';
import { scenes } from './scenes-rh12';
import type { BoardAction, BoardOrder, Trip } from './RH02';

const c = theme.colors;
const f = theme.fonts;
// Grounds, inks and lane colours of the design; no tokens for them.
const rule = '#D9D0BF';
const urgent = '#A3222D';
const danger = '#C62F3A';
const sky = '#DCE8FB';
const focus = '#1659D6';

export function PhoneLogin(p: {
  phase: 'phone' | 'code';
  value: string;
  onText: (v: string) => void;
  canSubmit: boolean;
  busy?: boolean;
  onSubmit: () => void;
  link: { label: string; onPress: () => void };
  note?: string;
  error?: string | null;
}) {
  const code = p.phase === 'code';
  return (
    <ScrollView style={{ flex: 1, backgroundColor: c.background }} keyboardShouldPersistTaps="handled">
      <View style={s.front}><Scene xml={scenes.front} width={390} height={430} label="The hub front, with a packer at the counter" /></View>
      <Text accessibilityRole="header" style={s.h1}>Start your shift</Text>
      <Text style={s.lead}>{code ? 'Type the code we sent to your staff phone.' : 'We send a code to your staff phone.'}</Text>
      <Text style={s.label}>{code ? '6-digit code' : 'Staff phone number'}</Text>
      <View style={[s.field, !!p.error && { borderColor: danger }]}>
        {!code && <Text style={s.prefix}>+91</Text>}
        <TextInput
          accessibilityLabel={code ? '6-digit code' : 'Staff phone number'}
          keyboardType="number-pad"
          value={code ? p.value : p.value.replace(/^(\d{5})(\d)/, '$1 $2')}
          onChangeText={(v) => p.onText(v.replace(/\D/g, ''))}
          maxLength={code ? 6 : 11}
          style={s.input}
        />
      </View>
      {!!(p.error || p.note) && <Text accessibilityRole={p.error ? 'alert' : undefined} style={[s.msg, !!p.error && { color: urgent }]}>{p.error || p.note}</Text>}
      <Pressable accessibilityRole="button" accessibilityState={{ disabled: !p.canSubmit }} disabled={!p.canSubmit} onPress={p.onSubmit} style={[s.send, !p.canSubmit && { opacity: 0.5 }]}>
        <Text style={s.sendText}>{p.busy ? 'Please wait\u2026' : code ? 'Start shift' : 'Send code'}</Text>
      </Pressable>
      <Pressable accessibilityRole="button" onPress={p.link.onPress} style={s.link}><Text style={s.linkText}>{p.link.label}</Text></Pressable>
    </ScrollView>
  );
}

/** How long there is to leave against what was promised. */
function Bar({ trip, big }: { trip: Trip; big?: boolean }) {
  const px = big ? 6.6 : 3.6;
  const max = big ? 340 : 180;
  const y = big ? 20 : 16;
  const at = Math.min(Math.max(trip.leave, 0) * px, max - 24);
  const end = Math.min(Math.max(trip.promised * px, at + 24), max);
  const bike = trip.mode === 'bike';
  const d = `M${at + 4} ${y}H${end}`;
  const r = big ? 11 : 8;
  return (
    <Svg width={big ? 358 : 196} height={big ? 40 : 32}>
      <Path d={d} stroke={bike ? '#8A5300' : c.surface} strokeWidth={big ? 12 : bike ? 7.6 : 9} strokeLinecap="round" />
      <Path d={d} stroke={bike ? '#FFC53D' : '#7C6CF2'} strokeWidth={big ? 8 : bike ? 4.6 : 5} strokeLinecap="round" />
      <Path d={`M0 ${y}H${at}`} stroke={c.ink} strokeWidth={big ? 9 : 6} />
      <Line x1={at} y1={y - (big ? 15 : 10)} x2={at} y2={y + (big ? 15 : 10)} stroke={c.ink} strokeWidth={big ? 4 : 3} />
      {bike ? (
        <Circle cx={end} cy={y} r={7} fill="#FFC53D" stroke="#8A5300" strokeWidth={2.5} />
      ) : (
        <Rect x={end - r} y={y - r} width={2 * r} height={2 * r} rx={big ? 3.3 : 2.4} rotation={45} origin={`${end}, ${y}`} fill="#7C6CF2" stroke={c.surface} strokeWidth={3} />
      )}
    </Svg>
  );
}

export function PhoneBoard(p: {
  tabs: { key: string; label: string; count: number; on: boolean; onPress: () => void }[];
  open: { label: string; toggle?: () => void };
  error?: string | null;
  orders: BoardOrder[];
  empty?: ReactNode;
  refreshControl?: React.ReactElement<RefreshControlProps>;
}) {
  const [first, ...rest] = p.orders;
  const at = first?.trip ? Math.min(first.trip.leave * 6.6, 316) : 0;
  return (
    <View style={s.board}>
      <View style={s.header}>
        <Text accessibilityRole="header" style={s.title}>Orders</Text>
        <Pressable accessibilityRole="switch" accessibilityState={{ checked: true, disabled: !p.open.toggle }} disabled={!p.open.toggle} onPress={p.open.toggle} style={s.open}>
          <Text style={s.openText}>{p.open.label}</Text>
          <View style={s.track}><View style={s.knob} /></View>
        </Pressable>
      </View>
      <View style={s.tabs}>
        {p.tabs.map((t) => (
          <Pressable key={t.key} accessibilityRole="tab" accessibilityState={{ selected: t.on }} onPress={t.onPress} style={[s.tab, t.on && s.tabOn]}>
            <Text numberOfLines={1} style={[s.tabText, t.on && { fontFamily: f.bold }]}>{t.label} <Text style={{ fontFamily: f.bold }}>{t.count}</Text></Text>
          </Pressable>
        ))}
      </View>
      {!!p.error && <Text accessibilityRole="alert" style={s.error}>{p.error}</Text>}
      <ScrollView refreshControl={p.refreshControl}>
        {!first && p.empty}
        {first && (
          <View style={s.hero}>
            <View style={s.heroTop}>
              <Text style={s.huge}>{first.big}</Text>
              <View style={{ marginTop: 33.5, flex: 1 }}>
                <Text style={s.unit}>{first.unit}</Text>
                <Text style={s.toLeave}>{first.trip ? 'to leave' : 'waiting'}</Text>
              </View>
              <View style={{ marginTop: 8 }}>{first.art}</View>
            </View>
            <Text style={s.code}>{first.code} {first.tag.tone === 'urgent' && <Text style={s.priority}>{first.tag.label}</Text>}</Text>
            <Text numberOfLines={2} style={s.line}>{first.lines.join('. ')}</Text>
            {first.trip && (
              <View>
                <Bar trip={first.trip} big />
                <View style={s.times}>
                  <Text style={[s.time, { position: 'absolute', left: Math.max(at - 24, 0) }]}>{first.trip.leaveAt}</Text>
                  <Text style={[s.time, { position: 'absolute', left: Math.max(at + 52, 105), width: 140, textAlign: 'center' }]}>{first.trip.promisedAt}</Text>
                </View>
              </View>
            )}
            {first.action && <Action a={first.action} style={s.primary} text={s.primaryText} />}
            {first.reject && <Action a={first.reject} style={s.rejectLink} text={s.rejectLinkText} />}
          </View>
        )}
        {rest.map((o, i) => (
          <View key={o.key} style={[s.row, i % 2 === 0 && { backgroundColor: c.surface }]}>
            <View style={s.sep} />
            <Text style={s.big}>{o.big}</Text>
            <View style={{ flex: 1, marginTop: 19 }}>
              <Text numberOfLines={1} style={s.rowTitle}><Text style={{ fontFamily: f.bold }}>{o.code}</Text> <Text style={{ color: c.muted }}>{o.lines[0]}</Text></Text>
              {o.trip ? <Bar trip={o.trip} /> : <Text numberOfLines={1} style={s.rowSub}>{o.lines[1]}</Text>}
              {o.reject && <Action a={o.reject} style={s.rejectSmall} text={s.rejectLinkText} />}
            </View>
            {o.action && <Action a={o.action} style={s.rowButton} text={s.rowButtonText} />}
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const Action = ({ a, style, text: t }: { a: BoardAction; style: object; text: object }) => (
  <Pressable accessibilityRole="button" accessibilityState={{ disabled: a.disabled }} disabled={a.disabled} onPress={a.onPress} style={[style, a.disabled && { opacity: 0.5 }]}>
    <Text numberOfLines={1} style={t}>{a.label}</Text>
  </Pressable>
);

export function PhoneReject(p: {
  title: string;
  reasons: { key: string; label: string; sub?: string }[];
  selected: string | null;
  onSelect: (key: never) => void;
  keep: () => void;
  confirm: { label: string; onPress: () => void; disabled?: boolean };
  shelf?: ReactNode;
  money?: ReactNode;
}) {
  return (
    <View style={s.dim}>
      <View accessibilityViewIsModal style={s.sheet}>
        <Text accessibilityRole="header" style={s.sheetTitle}>{p.title}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={p.keep} style={s.close}>
          <Svg width={32} height={32} viewBox="0 0 24 24" stroke={c.ink} strokeWidth={2.4} strokeLinecap="round"><Path d="M6 6l12 12M18 6L6 18" /></Svg>
        </Pressable>
        <ScrollView style={{ flex: 1 }}>
          {p.shelf}
          <View accessibilityRole="radiogroup">
            {p.reasons.map((r, i) => {
              const on = r.key === p.selected;
              return (
                <Pressable key={r.key} accessibilityRole="radio" accessibilityState={{ checked: on }} onPress={() => p.onSelect(r.key as never)} style={[s.reason, on && s.reasonOn]}>
                  {!on && i > 0 && p.reasons[i - 1]!.key !== p.selected && <View style={s.reasonSep} />}
                  <View style={[s.radio, on && { borderColor: c.surface }]}>{on && <View style={s.radioDot} />}</View>
                  <View style={{ flex: 1 }}>
                    <Text style={[s.reasonText, on && { color: c.surface }]}>{r.label}</Text>
                    {on && !!r.sub && <Text style={s.reasonSub}>{r.sub}</Text>}
                  </View>
                </Pressable>
              );
            })}
          </View>
        </ScrollView>
        <View style={s.sheetFoot}>
          {p.money}
          <Pressable accessibilityRole="button" accessibilityState={{ disabled: p.confirm.disabled }} disabled={p.confirm.disabled} onPress={p.confirm.onPress} style={[s.danger, p.confirm.disabled && { opacity: 0.5 }]}>
            <Text style={s.dangerText}>{p.confirm.label}</Text>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={p.keep} style={s.keep}><Text style={s.keepText}>Keep order</Text></Pressable>
        </View>
      </View>
    </View>
  );
}

export const ShelfArt = () => <Scene xml={scenes.shelf} width={358} height={72} />;
export const BoxSmall = () => <Scene xml={scenes.box} width={150} height={124} />;

const text = { includeFontPadding: false, color: c.ink, fontFamily: f.regular } as const;
const nums = { ...text, fontVariant: ['tabular-nums' as const] };
const head = { ...text, fontFamily: f.heading };
const bold = { ...text, fontFamily: f.bold };

const s = StyleSheet.create({
  front: { height: 427, overflow: 'hidden', backgroundColor: sky, alignItems: 'center' },
  h1: { ...head, marginTop: 23, marginLeft: 16, fontSize: 38, lineHeight: 46, letterSpacing: -0.76 },
  lead: { ...text, marginTop: 4, marginLeft: 16, fontSize: 17, lineHeight: 26 },
  label: { ...text, fontFamily: f.semibold, marginTop: 20, marginLeft: 16, fontSize: 17, lineHeight: 24 },
  field: { flexDirection: 'row', alignItems: 'center', gap: 12, height: 76, marginTop: 6, marginHorizontal: 16, paddingHorizontal: 20, borderWidth: 3, borderColor: focus, borderRadius: 18, backgroundColor: c.surface },
  prefix: { ...nums, color: c.muted, fontSize: 27 },
  input: { ...nums, fontFamily: f.bold, flex: 1, padding: 0, fontSize: 27 },
  msg: { ...text, marginHorizontal: 16, marginTop: 6, fontSize: 15 },
  send: { height: 76, marginTop: 20, marginHorizontal: 16, borderRadius: 20, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center' },
  sendText: { ...bold, fontSize: 21, lineHeight: 26 },
  link: { height: 56, marginTop: 16, marginBottom: 8, alignItems: 'center', justifyContent: 'center' },
  linkText: { ...bold, fontSize: 17, lineHeight: 21, textDecorationLine: 'underline' },

  board: { flex: 1, backgroundColor: c.background },
  header: { height: 60, flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 16 },
  title: { ...head, marginTop: 12, fontSize: 30, lineHeight: 40, letterSpacing: -0.6 },
  open: { flexDirection: 'row', alignItems: 'center', gap: 10, height: 56, marginTop: 4 },
  openText: { ...bold, fontSize: 16 },
  track: { width: 48, height: 30, borderRadius: 15, backgroundColor: '#0B7A5A' },
  knob: { position: 'absolute', right: 4, top: 4, width: 22, height: 22, borderRadius: 11, backgroundColor: c.surface },
  tabs: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 8, height: 56 },
  tab: { flexGrow: 1, height: 56, paddingTop: 4, alignItems: 'center', justifyContent: 'center', borderBottomWidth: 4, borderColor: 'transparent' },
  tabOn: { borderColor: c.ink },
  tabText: { ...nums, fontSize: 16 },
  error: { ...text, color: urgent, marginHorizontal: 16, marginVertical: 4, fontSize: 15 },
  hero: { paddingHorizontal: 16, paddingBottom: 9.5 },
  heroTop: { flexDirection: 'row', height: 139.5, marginLeft: -8 },
  huge: { ...nums, fontFamily: f.heading, minWidth: 93, marginLeft: 3, marginTop: 1, fontSize: 138, lineHeight: 140, letterSpacing: -6.9 },
  unit: { ...bold, fontSize: 22, lineHeight: 28 },
  toLeave: { ...text, fontSize: 17, lineHeight: 24 },
  code: { ...bold, fontSize: 20, lineHeight: 28 },
  priority: { fontSize: 16, color: urgent },
  line: { ...text, fontSize: 17, lineHeight: 24 },
  times: { height: 22, marginTop: -5.5 },
  time: { ...nums, fontFamily: f.semibold, fontSize: 16, lineHeight: 22 },
  primary: { height: 68, marginTop: 10, borderRadius: 18, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center' },
  primaryText: { ...bold, fontSize: 20, lineHeight: 25 },
  rejectLink: { minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  rejectSmall: { minHeight: 48, justifyContent: 'center', alignSelf: 'flex-start' },
  rejectLinkText: { ...bold, fontSize: 15, textDecorationLine: 'underline' },
  row: { minHeight: 104, flexDirection: 'row', alignItems: 'flex-start', paddingHorizontal: 16, paddingBottom: 4 },
  sep: { position: 'absolute', left: 16, right: 16, top: 0, height: 1, backgroundColor: rule },
  big: { ...nums, fontFamily: f.heading, marginTop: 27, width: 60, fontSize: 38, lineHeight: 48, letterSpacing: -0.76 },
  rowTitle: { ...text, fontSize: 16, lineHeight: 24, marginBottom: 7 },
  rowSub: { ...text, color: c.muted, fontSize: 15 },
  rowButton: { width: 98, height: 56, marginTop: 24, borderRadius: 16, borderWidth: 2, borderColor: c.ink, backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center' },
  rowButtonText: { ...bold, fontSize: 17, lineHeight: 21 },

  dim: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(14,27,44,.62)' },
  sheet: { position: 'absolute', left: 0, right: 0, top: 64, bottom: 0, backgroundColor: c.background, borderTopLeftRadius: 28, borderTopRightRadius: 28, overflow: 'hidden' },
  sheetTitle: { ...head, marginTop: 24, marginLeft: 16, width: 300, height: 96, fontSize: 29, lineHeight: 36, letterSpacing: -0.58 },
  close: { position: 'absolute', right: 6, top: 12, width: 56, height: 56, alignItems: 'center', justifyContent: 'center' },
  reason: { minHeight: 62, flexDirection: 'row', alignItems: 'center', gap: 16, paddingHorizontal: 16 },
  reasonOn: { height: 84, backgroundColor: c.ink },
  reasonSep: { position: 'absolute', left: 62, right: 16, top: 0, height: 1, backgroundColor: '#E6DFD3' },
  radio: { width: 30, height: 30, borderRadius: 15, borderWidth: 3, borderColor: c.ink, alignItems: 'center', justifyContent: 'center' },
  radioDot: { width: 12, height: 12, borderRadius: 6, backgroundColor: c.surface },
  reasonText: { ...bold, fontSize: 20, lineHeight: 28 },
  reasonSub: { ...nums, color: '#E8EEF7', fontSize: 17, lineHeight: 24 },
  sheetFoot: { paddingHorizontal: 16, paddingBottom: 14 },
  danger: { height: 68, marginTop: 10, borderRadius: 18, backgroundColor: danger, alignItems: 'center', justifyContent: 'center' },
  dangerText: { ...bold, color: c.surface, fontSize: 19, lineHeight: 24 },
  keep: { height: 62, marginTop: 10, borderRadius: 18, borderWidth: 2, borderColor: c.ink, backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center' },
  keepText: { ...bold, fontSize: 19, lineHeight: 24 },
});
