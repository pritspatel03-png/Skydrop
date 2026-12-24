// S9x-05 rent: browse, pick dates on the Line, pay. Sizes and colours are the ones in the design.
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Line, Rect } from 'react-native-svg';
import { theme } from '@skydrop/ui-native';
import { Icon, Scene } from '@skydrop/ui-native/src/art';
import { scenes } from './scenes-s9x05';

const c = theme.colors;
const f = theme.fonts;
// Tile grounds and the divider in the design; no tokens for them.
const line = '#E6DFD3';
const green = '#DDEBDD';
const blue = '#E7EDF4';
const sand = '#F0E6D4';
const sandPill = '#EFE8DB';
const hatch = '#B9AF9D';
const past15 = '#6B7280';

export interface RentTile { id: string; name: string; week: string; day: string; label: string; onPress: () => void }
type Box = { left?: number; top?: number; bottom?: number };
type Kind = { art: keyof typeof scenes; width: number; height: number; bg: string; in: Box };
const KIND: Record<string, Kind> = {
  tent2: { art: 'tent', width: 216, height: 171.5, bg: green, in: { left: 168, top: -2 } },
  crutches: { art: 'crutches', width: 124, height: 163.7, bg: blue, in: { left: 27, top: 6 } },
  bp: { art: 'bp', width: 96, height: 102.8, bg: sand, in: { left: 112, top: 16 } },
  calculator: { art: 'calc', width: 82, height: 117.1, bg: c.background, in: { left: 122, top: 4 } },
  projector: { art: 'projector', width: 112, height: 110.7, bg: sand, in: { left: 72, top: 8 } },
  toolkit: { art: 'toolkit', width: 112, height: 109.6, bg: blue, in: { left: 58, top: 8 } },
};
const OTHER: Kind = { art: 'toolkit', width: 112, height: 109.6, bg: sand, in: { left: 42, top: 8 } };

/** Drawing of one item, scaled to the given width. */
export function ItemArt({ id, width }: { id: string; width: number }) {
  const k = KIND[id] ?? OTHER;
  return <Scene xml={scenes[k.art]} width={width} height={(width * k.height) / k.width} />;
}

function Price({ tile }: { tile: RentTile }) {
  const [amount, ...rest] = tile.week.split(' ');
  return (
    <>
      <Text style={s.week}><Text style={s.strong}>{amount}</Text>{' ' + rest.join(' ')}</Text>
      <Text style={s.day}>{tile.day}</Text>
    </>
  );
}

function Tile({ tile, style, art, hero }: { tile: RentTile; style: object; art?: Box; hero?: boolean }) {
  const k = KIND[tile.id] ?? OTHER;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={tile.label} onPress={tile.onPress} style={[s.tile, { backgroundColor: k.bg }, style]}>
      {hero && <View style={s.abs}><Scene xml={scenes.field} width={390} height={182} /></View>}
      <View style={[s.abs, art ?? k.in]}><Scene xml={scenes[k.art]} width={k.width} height={k.height} /></View>
      <View style={hero ? s.heroWords : s.words}>
        <Text style={hero ? s.heroName : s.name}>{hero ? tile.name.replace(' ', '\n') : tile.name}</Text>
        <Price tile={tile} />
      </View>
    </Pressable>
  );
}

const MOSAIC = ['tent2', 'crutches', 'bp', 'calculator', 'projector', 'toolkit'];

/** The design's mosaic when the six usual items are there; otherwise a wide first tile and pairs. */
function Grid({ tiles }: { tiles: RentTile[] }) {
  const byId = new Map(tiles.map((t) => [t.id, t]));
  if (tiles.length === MOSAIC.length && MOSAIC.every((id) => byId.has(id))) {
    const t = (id: string) => byId.get(id)!;
    return (
      <>
        <Tile hero tile={t('tent2')} style={s.hero} />
        <View style={s.row}>
          <Tile tile={t('crutches')} style={{ width: 178, height: 244 }} />
          <View>
            <Tile tile={t('bp')} style={s.short} />
            <Tile tile={t('calculator')} style={s.short} />
          </View>
        </View>
        <View style={s.row}>
          <Tile tile={t('projector')} style={{ width: 206, height: 194 }} />
          <Tile tile={t('toolkit')} style={{ width: 184, height: 194 }} />
        </View>
      </>
    );
  }
  return (
    <View style={[s.row, { flexWrap: 'wrap' }]}>
      {tiles.map((t) => <Tile key={t.id} tile={t} style={{ width: '50%', height: 194 }} art={{ left: 42, top: 8 }} />)}
    </View>
  );
}

export function RentBrowse(p: {
  title: string;
  search: { label: string; onPress: () => void };
  searchBox?: ReactNode;
  tabs: { key: string; label: string; on: boolean; onPress: () => void }[];
  status?: ReactNode;
  tiles: RentTile[];
  minimum: string;
}) {
  return (
    <ScrollView style={s.page} contentContainerStyle={s.grow} keyboardShouldPersistTaps="handled">
      <View style={s.head}>
        <Text accessibilityRole="header" style={s.title}>{p.title}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel={p.search.label} onPress={p.search.onPress} style={s.search}>
          <Icon name="search" />
        </Pressable>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.tabsBox} contentContainerStyle={s.tabs}>
        {p.tabs.map((t) => (
          <Pressable key={t.key} accessibilityRole="tab" accessibilityState={{ selected: t.on }} onPress={t.onPress} style={s.tab}>
            <Text style={[s.tabText, t.on && s.tabOn]}>{t.label}</Text>
            {t.on && <View style={s.tabBar} />}
          </Pressable>
        ))}
      </ScrollView>
      {p.searchBox}
      {p.status}
      <Grid tiles={p.tiles} />
      <Text style={s.minimum}>{p.minimum}</Text>
    </ScrollView>
  );
}

export function RentHeader({ back, title }: { back: { label: string; onPress: () => void }; title: string }) {
  return (
    <View style={s.header}>
      <Pressable accessibilityRole="button" accessibilityLabel={back.label} onPress={back.onPress} style={s.back}>
        <Icon name="back" />
      </Pressable>
      <Text numberOfLines={1} style={s.headerTitle}>{title}</Text>
    </View>
  );
}

export interface CalendarProps {
  /** The Monday the first row starts on. */
  start: string;
  from: string;
  to: string;
  today: string;
  todayLabel: string;
  weekdays: string[];
  taken: { from: string; to: string }[];
  takenLabel: (run: { from: string; to: string }) => string;
  dayLabel: (day: string) => string;
  onPick: (day: string) => void;
}
const plus = (d: string, n: number) => new Date(Date.parse(d + 'T00:00:00Z') + n * 86400_000).toISOString().slice(0, 10);
const monthName = (d: string) => new Date(d + 'T00:00:00Z').toLocaleDateString('en-GB', { month: 'short', timeZone: 'UTC' });

/** Five weeks; the chosen range is a line from the first disc to the last, running off the edges between rows. */
export function Calendar({ start, from, to, today, todayLabel, weekdays, taken, takenLabel, dayLabel, onPick }: CalendarProps) {
  const full = (d: string) => taken.some((x) => d >= x.from && d <= x.to);
  return (
    <View>
      <View style={s.weekdays} importantForAccessibility="no-hide-descendants">
        {weekdays.map((w) => <Text key={w} style={s.weekday}>{w}</Text>)}
      </View>
      {[0, 1, 2, 3, 4].map((w) => {
        const days = Array.from({ length: 7 }, (_, i) => plus(start, w * 7 + i));
        const shut = days.map((d, i) => (d >= today && full(d) ? i : -1)).filter((i) => i >= 0);
        const newMonth = days.findIndex((d) => d.endsWith('-01'));
        return (
          <View key={w} style={s.week7}>
            {shut.length > 0 && (
              <View style={[s.hatch, { left: 20 + shut[0]! * 50, width: shut.length * 50 }]}>
                <Svg width={shut.length * 50} height={46}>
                  <Rect width={shut.length * 50} height={46} fill={c.sand} />
                  {Array.from({ length: shut.length * 5 + 5 }, (_, i) => <Line key={i} x1={i * 10 - 46} y1={46} x2={i * 10} y2={0} stroke={hatch} strokeWidth={1} />)}
                </Svg>
              </View>
            )}
            {days.map((d, i) => {
              const past = d < today, gone = past || full(d);
              const end = d === from || d === to;
              const inside = !!from && !!to && d >= from && d <= to;
              return (
                <Pressable key={d} disabled={gone} onPress={() => onPick(d)} accessibilityRole="button" accessibilityLabel={dayLabel(d)}
                  accessibilityState={{ selected: end || inside, disabled: gone }} style={s.cell}>
                  {inside && (
                    <View style={[s.range, {
                      left: d === from ? 25 : i === 0 ? -20 : 0,
                      right: d === to ? 25 : i === 6 ? -20 : 0,
                    }]} />
                  )}
                  {end && <View style={s.disc} />}
                  <View style={inside && !end ? s.numberGap : undefined}>
                    <Text style={[s.number, (d === today || end) && s.strong, gone && s.gone, full(d) && !past && s.struck, end && { color: c.surface }]}>
                      {Number(d.slice(8))}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
            {days.includes(today) && <Text style={[s.todayLabel, { left: 16 + days.indexOf(today) * 50 }]}>{todayLabel}</Text>}
            {newMonth >= 0 && <Text style={[s.month, { left: 20 + newMonth * 50 }]}>{monthName(days[newMonth]!)}</Text>}
            {shut.length > 0 && <Text style={[s.takenText, { left: 20 + Math.min(shut[0]!, 3) * 50 }]}>{takenLabel({ from: days[shut[0]!]!, to: days[shut[shut.length - 1]!]! })}</Text>}
          </View>
        );
      })}
    </View>
  );
}

export function RentDates(p: {
  header: ReactNode;
  art: ReactNode;
  title: string;
  sub: string;
  calendar: CalendarProps;
  paging?: ReactNode;
  quick: { label: string; on: boolean; onPress: () => void }[];
  about: string;
  messages?: ReactNode;
  cta: { label: string; disabled?: boolean; onPress: () => void };
}) {
  return (
    <ScrollView style={s.page} contentContainerStyle={s.grow}>
      {p.header}
      <View style={s.artSmall}>{p.art}</View>
      <Text accessibilityRole="header" style={s.range7}>{p.title}</Text>
      <Text style={s.sub}>{p.sub}</Text>
      <Calendar {...p.calendar} />
      {p.paging}
      <View style={s.quick}>
        {p.quick.map((q) => (
          <Pressable key={q.label} accessibilityRole="button" accessibilityState={{ selected: q.on }} onPress={q.onPress} style={[s.pill, q.on && s.pillOn]}>
            <Text style={[s.pillText, q.on && s.pillTextOn]}>{q.label}</Text>
          </Pressable>
        ))}
      </View>
      {p.messages}
      <Text style={s.about}>{p.about}</Text>
      <Pressable accessibilityRole="button" accessibilityState={{ disabled: !!p.cta.disabled }} disabled={p.cta.disabled} onPress={p.cta.onPress} style={[s.cta, p.cta.disabled && s.off]}>
        <Text style={s.ctaText}>{p.cta.label}</Text>
      </Pressable>
    </ScrollView>
  );
}

export function RentPay(p: {
  header: ReactNode;
  art: ReactNode;
  payLabel: string;
  payToday: string;
  split: { cost: number; back: number };
  cost: { label: string; value: string };
  back: { label: string; value: string };
  lines: { label: string; value: string }[];
  depositTitle: string;
  deposit: string;
  late: string;
  cancel: string;
  children: ReactNode;
}) {
  return (
    <ScrollView style={s.page} contentContainerStyle={s.grow}>
      {p.header}
      <View style={s.artPay}>{p.art}</View>
      <Text style={s.payLabel}>{p.payLabel}</Text>
      <Text accessibilityRole="header" style={s.pay}>{p.payToday}</Text>
      <View style={s.split} accessible={false}>
        <View style={[s.bar, { flex: p.split.cost, backgroundColor: c.ink }]} />
        <View style={s.tick} />
        <View style={[s.bar, { flex: p.split.back, backgroundColor: c.success }]} />
      </View>
      <View style={s.sums}>
        <View>
          <Text style={s.sumLabel}>{p.cost.label}</Text>
          <Text style={s.sum}>{p.cost.value}</Text>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <Text style={s.sumLabel}>{p.back.label}</Text>
          <Text style={[s.sum, { color: c.success }]}>{p.back.value}</Text>
        </View>
      </View>
      <View style={s.lines}>
        {p.lines.map((l) => (
          <View key={l.label} style={s.payLine}>
            <Text style={s.lineText}>{l.label}</Text>
            <Text style={s.lineValue}>{l.value}</Text>
          </View>
        ))}
      </View>
      <Text accessibilityRole="header" style={s.depositTitle}>{p.depositTitle}</Text>
      <Text style={s.para}>{p.deposit}</Text>
      <Text style={[s.para, { marginTop: 7 }]}>{p.late}</Text>
      <Text style={[s.para, { color: c.muted, marginTop: 14 }]}>{p.cancel}</Text>
      <View style={s.grow} />
      {p.children}
    </ScrollView>
  );
}

export function RentCta({ label, disabled, onPress }: { label: string; disabled?: boolean; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ disabled: !!disabled }} disabled={disabled} onPress={onPress} style={[s.cta, disabled && s.off]}>
      <Text style={s.ctaText}>{label}</Text>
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
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', height: 62, paddingLeft: 20, paddingRight: 12 },
  title: { ...display, fontSize: 34, lineHeight: 44, letterSpacing: -0.68, marginTop: 4 },
  search: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  tabsBox: { flexGrow: 0, height: 40 },
  tabs: { paddingHorizontal: 20, gap: 24 },
  tab: { height: 40, minWidth: 20, alignItems: 'center' },
  tabText: { ...text, fontSize: 16, marginTop: 8 },
  tabOn: { fontFamily: f.bold },
  tabBar: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 3, backgroundColor: c.ink },
  row: { flexDirection: 'row' },
  tile: { overflow: 'hidden' },
  hero: { height: 182 },
  short: { width: 212, height: 122 },
  heroWords: { position: 'absolute', left: 20, top: 16 },
  words: { position: 'absolute', left: 15, bottom: 11 },
  heroName: { ...display, fontSize: 24, lineHeight: 28, letterSpacing: -0.48, marginBottom: 4 },
  name: { ...bold, fontSize: 17, lineHeight: 23 },
  week: { ...nums, fontSize: 15, lineHeight: 21 },
  strong: { fontFamily: f.bold },
  day: { ...nums, color: c.muted, fontSize: 15, lineHeight: 21 },
  minimum: { ...text, fontSize: 15, lineHeight: 26, marginTop: 8, marginBottom: 6, marginHorizontal: 20 },

  header: { flexDirection: 'row', alignItems: 'center', gap: 4, height: 48, marginTop: 10, paddingLeft: 12, paddingRight: 20 },
  back: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { ...semibold, flex: 1, fontSize: 16 },
  artSmall: { position: 'absolute', left: 268, top: 34 },
  range7: { ...display, fontSize: 38, lineHeight: 43, letterSpacing: -0.76, marginTop: 6, marginHorizontal: 20 },
  sub: { ...nums, color: c.muted, fontSize: 16, lineHeight: 24, marginTop: 6, marginHorizontal: 20 },
  weekdays: { flexDirection: 'row', marginTop: 14, marginBottom: 13, paddingHorizontal: 20 },
  weekday: { ...text, width: 50, textAlign: 'center', color: c.muted, fontSize: 15, lineHeight: 22 },
  week7: { flexDirection: 'row', height: 58, paddingHorizontal: 20 },
  cell: { width: 50, height: 48, alignItems: 'center', justifyContent: 'center' },
  range: { position: 'absolute', top: 22, height: 4, backgroundColor: c.ink },
  disc: { position: 'absolute', top: 1, left: 2, width: 46, height: 46, borderRadius: 23, backgroundColor: c.ink },
  numberGap: { paddingHorizontal: 5, backgroundColor: c.background },
  number: { ...nums, fontSize: 18 },
  gone: { color: past15 },
  struck: { textDecorationLine: 'line-through' },
  hatch: { position: 'absolute', top: 0 },
  todayLabel: { ...semibold, position: 'absolute', top: 36, width: 58, textAlign: 'center', color: c.primary, fontSize: 14, lineHeight: 16 },
  month: { ...semibold, position: 'absolute', top: -10, width: 50, textAlign: 'center', fontSize: 14, lineHeight: 16 },
  takenText: { ...semibold, position: 'absolute', top: 48, color: c.muted, fontSize: 14, lineHeight: 18 },
  quick: { flexDirection: 'row', gap: 10, height: 52, alignItems: 'center', marginTop: 21, marginHorizontal: 20 },
  pill: { flex: 1, height: 50, borderRadius: 14, backgroundColor: sandPill, alignItems: 'center', justifyContent: 'center' },
  pillOn: { backgroundColor: c.ink },
  pillText: { ...semibold, fontVariant: ['tabular-nums'], fontSize: 16 },
  pillTextOn: { fontFamily: f.bold, color: c.surface },
  about: { ...text, color: c.muted, fontSize: 15, lineHeight: 22, marginTop: 12, marginLeft: 20, marginRight: 30 },
  cta: { height: 56, marginTop: 20, marginBottom: 20, marginHorizontal: 20, borderRadius: 16, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center' },
  ctaText: { ...bold, fontVariant: ['tabular-nums'], fontSize: 17 },
  off: { opacity: 0.5 },

  artPay: { position: 'absolute', left: 252, top: 58 },
  payLabel: { ...text, color: c.muted, fontSize: 18, lineHeight: 26, marginTop: 4, marginHorizontal: 20 },
  pay: { ...display, fontSize: 68, lineHeight: 76, letterSpacing: -2.38, marginTop: -4, marginHorizontal: 20 },
  split: { flexDirection: 'row', alignItems: 'center', gap: 2, height: 30, marginTop: 15, marginHorizontal: 20 },
  bar: { height: 6, borderRadius: 3 },
  tick: { width: 2, height: 24, backgroundColor: c.ink },
  sums: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4, marginHorizontal: 20, height: 67 },
  sumLabel: { ...text, color: c.muted, fontSize: 16, lineHeight: 22 },
  sum: { ...display, fontSize: 28, lineHeight: 34, letterSpacing: -0.56 },
  lines: { borderTopWidth: 1, borderBottomWidth: 1, borderColor: line, marginHorizontal: 20, paddingTop: 4, paddingBottom: 4 },
  payLine: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', height: 36 },
  lineText: { ...text, fontSize: 16 },
  lineValue: { ...semibold, fontVariant: ['tabular-nums'], fontSize: 16 },
  depositTitle: { ...display, fontSize: 20, lineHeight: 28, letterSpacing: -0.4, marginTop: 9.5, marginHorizontal: 20 },
  para: { ...nums, fontSize: 16, lineHeight: 24, marginTop: 4, marginLeft: 20, marginRight: 16 },
});
