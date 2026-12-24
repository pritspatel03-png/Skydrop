// S7x-02: waiting for a charged drone, and the kite-season cart. Sizes and colours are the ones in the design.
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { theme } from '@skydrop/ui-native';
import { Icon } from '@skydrop/ui-native/src/art';
import { useT } from '../../lib/i18n';
import { Cta } from './RC01';

const c = theme.colors;
const f = theme.fonts;
// Divider, gauge track and drone fill in the design; no tokens for them.
const line = '#E6DFD3';
const track = '#EAE2D4';
const drone = '#7C6BF2';

function Page({ title, aside, onBack, children }: { title: string; aside?: string; onBack: () => void; children: ReactNode }) {
  const t = useT();
  const insets = useSafeAreaInsets();
  return (
    <View style={[s.page, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <View style={s.header}>
        <Pressable accessibilityRole="button" accessibilityLabel={t('back')} onPress={onBack} style={s.back}>
          <Icon name="back" />
        </Pressable>
        <Text accessibilityRole="header" style={s.headerTitle}>{title}</Text>
        {aside ? <Text style={s.aside}>{aside}</Text> : null}
      </View>
      <ScrollView contentContainerStyle={s.grow}>{children}</ScrollView>
    </View>
  );
}

export function BatteryWaiting(p: {
  onBack: () => void;
  title: string;
  arrives: string;
  window: string;
  sub: string;
  art: ReactNode;
  battery: number;
  needed: number;
  charged: string;
  leaves: string;
  note: string;
  bikeArt: ReactNode;
  bikeLabel: string;
  bikeValue: string;
  action?: { label: string; onPress: () => void };
  footnote?: string;
}) {
  return (
    <Page title={p.title} onBack={p.onBack}>
      <Text style={s.arrives}>{p.arrives}</Text>
      <Text accessibilityRole="header" style={s.window} numberOfLines={1} adjustsFontSizeToFit>{p.window}</Text>
      <Text style={s.windowSub}>{p.sub}</Text>
      <View style={s.art}>{p.art}</View>
      <Text style={s.charged} accessibilityLiveRegion="polite">{p.charged}</Text>
      <View accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: p.battery }} style={s.gauge}>
        <View style={s.track}>
          <View style={[s.fill, { width: `${Math.min(100, p.battery)}%` }]} />
        </View>
        <View style={[s.tick, { left: `${Math.min(99, p.needed)}%` }]} />
      </View>
      <Text style={s.leaves}>{p.leaves}</Text>
      <Text style={s.note}>{p.note}</Text>
      <View style={s.rule} />
      <View style={s.bike}>
        {p.bikeArt}
        <View style={s.flex}>
          <Text style={s.bikeLabel}>{p.bikeLabel}</Text>
          <Text style={s.bikeValue}>{p.bikeValue}</Text>
        </View>
      </View>
      <View style={s.grow} />
      {p.action && (
        <Pressable accessibilityRole="button" onPress={p.action.onPress} style={s.outline}>
          <Text style={s.outlineText}>{p.action.label}</Text>
        </Pressable>
      )}
      {p.footnote ? <Text style={s.foot}>{p.footnote}</Text> : null}
    </Page>
  );
}

export function KiteCart(p: {
  onBack: () => void;
  title: string;
  date: string;
  headline: string;
  body: string;
  rail: ReactNode;
  now: { label: string; left: number };
  hours: { label: string; left: number; strong?: boolean }[];
  options: { key: string; art: ReactNode; name: string; value: string; on: boolean; onPress: () => void }[];
  rows: { art?: ReactNode; name: string; price: string }[];
  cta: { label: string; onPress: () => void; disabled?: boolean };
}) {
  return (
    <Page title={p.title} aside={p.date} onBack={p.onBack}>
      <Text accessibilityRole="header" style={s.headline}>{p.headline}</Text>
      <Text style={s.body}>{p.body}</Text>
      <View style={s.railBox}>
        <Text style={[s.now, { left: p.now.left }]}>{p.now.label}</Text>
        <View style={s.rail}>{p.rail}</View>
        {p.hours.map((h) => (
          <Text key={h.label} style={[s.hour, { left: h.left }, h.strong && s.hourStrong]}>{h.label}</Text>
        ))}
      </View>
      <View accessibilityRole="radiogroup" style={s.options}>
        {p.options.map((o) => (
          <Pressable
            key={o.key}
            accessibilityRole="radio"
            accessibilityState={{ checked: o.on }}
            onPress={o.onPress}
            style={[s.option, o.on && s.optionOn]}
          >
            <View style={[s.radio, o.on && s.radioOn]} />
            {o.art}
            <Text style={s.optionName}>{o.name}</Text>
            <Text style={s.optionValue}>{o.value}</Text>
          </Pressable>
        ))}
      </View>
      <View style={s.rule2} />
      <View style={s.rows}>
        {p.rows.map((r) => (
          <View key={r.name} style={r.art ? s.row : s.sumRow}>
            {r.art}
            <Text style={[s.rowName, !r.art && s.sumName]}>{r.name}</Text>
            <Text style={s.rowPrice}>{r.price}</Text>
          </View>
        ))}
      </View>
      <View style={s.grow} />
      <View style={s.cta}>
        <Cta {...p.cta} />
      </View>
    </Page>
  );
}

const text = { includeFontPadding: false, color: c.ink, fontFamily: f.regular } as const;
const nums = { ...text, fontVariant: ['tabular-nums' as const] };
const display = { ...nums, fontFamily: f.heading };

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: c.background },
  grow: { flexGrow: 1 },
  flex: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 4, height: 48, marginTop: 10, paddingLeft: 12, paddingRight: 20 },
  back: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { ...text, fontFamily: f.semibold, fontSize: 16, flex: 1 },
  aside: { ...text, color: c.muted, fontSize: 15 },

  arrives: { ...text, color: c.muted, fontSize: 17, lineHeight: 24, marginTop: 12, marginHorizontal: 20 },
  window: { ...display, fontSize: 56, lineHeight: 60, letterSpacing: -1.96, marginHorizontal: 20 },
  windowSub: { ...text, color: c.muted, fontSize: 15, lineHeight: 22, marginTop: 6, marginHorizontal: 20 },
  art: { height: 304, marginTop: 24 },
  charged: { ...display, fontSize: 22, lineHeight: 28, letterSpacing: -0.44, marginTop: 12, marginHorizontal: 20 },
  gauge: { height: 32, marginTop: 2, marginHorizontal: 20, justifyContent: 'center' },
  track: { height: 12, borderRadius: 6, backgroundColor: track, overflow: 'hidden' },
  fill: { height: 12, borderRadius: 6, backgroundColor: drone },
  tick: { position: 'absolute', top: 0, width: 3, height: 32, borderRadius: 2, backgroundColor: c.ink },
  leaves: { ...nums, fontFamily: f.semibold, fontSize: 14, lineHeight: 20, textAlign: 'right', marginTop: 2, marginHorizontal: 20 },
  note: { ...text, color: c.muted, fontSize: 14, lineHeight: 20, marginTop: 8, marginHorizontal: 20 },
  rule: { height: 1, backgroundColor: line, marginTop: 10, marginHorizontal: 20 },
  bike: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 15, marginHorizontal: 20 },
  bikeLabel: { ...text, color: c.muted, fontSize: 15, lineHeight: 22 },
  bikeValue: { ...display, fontSize: 24, lineHeight: 30, letterSpacing: -0.48 },
  outline: { height: 52, marginHorizontal: 20, marginTop: 8, marginBottom: 20, borderRadius: 16, borderWidth: 2, borderColor: c.ink, alignItems: 'center', justifyContent: 'center' },
  outlineText: { ...text, fontFamily: f.bold, fontSize: 16 },
  foot: { ...text, color: c.muted, fontSize: 12, textAlign: 'center', marginBottom: 8 },

  headline: { ...display, fontSize: 42, lineHeight: 46, letterSpacing: -0.84, marginTop: 12, marginHorizontal: 20 },
  body: { ...nums, color: c.muted, fontSize: 15, lineHeight: 22, marginTop: 10, marginHorizontal: 20 },
  railBox: { height: 122, marginTop: 18, marginHorizontal: 20 },
  now: { ...nums, position: 'absolute', top: 0, width: 80, textAlign: 'right', fontFamily: f.semibold, fontSize: 14, lineHeight: 18 },
  rail: { position: 'absolute', left: 0, top: -28 },
  hour: { ...nums, position: 'absolute', top: 102, color: c.muted, fontSize: 14, lineHeight: 18 },
  hourStrong: { color: c.ink, fontFamily: f.semibold },
  options: { marginTop: 18, marginHorizontal: 12, gap: 8 },
  option: { flexDirection: 'row', alignItems: 'center', gap: 12, height: 80, paddingLeft: 14, paddingRight: 16, borderRadius: 16 },
  optionOn: { height: 88, borderWidth: 2, borderColor: c.ink, backgroundColor: c.surface, paddingLeft: 12, paddingRight: 14 },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: c.muted },
  radioOn: { borderWidth: 7, borderColor: c.ink },
  optionName: { ...text, flex: 1, fontFamily: f.semibold, fontSize: 16, lineHeight: 22 },
  optionValue: { ...display, fontSize: 22, letterSpacing: -0.44 },
  rule2: { height: 1, backgroundColor: line, marginTop: 9, marginHorizontal: 20 },
  rows: { marginTop: 10, marginHorizontal: 20 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, height: 52 },
  sumRow: { flexDirection: 'row', alignItems: 'center', height: 36 },
  rowName: { ...nums, flex: 1, fontSize: 16 },
  sumName: { color: c.muted, marginLeft: 56 },
  rowPrice: { ...nums, fontFamily: f.semibold, fontSize: 16 },
  cta: { marginBottom: 32 },
});
