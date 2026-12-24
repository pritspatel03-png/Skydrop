// S9x-06 my rental: in use, book the return, money back. Sizes and colours are the ones in the design.
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line, Rect } from 'react-native-svg';
import { theme } from '@skydrop/ui-native';
import { Icon } from '@skydrop/ui-native/src/art';
import { ItemArt, RentCta } from './S9x05';

const c = theme.colors;
const f = theme.fonts;
// Panel grounds, divider and the full-slot hatch in the design; no tokens for them.
const blue = '#E7EDF4';
const green = '#DDEBE3';
const rule = '#E6DFD3';
const hatch = '#B9AF9D';

export function RentalScreen({ back, title, link, children }: { back: { label: string; onPress: () => void }; title: string; link?: { label: string; onPress: () => void }; children: ReactNode }) {
  return (
    <ScrollView style={s.page} contentContainerStyle={s.grow} keyboardShouldPersistTaps="handled">
      <View style={s.header}>
        <Pressable accessibilityRole="button" accessibilityLabel={back.label} onPress={back.onPress} style={s.back}>
          <Icon name="back" />
        </Pressable>
        <Text numberOfLines={1} style={s.headerTitle}>{title}</Text>
        {link && (
          <Pressable accessibilityRole="link" onPress={link.onPress} style={s.headerLink}>
            <Text style={s.linkText}>{link.label}</Text>
          </Pressable>
        )}
      </View>
      {children}
    </ScrollView>
  );
}

export function DaysHero({ itemId, name, days, label, backBy }: { itemId: string; name: string; days: number; label: string; backBy: string }) {
  return (
    <View style={s.hero}>
      <View style={s.heroArt}><ItemArt id={itemId} width={178} /></View>
      <Text accessibilityRole="header" style={s.heroName}>{name}</Text>
      <Text style={s.days}>{days}</Text>
      <Text style={[s.daysLabel, { left: 20 + String(days).length * 92 }]}>{label}</Text>
      <Text style={s.backBy}>{backBy}</Text>
    </View>
  );
}

/** The rental as a line: dotted up to today, solid with a tick a day until it goes back. */
export function RentalLine({ past, left, came, today, back }: { past: number; left: number; came: string; today?: string; back: string }) {
  const total = Math.max(1, past + left);
  const at = 20 + (past / total) * 350;
  return (
    <View style={s.lineBox} accessible accessibilityLabel={[came, today, back].filter(Boolean).join(', ').replace(/\n/g, ' ')}>
      <Svg width={390} height={56}>
        {Array.from({ length: Math.max(0, Math.floor((at - 20 - 14) / 7.5)) }, (_, i) => <Circle key={i} cx={28 + i * 7.5} cy={28} r={1.5} fill={c.muted} />)}
        <Circle cx={20} cy={28} r={5} fill={c.muted} />
        <Line x1={at} y1={28} x2={364} y2={28} stroke={c.ink} strokeWidth={5} />
        {Array.from({ length: Math.max(0, Math.min(left, 14) - 1) }, (_, i) => {
          const x = at + ((i + 1) * (370 - at)) / left;
          return <Line key={i} x1={x} y1={21} x2={x} y2={35} stroke={c.ink} strokeWidth={2} />;
        })}
        {today ? <Circle cx={at} cy={28} r={7.5} fill={c.primary} /> : null}
        <Circle cx={370} cy={28} r={8} fill={c.surface} stroke={c.ink} strokeWidth={3} />
      </Svg>
      <Text style={[s.lineLabel, s.lineCame]}>{came}</Text>
      {today ? <Text style={[s.lineLabel, s.lineToday, { left: Math.min(Math.max(at - 40, 60), 250) }]}>{today}</Text> : null}
      <Text style={[s.lineLabel, s.lineBack]}>{back}</Text>
    </View>
  );
}

export function Extend({ title, to, note, button, label, onPress, disabled }: { title: string; to: string; note: string; button: string; label: string; onPress: () => void; disabled?: boolean }) {
  return (
    <View style={s.extend}>
      <Text accessibilityRole="header" style={s.h2}>{title}</Text>
      <Text style={s.extendTo}>{to}</Text>
      <Text style={s.extendNote}>{note}</Text>
      <Pressable accessibilityRole="button" accessibilityLabel={label} disabled={disabled} onPress={onPress} style={s.add}>
        <Text style={s.addText}>{button}</Text>
      </Pressable>
    </View>
  );
}

export function Paid({ paid, back }: { paid: string; back: string }) {
  return (
    <View style={s.paid}>
      <Text style={s.paidText}>{paid}</Text>
      <Text style={s.comesBack}>{back}</Text>
    </View>
  );
}

export const FaultNote = ({ children }: { children: string }) => <Text style={s.fault}>{children}</Text>;

export interface Slot { from: number; to: number; label: string; full?: boolean; a11y: string }

export function BookReturn(p: {
  title: string;
  days: { key: string; label: string; on: boolean; onPress: () => void }[];
  slots: Slot[];
  chosen: number;
  onSlot: (from: number) => void;
  due: string;
  readyTitle: string;
  ready: string[];
  itemId: string;
  tag: string;
  cta: { label: string; disabled?: boolean; onPress: () => void };
}) {
  const x = (hour: number) => 20 + ((hour - 8) / 12) * 350;
  return (
    <>
      <Text accessibilityRole="header" style={s.collect}>{p.title}</Text>
      <View style={s.dayRow} accessibilityRole="radiogroup">
        {p.days.map((d) => (
          <Pressable key={d.key} accessibilityRole="radio" accessibilityState={{ checked: d.on }} onPress={d.onPress} style={[s.dayPill, d.on && s.dayOn]}>
            <Text style={[s.dayText, d.on && s.dayTextOn]}>{d.label}</Text>
          </Pressable>
        ))}
      </View>
      <View style={s.slotBox}>
        <Svg width={390} height={130} style={s.abs}>
          {p.slots.filter((o) => o.full).map((o) => (
            <Rect key={o.from} x={x(o.from) + 1} y={59} width={x(o.to) - x(o.from) - 4} height={58} rx={8} fill={c.sand} stroke={hatch} strokeWidth={2} />
          ))}
          {p.slots.filter((o) => o.full).flatMap((o) =>
            Array.from({ length: 10 }, (_, i) => {
              const l = x(o.from) + 2, r = x(o.to) - 4, start = l - 56 + i * 11;
              const a = Math.max(start, l), b = Math.min(start + 56, r);
              return b > a ? <Line key={`${o.from}-${i}`} x1={a} y1={116 - (a - start)} x2={b} y2={116 - (b - start)} stroke={hatch} strokeWidth={1} /> : null;
            }),
          )}
          <Line x1={370} y1={4} x2={370} y2={117} stroke={c.warningText} strokeWidth={2} strokeDasharray="4 4" />
          <Line x1={20} y1={118} x2={370} y2={118} stroke={c.ink} strokeWidth={2} />
          {[8, 12, 16, 20].map((h) => <Line key={h} x1={x(h)} y1={118} x2={x(h)} y2={125} stroke={c.ink} strokeWidth={2} />)}
        </Svg>
        {p.slots.map((o) => {
          const on = o.from === p.chosen && !o.full;
          return (
            <Pressable key={o.from} accessibilityRole="button" accessibilityLabel={o.a11y} disabled={o.full}
              accessibilityState={{ selected: on, disabled: !!o.full }} onPress={() => p.onSlot(o.from)}
              style={[s.slot, { left: x(o.from), width: x(o.to) - x(o.from) - 2 }, on && s.slotOn, o.full && s.slotFull]}>
              <Text style={[s.slotText, on && s.slotTextOn, o.full && { color: c.muted }]}>{o.label}</Text>
            </Pressable>
          );
        })}
        <Text style={[s.hour, { left: 20 }]}>08:00</Text>
        <Text style={[s.hour, { left: 115, textAlign: 'center' }]}>12:00</Text>
        <Text style={[s.hour, { left: 231, textAlign: 'center' }]}>16:00</Text>
        <Text style={[s.hour, { left: 325, textAlign: 'right' }]}>20:00</Text>
      </View>
      <Text style={s.due}>{p.due}</Text>
      <View style={s.ready}>
        <View style={s.readyArt}><ItemArt id={p.itemId} width={116} /></View>
        <Text accessibilityRole="header" style={s.readyTitle}>{p.readyTitle}</Text>
        <View style={s.readyList}>{p.ready.map((r) => <Text key={r} style={s.readyItem}>{r}</Text>)}</View>
      </View>
      <Text style={s.tagNote}>{p.tag}</Text>
      <View style={s.grow} />
      <RentCta {...p.cta} />
    </>
  );
}

export function MoneyHero({ amount, title, note, itemId }: { amount: string; title: string; note: string; itemId: string }) {
  return (
    <View style={s.money}>
      <View style={s.moneyArt}><ItemArt id={itemId} width={116} /></View>
      <Text style={s.amount}>{amount}</Text>
      <Text accessibilityRole="header" style={s.onItsWay}>{title}</Text>
      <Text style={s.bank}>{note}</Text>
    </View>
  );
}

export function Steps({ steps }: { steps: { title: string; at: string; note?: string }[] }) {
  return (
    <View style={s.steps}>
      {steps.map((st, i) => (
        <View key={`${st.title}-${i}`} style={[s.step, i === steps.length - 1 && { minHeight: 79 }]}>
          {i < steps.length - 1 && <View style={s.connector} />}
          <View style={s.check}><Icon name="check" size={18} color={c.surface} /></View>
          <Text style={s.stepTitle}>{st.title}</Text>
          <Text style={s.stepAt}>{st.at}</Text>
          {st.note ? <Text style={s.stepNote}>{st.note}</Text> : null}
        </View>
      ))}
    </View>
  );
}

export function MoneyRows({ rows, total }: { rows: { label: string; value: string }[]; total?: { label: string; value: string } }) {
  return (
    <View style={s.rows}>
      {rows.map((r) => (
        <View key={r.label} style={s.moneyRow}>
          <Text style={s.rowLabel}>{r.label}</Text>
          <Text style={s.rowValue}>{r.value}</Text>
        </View>
      ))}
      {total && (
        <View style={[s.moneyRow, s.total]}>
          <Text style={[s.rowLabel, s.totalText]}>{total.label}</Text>
          <Text style={[s.rowValue, s.totalText]}>{total.value}</Text>
        </View>
      )}
    </View>
  );
}

export function Outline({ label, onPress, disabled }: { label: string; onPress: () => void; disabled?: boolean }) {
  return (
    <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress} style={[s.outline, disabled && { opacity: 0.5 }]}>
      <Text style={s.outlineText}>{label}</Text>
    </Pressable>
  );
}

export function BigCta({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={s.big}>
      <Text style={s.bigText}>{label}</Text>
    </Pressable>
  );
}

const text = { includeFontPadding: false, color: c.ink, fontFamily: f.regular } as const;
const nums = { ...text, fontVariant: ['tabular-nums' as const] };
const display = { ...nums, fontFamily: f.heading };
const semibold = { ...text, fontFamily: f.semibold };
const bold = { ...text, fontFamily: f.bold };

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: c.background },
  grow: { flexGrow: 1 },
  abs: { position: 'absolute', left: 0, top: 0 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 4, height: 48, marginTop: 10, marginBottom: 2, paddingLeft: 12, paddingRight: 20 },
  back: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { ...semibold, flex: 1, fontSize: 16 },
  headerLink: { height: 44, justifyContent: 'center' },
  linkText: { ...semibold, color: c.primary, fontSize: 16 },

  hero: { height: 250, backgroundColor: blue, overflow: 'hidden' },
  heroArt: { position: 'absolute', left: 204, top: 8 },
  heroName: { ...semibold, position: 'absolute', left: 20, top: 14, width: 180, fontSize: 18, lineHeight: 26 },
  days: { ...display, position: 'absolute', left: 14, top: 30, fontSize: 148, lineHeight: 150, letterSpacing: -7.4 },
  daysLabel: { ...bold, position: 'absolute', top: 126, width: 130, fontSize: 22, lineHeight: 28 },
  backBy: { ...nums, position: 'absolute', left: 20, top: 190, width: 190, fontSize: 18, lineHeight: 25 },

  lineBox: { height: 104, marginTop: 8 },
  lineLabel: { ...nums, position: 'absolute', top: 48, width: 80, color: c.muted, fontSize: 15, lineHeight: 20 },
  lineCame: { left: 20 },
  lineToday: { textAlign: 'center', color: c.primary, fontFamily: f.semibold },
  lineBack: { right: 20, textAlign: 'right', color: c.ink, fontFamily: f.semibold },

  extend: { height: 108, borderTopWidth: 1, borderBottomWidth: 1, borderColor: rule, marginHorizontal: 20 },
  h2: { ...display, fontSize: 20, lineHeight: 28, letterSpacing: -0.4, marginTop: 13 },
  extendTo: { ...nums, width: 240, fontSize: 16, lineHeight: 24, marginTop: 2 },
  extendNote: { ...text, color: c.muted, fontSize: 15, lineHeight: 22 },
  add: { position: 'absolute', right: 0, top: 17, width: 108, height: 56, borderRadius: 16, borderWidth: 2, borderColor: c.ink, backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center' },
  addText: { ...bold, fontVariant: ['tabular-nums'], fontSize: 17 },
  paid: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 14, marginHorizontal: 20 },
  paidText: { ...nums, fontSize: 16, lineHeight: 24 },
  comesBack: { ...bold, fontVariant: ['tabular-nums'], color: c.success, fontSize: 16, lineHeight: 24 },
  fault: { ...text, fontSize: 16, lineHeight: 24, marginTop: 8, marginLeft: 20, marginRight: 16 },

  collect: { ...display, fontSize: 30, lineHeight: 37, letterSpacing: -0.9, marginTop: 4, marginHorizontal: 20 },
  dayRow: { flexDirection: 'row', gap: 10, marginTop: 18, marginHorizontal: 20 },
  dayPill: { flex: 1, height: 60, borderRadius: 14, backgroundColor: c.sand, alignItems: 'center', justifyContent: 'center' },
  dayOn: { backgroundColor: c.ink },
  dayText: { ...nums, fontSize: 17 },
  dayTextOn: { fontFamily: f.bold, color: c.surface },
  slotBox: { height: 148, marginTop: -2 },
  slot: { position: 'absolute', top: 58, height: 60, borderRadius: 8, borderWidth: 2, borderColor: c.ink, backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center' },
  slotOn: { top: 34, height: 84, backgroundColor: c.ink, borderBottomLeftRadius: 0, borderBottomRightRadius: 0 },
  slotFull: { borderColor: 'transparent', backgroundColor: 'transparent' },
  slotText: { ...semibold, fontVariant: ['tabular-nums'], fontSize: 15 },
  slotTextOn: { fontFamily: f.bold, color: c.surface },
  hour: { ...nums, position: 'absolute', top: 126, width: 45, color: c.muted, fontSize: 14, lineHeight: 20 },
  due: { ...nums, fontSize: 16, lineHeight: 23, marginTop: 4, marginHorizontal: 20 },
  ready: { height: 172, marginTop: 14, backgroundColor: blue, overflow: 'hidden' },
  readyArt: { position: 'absolute', left: 262, top: 10 },
  readyTitle: { ...display, position: 'absolute', left: 20, top: 14, width: 230, fontSize: 20, lineHeight: 28, letterSpacing: -0.4 },
  readyList: { position: 'absolute', left: 20, top: 48 },
  readyItem: { ...text, fontSize: 17, lineHeight: 34 },
  tagNote: { ...text, fontSize: 16, lineHeight: 24, marginTop: 14, marginHorizontal: 20 },

  money: { height: 184 },
  moneyArt: { position: 'absolute', left: 262, top: -12 },
  amount: { ...display, color: c.success, fontSize: 84, lineHeight: 90, letterSpacing: -3.8, marginTop: 4, marginLeft: 20 },
  onItsWay: { ...display, fontSize: 30, lineHeight: 36, letterSpacing: -0.6, marginHorizontal: 20 },
  bank: { ...text, color: c.muted, fontSize: 16, lineHeight: 24, marginTop: 6, marginHorizontal: 20 },
  steps: { backgroundColor: green, paddingTop: 20, paddingBottom: 1 },
  step: { minHeight: 88, paddingLeft: 66, paddingRight: 20 },
  check: { position: 'absolute', left: 22, top: 6, width: 24, height: 24, borderRadius: 12, backgroundColor: c.success, alignItems: 'center', justifyContent: 'center' },
  connector: { position: 'absolute', left: 31.5, top: 34, height: 56, width: 5, backgroundColor: c.success },
  stepTitle: { ...bold, fontSize: 20, lineHeight: 28 },
  stepAt: { ...nums, fontSize: 16, lineHeight: 22 },
  stepNote: { ...text, color: c.muted, fontSize: 16, lineHeight: 22, marginTop: -1 },
  rows: { marginTop: 14, marginHorizontal: 20 },
  moneyRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', height: 36 },
  rowLabel: { ...nums, fontSize: 16 },
  rowValue: { ...semibold, fontVariant: ['tabular-nums'], fontSize: 16 },
  total: { borderTopWidth: 2, borderColor: c.ink, height: 38 },
  totalText: { fontFamily: f.bold, color: c.success },
  outline: { height: 56, marginTop: 16, marginBottom: 14, marginHorizontal: 20, borderRadius: 16, borderWidth: 2, borderColor: c.ink, backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center' },
  outlineText: { ...bold, fontSize: 17 },
  big: { height: 64, marginTop: 36, marginBottom: 20, marginHorizontal: 20, borderRadius: 18, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center' },
  bigText: { ...bold, fontSize: 19 },
});
