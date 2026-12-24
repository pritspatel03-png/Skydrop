// S7x-07 (tablet) and S7x-08 (phone): what will expire and what to do. Sizes and colours are the design's.
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, { FadeOut, FlipInEasyY, LinearTransition, SlideOutRight, useReducedMotion } from 'react-native-reanimated';
import Svg, { Circle, Path } from 'react-native-svg';
import { theme } from '@skydrop/ui-native';
import { Scene } from '@skydrop/ui-native/src/art';
import { StockArt } from './ProductArt';
import { scenes as big } from './scenes-s7x07';
import { scenes as small } from './scenes-s7x08';

const c = theme.colors;
const f = theme.fonts;
// Inks and grounds of the design; no tokens for them.
const urgent = '#C62F3A';
const amber = '#8A5300';
const slate = '#4A5568';
const rule = '#E6DFD3';
const cream = '#F6F2EA';

export interface ExpiryRow {
  id: string;
  name: string;
  detail: string;
  days: number;
  date: string;
  action: { label: string; short: string; disabled?: boolean; onPress: () => void };
  /** Shown in place of the button once the batch is marked. */
  done?: string;
}

// Both bottles share one drawing in the design.
const drawn = (name: string) => (/antacid|gel/i.test(name) ? 'syrup' : name);
const Art = ({ name, size, set }: { name: string; size: number; set: Record<string, string> }) => <StockArt name={drawn(name)} size={size} scenes={set} />;

const Plus = ({ size = 24 }: { size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={c.ink} strokeWidth={2} strokeLinecap="round"><Path d="M12 5v14M5 12h14" /></Svg>
);

const useMove = () => {
  const reduced = useReducedMotion();
  return { exiting: reduced ? FadeOut.duration(150) : SlideOutRight.duration(250), layout: reduced ? undefined : LinearTransition.duration(250), flip: reduced ? undefined : FlipInEasyY.duration(300) };
};

/** One day on the tablet's time line, in the design's pixels. */
const DAY = 5.2;
const LINES = [[0, 'Today', c.ink], [15, '15 days', urgent], [30, '30 days', amber], [60, '60 days', slate]] as const;

export function ExpiryBoard(p: {
  sub: string;
  onAdd: () => void;
  alert?: string;
  groups: { title: string; rule: string; rows: ExpiryRow[] }[];
  empty?: ReactNode;
  foot: string;
}) {
  const m = useMove();
  const first = p.groups.find((g) => g.rows.length)?.rows[0]?.id;
  return (
    <View style={s.page}>
      <View style={s.head}>
        <Text accessibilityRole="header" style={s.h1}>Expiry</Text>
        <Text style={s.sub}>{p.sub}</Text>
        <Pressable accessibilityRole="button" onPress={p.onAdd} style={s.add}><Plus /><Text style={s.addText}>Add batch</Text></Pressable>
      </View>
      {!!p.alert && <Text accessibilityRole="alert" style={s.alert}>{p.alert}</Text>}
      {p.empty ?? (
        <ScrollView style={s.grow}>
          <View style={s.axis}>
            {LINES.map(([d, label, color]) => <Text key={d} style={[s.axisText, { left: 321 + d * DAY, color }]}>{label}</Text>)}
          </View>
          <View style={s.body}>
            <View style={[s.band, { left: 366, backgroundColor: '#F9E6E2' }]} />
            <View style={[s.band, { left: 444, backgroundColor: '#F6EAD3' }]} />
            {LINES.map(([d, , color]) => <View key={d} style={[s.mark, { left: 365.25 + d * DAY, backgroundColor: d === 60 ? '#A9A18F' : color }]} />)}
            {p.groups.map((g) => !!g.rows.length && (
              <Animated.View key={g.title} layout={m.layout} style={s.group}>
                <View style={s.groupHead}>
                  <Text accessibilityRole="header" style={s.groupTitle}>{g.title}</Text>
                  <Text style={s.groupRule}>{g.rule}</Text>
                </View>
                {g.rows.map((r, i) => {
                  const red = r.days < 15;
                  const ink = red ? urgent : c.ink;
                  const x = Math.min(Math.max(r.days, 0), 64) * DAY;
                  return (
                    <Animated.View key={r.id} exiting={m.exiting} layout={m.layout} style={s.row}>
                      {i > 0 && <View style={s.sep} />}
                      <View style={s.art}><Art name={r.name} size={60} set={big} /></View>
                      <View style={s.what}>
                        <Text numberOfLines={1} style={s.name}>{r.name}</Text>
                        <Text numberOfLines={1} style={s.detail}>{r.detail}</Text>
                      </View>
                      <Svg width={360} height={30} style={s.line}>
                        <Path d={`M0 15H${Math.max(0, x - 3)}`} stroke={ink} strokeWidth={6} />
                        <Circle cx={x} cy={15} r={7} fill={ink} />
                      </Svg>
                      {r.days >= 0 && <Text style={[s.days, { color: ink }]}>{r.days}</Text>}
                      <View style={s.when}>
                        <Text style={[s.unit, { color: ink }]}>{r.days < 0 ? 'Expired' : r.days === 1 ? 'day' : 'days'}</Text>
                        <Text style={s.date}>{r.date}</Text>
                      </View>
                      {r.done ? (
                        <Animated.View entering={m.flip} style={s.button}><Text style={s.done}>{r.done}</Text></Animated.View>
                      ) : (
                        <Pressable accessibilityRole="button" accessibilityLabel={`${r.action.label}, ${r.name}`} accessibilityState={{ disabled: r.action.disabled }} disabled={r.action.disabled} onPress={r.action.onPress} style={[s.button, s.outlined, r.id === first && s.first]}>
                          <Text numberOfLines={2} style={s.buttonText}>{r.action.label}</Text>
                        </Pressable>
                      )}
                    </Animated.View>
                  );
                })}
              </Animated.View>
            ))}
          </View>
          <Text style={s.foot}>{p.foot}</Text>
        </ScrollView>
      )}
    </View>
  );
}

export function ExpiryPhone(p: { saved: string; note?: string; alert?: string; rows: ExpiryRow[]; empty?: ReactNode; onAdd: () => void }) {
  const m = useMove();
  const [first, ...rest] = p.rows;
  const ink = first && first.days < 15 ? urgent : c.ink;
  return (
    <View style={s.page}>
      <View style={s.pHead}>
        <Text accessibilityRole="header" style={s.pTitle}>Expiry</Text>
        <Text style={s.pSaved}>{p.saved}</Text>
      </View>
      {!!p.alert && <Text accessibilityRole="alert" style={s.alert}>{p.alert}</Text>}
      {p.empty ?? (
        <ScrollView style={s.grow}>
          {first && (
            <View style={s.hero}>
              <View style={s.heroTop}>
                {first.days >= 0 && <Text style={[s.huge, { color: ink }]}>{first.days}</Text>}
                <Text style={[s.left, { color: ink }]}>{first.days < 0 ? 'Expired' : first.days === 1 ? 'day left' : 'days left'}</Text>
              </View>
              <View style={s.heroArt}><Art name={first.name} size={150} set={{ ...small, syrup: small.big }} /></View>
              <Text numberOfLines={1} style={s.heroName}>{first.name}</Text>
              <Text style={s.heroDetail}>Batch {first.detail}{'\n'}{first.days < 0 ? 'Expired' : 'Expires'} {first.date}</Text>
              {first.done ? <Text style={[s.done, s.heroDone]}>{first.done}</Text> : (
                <Pressable accessibilityRole="button" accessibilityState={{ disabled: first.action.disabled }} disabled={first.action.disabled} onPress={first.action.onPress} style={s.cta}>
                  <Text style={s.ctaText}>{first.action.label}</Text>
                </Pressable>
              )}
            </View>
          )}
          {rest.map((r) => {
            const color = r.days < 15 ? urgent : c.ink;
            const x = Math.min(Math.max(r.days, 0), 42) * 4.1;
            return (
              <Animated.View key={r.id} exiting={m.exiting} layout={m.layout} style={s.pRow}>
                <View style={s.pSep} />
                <View style={s.pArt}><Art name={r.name} size={42} set={small} /></View>
                <View style={s.pWhat}>
                  <Text numberOfLines={1} style={s.pName}>{r.name}</Text>
                  <Svg width={190} height={26} style={s.pLine}>
                    <Path d={`M2 13H${Math.max(2, x)}`} stroke={color} strokeWidth={4} strokeLinecap="round" />
                    <Path d="M2 6v14" stroke={slate} strokeWidth={2} />
                  </Svg>
                  <Text accessibilityLabel={r.days < 0 ? 'Expired' : `${r.days} days left`} style={[s.pDays, { left: x + 12, color }]}>{r.days < 0 ? 'Expired' : r.days}</Text>
                </View>
                {r.done ? <Text style={[s.done, { alignSelf: 'center' }]}>{r.done}</Text> : (
                  <Pressable accessibilityRole="button" accessibilityLabel={`${r.action.label}, ${r.name}`} accessibilityState={{ disabled: r.action.disabled }} disabled={r.action.disabled} onPress={r.action.onPress} style={s.pAction}>
                    <View style={s.under}><Text style={s.pActionText}>{r.action.short}</Text></View>
                  </Pressable>
                )}
              </Animated.View>
            );
          })}
          {!!p.note && <Text style={s.note}>{p.note}</Text>}
        </ScrollView>
      )}
      <Pressable accessibilityRole="button" onPress={p.onAdd} style={s.pAdd}><Plus /><Text style={s.pAddText}>Add batch</Text></Pressable>
    </View>
  );
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function BatchSheet(p: {
  wide?: boolean;
  onClose: () => void;
  /** The chosen medicine, else the search. */
  product?: string;
  change: { label: string; onPress: () => void };
  search?: ReactNode;
  year: number;
  /** 0 to 11, or null while none is chosen. */
  month: number | null;
  /** The first month that is not in the past. */
  from: { year: number; month: number };
  onYear: (year: number) => void;
  onMonth: (month: number) => void;
  unit: string;
  qty: number;
  onQty: (qty: number) => void;
  batch: string;
  onBatch: (v: string) => void;
  error?: string;
  save: { label: string; disabled: boolean; onPress: () => void };
}) {
  const past = (y: number, m: number) => y * 12 + m < p.from.year * 12 + p.from.month;
  const printed = p.month === null ? 'EXP MM/YYYY' : `EXP ${String(p.month + 1).padStart(2, '0')}/${p.year}`;
  return (
    <View style={s.dim}>
      <View accessibilityViewIsModal style={[s.sheet, p.wide ? s.sheetWide : s.sheetPhone]}>
        <Text accessibilityRole="header" style={s.sheetTitle}>Add batch</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={p.onClose} style={s.close}>
          <Svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke={c.ink} strokeWidth={2} strokeLinecap="round"><Path d="M6 6l12 12M18 6L6 18" /></Svg>
        </Pressable>
        <ScrollView style={s.grow} keyboardShouldPersistTaps="handled">
          {p.product ? (
            <View style={s.product}>
              <View style={s.productArt}><Art name={p.product} size={68} set={{ ...small, strips: small.batch }} /></View>
              <View style={{ flex: 1 }}>
                <Text numberOfLines={1} style={s.productName}>{p.product}</Text>
                <Pressable accessibilityRole="button" onPress={p.change.onPress} style={s.change}>
                  <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#1659D6" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><Path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M8 8v8M12 8v8M16 8v8" /></Svg>
                  <Text style={s.changeText}>{p.change.label}</Text>
                </Pressable>
              </View>
            </View>
          ) : <View style={s.search}>{p.search}</View>}
          <View style={s.hr} />
          <View style={s.when2}>
            <Text accessibilityRole="header" style={s.ask}>When does it expire?</Text>
            <Text style={s.hint}>Look on the flat end of the strip.</Text>
            <View style={s.strip}><Scene xml={small.stripEnd.replace('EXP 11/2027', printed)} width={124} height={54} /></View>
          </View>
          <View style={s.years}>
            <Year label={`${p.year - 1}`} d="M15 18l-6-6 6-6" disabled={past(p.year - 1, 11)} onPress={() => p.onYear(p.year - 1)} />
            <Text style={s.year}>{p.year}</Text>
            <Year label={`${p.year + 1}`} d="M9 6l6 6-6 6" onPress={() => p.onYear(p.year + 1)} />
          </View>
          <View style={s.months}>
            {[0, 4, 8].map((start) => (
              <View key={start} style={s.quarter}>
                {MONTHS.slice(start, start + 4).map((name, i) => {
                  const at = start + i;
                  const off = past(p.year, at);
                  const on = at === p.month && !off;
                  return (
                    <Pressable key={name} accessibilityRole="button" accessibilityLabel={`${name} ${p.year}${off ? ', in the past' : ''}`} accessibilityState={{ selected: on, disabled: off }} disabled={off} onPress={() => p.onMonth(at)}
                      style={[s.month, on && { backgroundColor: c.ink }, off && { backgroundColor: 'transparent' }]}>
                      <Text style={[s.monthText, on && { color: c.surface, fontFamily: f.bold }, off && { color: '#667080', textDecorationLine: 'line-through' }]}>{name}</Text>
                    </Pressable>
                  );
                })}
              </View>
            ))}
          </View>
          <View style={[s.hr, { marginTop: 18 }]} />
          <View style={s.field}>
            <Text style={s.fieldLabel}>{p.unit}</Text>
            <Pressable accessibilityRole="button" accessibilityLabel="Fewer" onPress={() => p.onQty(Math.max(0, p.qty - 1))} style={s.step}><Svg width={24} height={24} viewBox="0 0 24 24" stroke={c.ink} strokeWidth={2} strokeLinecap="round"><Path d="M5 12h14" /></Svg></Pressable>
            <TextInput accessibilityLabel={p.unit} keyboardType="number-pad" value={String(p.qty)} onChangeText={(v) => p.onQty(Number(v.replace(/\D/g, '')))} maxLength={4} style={s.qty} />
            <Pressable accessibilityRole="button" accessibilityLabel="More" onPress={() => p.onQty(p.qty + 1)} style={s.step}><Plus /></Pressable>
          </View>
          <View style={s.hr} />
          <View style={[s.field, { paddingTop: 9 }]}>
            <Text style={s.fieldLabel}>Batch number</Text>
            <TextInput accessibilityLabel="Batch number" autoCapitalize="characters" autoCorrect={false} value={p.batch} onChangeText={p.onBatch} placeholder="On the strip" placeholderTextColor="#667080" style={s.batch} />
          </View>
        </ScrollView>
        {!!p.error && <Text accessibilityRole="alert" style={s.alert}>{p.error}</Text>}
        <Pressable accessibilityRole="button" accessibilityState={{ disabled: p.save.disabled }} disabled={p.save.disabled} onPress={p.save.onPress} style={[s.save, p.save.disabled && { opacity: 0.5 }]}>
          <Text style={s.saveText}>{p.save.label}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const Year = ({ label, d, disabled, onPress }: { label: string; d: string; disabled?: boolean; onPress: () => void }) => (
  <Pressable accessibilityRole="button" accessibilityLabel={disabled ? `${label}, all in the past` : label} accessibilityState={{ disabled }} disabled={disabled} onPress={onPress} style={s.arrow}>
    <Svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke={disabled ? '#A9B1BC' : c.ink} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><Path d={d} /></Svg>
  </Pressable>
);

const text = { includeFontPadding: false, color: c.ink, fontFamily: f.regular } as const;
const nums = { ...text, fontVariant: ['tabular-nums' as const] };
const head = { ...text, fontFamily: f.heading };
const headNums = { ...nums, fontFamily: f.heading };
const bold = { ...text, fontFamily: f.bold };
const semi = { ...text, fontFamily: f.semibold };

const s = StyleSheet.create({
  grow: { flex: 1 },
  page: { flex: 1, backgroundColor: c.background },
  alert: { ...semi, color: '#A3222D', marginHorizontal: 24, marginBottom: 6, fontSize: 16, lineHeight: 22 },
  head: { height: 76, paddingHorizontal: 24, flexDirection: 'row' },
  h1: { ...head, width: 124, marginTop: 22, fontSize: 34, lineHeight: 44, letterSpacing: -0.68 },
  sub: { ...text, color: slate, flex: 1, marginTop: 33, fontSize: 18, lineHeight: 28 },
  add: { width: 206, height: 56, marginTop: 16, borderRadius: 16, borderWidth: 2, borderColor: c.ink, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center' },
  addText: { ...bold, fontSize: 17, lineHeight: 21 },
  axis: { height: 28 },
  axisText: { ...nums, fontFamily: f.semibold, position: 'absolute', width: 90, textAlign: 'center', fontSize: 16, lineHeight: 24 },
  body: { paddingTop: 32 },
  band: { position: 'absolute', top: 8, bottom: 0, width: 78 },
  mark: { position: 'absolute', top: 0, bottom: 0, width: 1.5 },
  group: { marginHorizontal: 24, marginBottom: 8 },
  groupHead: { height: 44, borderTopWidth: 2, borderColor: c.ink, paddingTop: 8, flexDirection: 'row', gap: 16 },
  groupTitle: { ...head, fontSize: 20, lineHeight: 28, letterSpacing: -0.4 },
  groupRule: { ...text, color: slate, marginTop: 1, fontSize: 16, lineHeight: 28 },
  row: { height: 80 },
  sep: { position: 'absolute', left: 0, right: 0, top: 0, height: 1, backgroundColor: rule },
  art: { position: 'absolute', left: 0, top: 10, width: 60, alignItems: 'center' },
  what: { position: 'absolute', left: 76, top: 10, width: 264 },
  name: { ...bold, fontSize: 19, lineHeight: 26 },
  detail: { ...nums, color: slate, marginTop: 2, fontSize: 16, lineHeight: 24 },
  line: { position: 'absolute', left: 342, top: 25 },
  days: { ...headNums, position: 'absolute', right: 294, top: 8, width: 90, textAlign: 'right', fontSize: 44, lineHeight: 64, letterSpacing: -0.88 },
  when: { position: 'absolute', right: 216, top: 16, width: 70 },
  unit: { ...semi, fontSize: 16, lineHeight: 22 },
  date: { ...nums, color: slate, fontSize: 16, lineHeight: 22 },
  button: { position: 'absolute', right: 0, top: 10, width: 206, height: 60, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  outlined: { borderWidth: 2, borderColor: c.ink, backgroundColor: c.surface },
  first: { borderWidth: 0, backgroundColor: c.accent },
  buttonText: { ...bold, textAlign: 'center', fontSize: 16, lineHeight: 20 },
  done: { ...bold, color: '#0B7A5A', textAlign: 'center', fontSize: 16, lineHeight: 20 },
  foot: { ...text, color: slate, marginHorizontal: 24, marginTop: 14, marginBottom: 24, fontSize: 16, lineHeight: 24 },

  pHead: { height: 50, paddingHorizontal: 16, flexDirection: 'row', justifyContent: 'space-between' },
  pTitle: { ...head, marginTop: 16, fontSize: 22, lineHeight: 32, letterSpacing: -0.44 },
  pSaved: { ...text, color: slate, marginTop: 20, fontSize: 15, lineHeight: 23 },
  hero: { height: 304, paddingHorizontal: 16 },
  heroTop: { height: 142, marginLeft: -4, flexDirection: 'row' },
  huge: { ...head, fontSize: 132, lineHeight: 132, letterSpacing: -6.6 },
  left: { ...semi, marginTop: 80, marginLeft: 6, fontSize: 22, lineHeight: 28 },
  heroArt: { position: 'absolute', left: 222, top: 2, width: 150, alignItems: 'center' },
  heroName: { ...bold, fontSize: 22, lineHeight: 28 },
  heroDetail: { ...text, color: slate, marginTop: 2, fontSize: 15, lineHeight: 22 },
  heroDone: { marginTop: 28 },
  cta: { height: 56, marginTop: 14, borderRadius: 16, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center' },
  ctaText: { ...bold, fontSize: 17, lineHeight: 21 },
  pRow: { height: 66, marginHorizontal: 16, flexDirection: 'row' },
  pSep: { position: 'absolute', left: 0, right: 0, top: 0, height: 1, backgroundColor: rule },
  pArt: { width: 42, marginTop: 12, alignItems: 'center' },
  pWhat: { flex: 1, marginLeft: 14, paddingTop: 8 },
  pName: { ...semi, fontSize: 16, lineHeight: 22 },
  pLine: { position: 'absolute', left: 0, top: 32 },
  pDays: { ...headNums, position: 'absolute', top: 31, fontSize: 22, lineHeight: 28, letterSpacing: -0.44 },
  pAction: { minWidth: 72, height: 48, marginTop: 8, alignItems: 'flex-end', justifyContent: 'center' },
  under: { borderBottomWidth: 1.5, borderColor: c.ink },
  pActionText: { ...bold, fontSize: 16, lineHeight: 20 },
  note: { ...text, color: slate, margin: 16, fontSize: 15, lineHeight: 20 },
  pAdd: { height: 56, marginHorizontal: 16, marginTop: 10, marginBottom: 14, borderRadius: 16, borderWidth: 2, borderColor: c.ink, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center' },
  pAddText: { ...bold, fontSize: 17, lineHeight: 21 },

  dim: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(14,27,44,.55)' },
  sheet: { position: 'absolute', backgroundColor: c.surface, overflow: 'hidden' },
  sheetPhone: { left: 0, right: 0, top: 84, bottom: 0, borderTopLeftRadius: 28, borderTopRightRadius: 28 },
  sheetWide: { alignSelf: 'center', width: 480, top: 24, bottom: 24, borderRadius: 28 },
  sheetTitle: { ...head, marginTop: 20, marginLeft: 16, height: 40, fontSize: 26, lineHeight: 32, letterSpacing: -0.52 },
  close: { position: 'absolute', right: 8, top: 12, width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  hr: { marginHorizontal: 16, height: 1, backgroundColor: rule },
  product: { height: 92, paddingTop: 8, paddingHorizontal: 16, flexDirection: 'row' },
  productArt: { width: 68, alignItems: 'center' },
  productName: { ...bold, marginLeft: 14, marginTop: 8, fontSize: 18, lineHeight: 24 },
  change: { marginLeft: 14, marginTop: -2, height: 44, flexDirection: 'row', alignItems: 'center', gap: 8 },
  changeText: { ...semi, color: '#1659D6', fontSize: 16, lineHeight: 20 },
  search: { minHeight: 92, paddingHorizontal: 16, paddingBottom: 12, gap: 8 },
  when2: { height: 95, paddingTop: 15, paddingHorizontal: 16 },
  ask: { ...bold, fontSize: 20, lineHeight: 28 },
  hint: { ...text, color: slate, width: 190, fontSize: 15, lineHeight: 21 },
  strip: { position: 'absolute', right: 16, top: 23 },
  years: { height: 48, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  arrow: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  year: { ...headNums, fontSize: 26, letterSpacing: -0.52 },
  months: { marginTop: 6, paddingHorizontal: 16, gap: 6 },
  quarter: { flexDirection: 'row', gap: 6 },
  month: { flex: 1, height: 54, borderRadius: 12, backgroundColor: cream, alignItems: 'center', justifyContent: 'center' },
  monthText: { ...text, fontSize: 17, lineHeight: 21 },
  field: { height: 75, paddingHorizontal: 16, paddingTop: 7, flexDirection: 'row' },
  fieldLabel: { ...semi, flex: 1, marginTop: 16, fontSize: 18, lineHeight: 24 },
  step: { width: 56, height: 56, borderRadius: 14, backgroundColor: cream, alignItems: 'center', justifyContent: 'center' },
  qty: { ...headNums, width: 84, height: 56, padding: 0, textAlign: 'center', fontSize: 30, letterSpacing: -0.6 },
  batch: { ...nums, fontFamily: f.semibold, width: 196, height: 56, padding: 0, borderRadius: 14, borderWidth: 2, borderColor: '#8A93A1', textAlign: 'center', fontSize: 20 },
  save: { height: 64, marginHorizontal: 16, marginBottom: 24, borderRadius: 18, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center' },
  saveText: { ...bold, fontSize: 18, lineHeight: 22 },
});
