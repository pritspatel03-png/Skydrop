// S8x-03 refill: the reminder on Home, and the reminder settings. Sizes and colours are the ones in the design.
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { theme } from '@skydrop/ui-native';
import { Icon, Scene } from '@skydrop/ui-native/src/art';
import { useT } from '../../lib/i18n';
import { scenes } from './scenes-s8x03';

const c = theme.colors;
const f = theme.fonts;
// Tile, field and switch colours in the design; no tokens for them.
const tiles = ['#E7EDF4', '#DCE8FB', '#F0E6D4', c.ink];
const fieldLine = '#D9D0C0';
const segment = '#EFE8DB';
const offLine = '#A9B1BC';

export function RefillHome(p: {
  place: string;
  initial: string;
  onPlace: () => void;
  onProfile: () => void;
  greeting: string;
  headline: string;
  art: ReactNode;
  /** Left out when the past order dates are not known. */
  timeline?: ReactNode;
  marks: { text: string; left: number; width: number; tone?: 'today' | 'end' }[];
  detail: string;
  reorder: { label: string; onPress: () => void };
  notNow: { label: string; onPress: () => void };
  advice: string;
  search: { label: string; onPress: () => void };
  tiles: { label: string; onPress: () => void }[];
}) {
  const insets = useSafeAreaInsets();
  const art = [
    <View key="a" style={{ position: 'absolute', right: -4, top: 4 }}><Scene xml={scenes.bottle} width={96} height={96} /></View>,
    <View key="b" style={{ position: 'absolute', right: -14, top: -6 }}><Scene xml={scenes.rx} width={88} height={88} /></View>,
    <View key="c" style={{ position: 'absolute', right: -8, top: 2 }}><Scene xml={scenes.bag} width={98} height={98} /></View>,
    <View key="d" style={{ position: 'absolute', left: 0, top: 0 }}><Scene xml={scenes.talk} width={171} height={60} /></View>,
  ];
  return (
    <ScrollView style={[s.page, { paddingTop: insets.top }]} contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}>
      <View style={s.top}>
        <Pressable accessibilityRole="button" onPress={p.onPlace} style={s.place}>
          <Text style={s.placeText}>{p.place}</Text>
          <Icon name="down" size={20} />
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel={p.initial} onPress={p.onProfile} style={s.avatar}>
          <Text style={s.avatarText}>{p.initial}</Text>
        </Pressable>
      </View>
      <View style={s.hero} testID="refill-card">
        <View style={s.heroArt}>{p.art}</View>
        <Text style={s.greeting}>{p.greeting}</Text>
        <Text accessibilityRole="header" style={s.headline}>{p.headline}</Text>
      </View>
      {p.timeline ? (
        <View style={s.timeline}>
          {p.timeline}
          {p.marks.map((m) => (
            <Text key={m.text} style={[s.mark, { left: m.left, width: m.width }, m.tone === 'today' && s.markToday, m.tone === 'end' && s.markEnd]}>
              {m.text}
            </Text>
          ))}
        </View>
      ) : null}
      <Text style={s.detail}>{p.detail}</Text>
      <View style={s.actions}>
        <Pressable accessibilityRole="button" onPress={p.reorder.onPress} style={s.reorder}>
          <Text style={s.reorderText}>{p.reorder.label}</Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={p.notNow.onPress} style={s.notNow}>
          <Text style={s.notNowText}>{p.notNow.label}</Text>
        </Pressable>
      </View>
      <Text style={s.advice}>{p.advice}</Text>
      <Pressable accessibilityRole="button" onPress={p.search.onPress} style={s.search}>
        <Icon name="search" size={20} color={c.muted} />
        <Text style={s.searchText}>{p.search.label}</Text>
      </Pressable>
      <View style={s.tiles}>
        {p.tiles.map((tile, i) => (
          <Pressable key={tile.label} accessibilityRole="button" onPress={tile.onPress} style={[s.tile, { backgroundColor: tiles[i] }]}>
            {art[i]}
            <Text style={[s.tileText, i === 3 && { color: c.surface }]}>{tile.label}</Text>
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}

export interface RefillRow {
  id: string;
  name: string;
  about: string;
  on: boolean;
  disabled?: boolean;
  onToggle: () => void;
  history?: ReactNode;
}

export function RefillSettingsView(p: {
  onBack: () => void;
  title: string;
  saved?: string;
  heading: string;
  sub: string;
  today?: ReactNode;
  rows: RefillRow[];
  months?: ReactNode;
  daysTitle: string;
  days: { label: string; on: boolean; onPress: () => void }[];
  note: string;
  switchLabel: (name: string) => string;
  extra?: ReactNode;
}) {
  const t = useT();
  const insets = useSafeAreaInsets();
  return (
    <View style={[s.page, { paddingTop: insets.top }]}>
      <View style={s.header}>
        <Pressable accessibilityRole="button" accessibilityLabel={t('back')} onPress={p.onBack} style={s.back}>
          <Icon name="back" />
        </Pressable>
        <Text style={s.headerTitle}>{p.title}</Text>
        {p.saved ? (
          <View style={s.saved} accessibilityLiveRegion="polite">
            <Icon name="check" size={18} color={c.success} />
            <Text style={s.savedText}>{p.saved}</Text>
          </View>
        ) : null}
      </View>
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 16 }}>
        <Text accessibilityRole="header" style={s.heading}>{p.heading}</Text>
        <Text style={s.sub}>{p.sub}</Text>
        <View style={s.list}>
          {p.today}
          {p.rows.map((row) => (
            <View key={row.id} style={[s.row, !row.history && s.rowShort]}>
              <Text style={s.name}>{row.name}</Text>
              <Text style={s.about}>{row.about}</Text>
              <Pressable
                accessibilityRole="switch"
                accessibilityLabel={p.switchLabel(row.name)}
                accessibilityState={{ checked: row.on, disabled: row.disabled }}
                disabled={row.disabled}
                onPress={row.onToggle}
                hitSlop={12}
                style={[s.track, row.disabled ? s.trackOff : { backgroundColor: row.on ? c.success : c.borderStrong }]}
              >
                {!row.disabled && <View style={[s.thumb, row.on ? { right: 3 } : { left: 3 }]} />}
              </Pressable>
              <View style={s.history}>{row.history}</View>
            </View>
          ))}
        </View>
        {p.months}
        <Text style={s.daysTitle}>{p.daysTitle}</Text>
        <View accessibilityRole="radiogroup" style={s.segment}>
          {p.days.map((d) => (
            <Pressable key={d.label} accessibilityRole="radio" accessibilityState={{ checked: d.on }} onPress={d.onPress} style={[s.day, d.on && s.dayOn]}>
              <Text style={[s.dayText, d.on && s.dayTextOn]}>{d.label}</Text>
            </Pressable>
          ))}
        </View>
        <Text style={s.note}>{p.note}</Text>
        {p.extra}
      </ScrollView>
    </View>
  );
}

const text = { includeFontPadding: false, color: c.ink, fontFamily: f.regular } as const;
const nums = { ...text, fontVariant: ['tabular-nums' as const] };
const display = { ...nums, fontFamily: f.heading };
const semibold = { ...text, fontFamily: f.semibold };

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: c.background },

  top: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', paddingHorizontal: 20, height: 60 },
  place: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 44, marginTop: 12 },
  placeText: { ...semibold, fontSize: 15 },
  avatar: { width: 40, height: 40, borderRadius: 20, marginTop: 14, backgroundColor: c.ink, alignItems: 'center', justifyContent: 'center' },
  avatarText: { ...semibold, color: c.surface, fontSize: 16 },
  hero: { height: 180 },
  heroArt: { position: 'absolute', left: 252, top: 0 },
  greeting: { ...text, color: c.muted, fontSize: 18, lineHeight: 24, marginTop: 4, marginHorizontal: 20 },
  headline: { ...display, fontSize: 34, lineHeight: 39, letterSpacing: -0.68, marginTop: 8, marginLeft: 20, width: 262 },
  timeline: { height: 92 },
  mark: { ...nums, position: 'absolute', top: 40, color: c.muted, fontSize: 14, lineHeight: 19 },
  markToday: { color: c.primary, fontFamily: f.semibold, textAlign: 'right' },
  markEnd: { textAlign: 'center' },
  detail: { ...nums, color: c.muted, fontSize: 15, lineHeight: 22, marginHorizontal: 20, maxWidth: 340 },
  actions: { flexDirection: 'row', gap: 20, marginTop: 12, marginHorizontal: 20 },
  reorder: { width: 236, minHeight: 52, borderRadius: 16, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center' },
  reorderText: { ...text, fontFamily: f.bold, fontSize: 17 },
  notNow: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  notNowText: { ...semibold, fontSize: 16 },
  advice: { ...text, color: c.muted, fontSize: 14, lineHeight: 20, marginTop: 10, marginHorizontal: 20 },
  search: { flexDirection: 'row', alignItems: 'center', gap: 10, height: 52, marginTop: 20, marginHorizontal: 20, paddingHorizontal: 16, borderRadius: 14, borderWidth: 1.5, borderColor: fieldLine, backgroundColor: c.surface },
  searchText: { ...text, color: c.muted, fontSize: 16 },
  tiles: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 8, rowGap: 10, marginTop: 18, marginHorizontal: 20 },
  tile: { width: 171, height: 104, borderRadius: 14, overflow: 'hidden' },
  tileText: { ...semibold, position: 'absolute', left: 14, bottom: 12, width: 100, fontSize: 16, lineHeight: 20 },

  header: { flexDirection: 'row', alignItems: 'center', gap: 4, height: 48, marginTop: 10, paddingLeft: 12, paddingRight: 20 },
  back: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { ...semibold, fontSize: 16, flex: 1 },
  saved: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  savedText: { ...semibold, color: c.success, fontSize: 15 },
  heading: { ...display, fontSize: 28, lineHeight: 34, letterSpacing: -0.56, marginTop: 14, marginHorizontal: 20 },
  sub: { ...text, color: c.muted, fontSize: 15, lineHeight: 22, marginTop: 8, marginHorizontal: 20 },
  list: { marginTop: 44 },
  row: { height: 128 },
  rowShort: { height: 72 },
  name: { ...text, fontFamily: f.bold, fontSize: 18, lineHeight: 24, marginLeft: 20, maxWidth: 290 },
  about: { ...nums, color: c.muted, fontSize: 15, lineHeight: 22, marginLeft: 20, maxWidth: 300 },
  track: { position: 'absolute', right: 20, top: 4, width: 52, height: 32, borderRadius: 16 },
  trackOff: { borderWidth: 2, borderStyle: 'dashed', borderColor: offLine },
  thumb: { position: 'absolute', top: 3, width: 26, height: 26, borderRadius: 13, backgroundColor: c.surface },
  history: { position: 'absolute', left: 0, top: 62 },
  daysTitle: { ...semibold, fontSize: 16, lineHeight: 22, marginHorizontal: 20, marginTop: 12 },
  segment: { flexDirection: 'row', height: 56, marginTop: 8, marginHorizontal: 20, padding: 4, borderRadius: 16, backgroundColor: segment },
  day: { flex: 1, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  dayOn: { backgroundColor: c.ink },
  dayText: { ...nums, fontSize: 16 },
  dayTextOn: { color: c.surface, fontFamily: f.bold },
  note: { ...text, color: c.muted, fontSize: 14, lineHeight: 20, marginTop: 16, marginHorizontal: 20 },
});
