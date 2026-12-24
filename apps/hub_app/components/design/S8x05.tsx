// S8x-05 pack a cold order (tablet): the items and the trip on the left, the cold box on the right. Sizes and colours are the design's.
import { useState, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { CountUp, theme } from '@skydrop/ui-native';
import { Art, Scene } from '@skydrop/ui-native/src/art';
import { scenes } from './scenes-s8x05';

const c = theme.colors;
const f = theme.fonts;
// Inks and grounds of the design; no tokens for them.
const slate = '#4A5568';
const rule = '#E6DFD3';
const blue = '#1659D6';
const red = '#C62F3A';

const Check = ({ color }: { color: string }) => (
  <Svg width={26} height={26} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round"><Path d="M5 12.5l4.5 4.5L19 7.5" /></Svg>
);

/** n of 100, as dots. */
const Dots = ({ n, color }: { n: number; color: string }) => (
  <Svg width={268} height={70} accessibilityRole="image" accessibilityLabel={`${n} of 100 marked`}>
    {Array.from({ length: 100 }, (_, i) => (
      <Circle key={i} cx={7 + 13.4 * Math.floor(i / 5)} cy={7 + 13.4 * (i % 5)} r={4.6} fill={i < n ? color : 'none'} stroke={i < n ? color : '#8FA6C8'} strokeWidth={1.6} />
    ))}
  </Svg>
);

const Risk = ({ label, n, color }: { label: string; n: number; color: string }) => (
  <View style={s.risk}>
    <View style={{ marginLeft: -2 }}><Dots n={n} color={color} /></View>
    <Text style={s.riskText}>{label}, <CountUp to={n} duration={400} style={{ fontFamily: f.bold }} format={(v) => `${Math.round(v)} in 100`} /></Text>
  </View>
);

export function HubColdPack(p: {
  title: string;
  rows: { key: string; label: string; name: string; detail: string; shelf: string; art: ReactNode; ticked: boolean; onToggle: () => void }[];
  extra?: ReactNode;
  trip: { mode: string; value: string; note: string; warning?: string };
  status: string;
  handOver: string;
  problem: () => void;
  headline: string;
  /** How many ice packs go in; each is ticked before the box can be confirmed. */
  icePacks: number;
  placed?: number;
  /** Chances in 100; without them the note says why. */
  risks: { label: string; n: number; good: boolean }[];
  note: string;
  error?: string | null;
  confirm: { label: string; disabled?: boolean; onPress: () => void };
}) {
  const [packs, setPacks] = useState(() => Array.from({ length: p.icePacks }, (_, i) => i < (p.placed ?? 0)));
  const current = p.rows.findIndex((r) => !r.ticked);
  const blocked = p.confirm.disabled || packs.includes(false);
  return (
    <View style={s.page}>
      <View style={s.left}>
        <Text accessibilityRole="header" numberOfLines={1} style={s.title}>{p.title}</Text>
        <ScrollView style={s.grow}>
          {p.rows.map((r, i) => i === current ? (
            <Pressable key={r.key} accessibilityRole="checkbox" accessibilityState={{ checked: false }} accessibilityLabel={`${r.name}, ${r.detail}, shelf ${r.shelf}`} onPress={r.onToggle} style={s.current}>
              <View style={s.box} />
              <View style={s.art}>{r.art}</View>
              <View style={s.what}>
                <Text numberOfLines={2} style={s.name}>{r.name}</Text>
                <Text numberOfLines={1} style={s.detail}>{r.detail}</Text>
              </View>
              <Text style={s.bigShelf}>{r.shelf}</Text>
            </Pressable>
          ) : (
            <Pressable key={r.key} accessibilityRole="checkbox" accessibilityState={{ checked: r.ticked }} accessibilityLabel={`${r.label}, shelf ${r.shelf}`} onPress={r.onToggle} style={s.row}>
              {r.ticked ? <Check color={c.success} /> : <View style={s.smallBox} />}
              <Text numberOfLines={1} style={s.rowText}>{r.label}</Text>
              <Text style={s.shelf}>{r.shelf}</Text>
            </Pressable>
          ))}
          {p.extra}
        </ScrollView>
        <View style={s.trip}>
          <View style={s.rider}>{p.trip.mode === 'bike' ? <Scene xml={scenes.rider} width={196} height={156.1} label="A rider on a delivery bike" /> : <Art name={p.trip.mode === 'drone' ? 'drone-side' : 'walk-courier'} width={170} />}</View>
          <View style={s.tripText}>
            <Text style={s.minutes}>{p.trip.value}</Text>
            <Text style={s.tripNote}>{p.trip.note}</Text>
          </View>
          <Svg width={408} height={28} style={s.route}>
            <Path d="M4 14H390" stroke="#8A5300" strokeWidth={7} strokeLinecap="round" />
            <Path d="M4 14H390" stroke="#FFC53D" strokeWidth={4} strokeLinecap="round" />
            <Circle cx={4} cy={14} r={6} fill={c.ink} />
            <Path d="M384 4h16v18h-16z" fill={c.surface} stroke={c.ink} strokeWidth={2} />
          </Svg>
          {!!p.trip.warning && <Text style={s.warning}>{p.trip.warning}</Text>}
        </View>
        <View style={s.foot}>
          <Text accessibilityLiveRegion="polite" numberOfLines={2} style={s.status}>{p.status}</Text>
          <View style={s.buttons}>
            <View accessible accessibilityRole="button" accessibilityState={{ disabled: true }} style={s.off}><Text style={[s.buttonText, { color: '#5B6472' }]}>{p.handOver}</Text></View>
            <Pressable accessibilityRole="button" onPress={p.problem} style={s.problem}><Text style={s.buttonText}>Problem</Text></Pressable>
          </View>
        </View>
      </View>
      <View style={s.right}>
        <View style={s.coldbox}><Scene xml={scenes.coldbox} width={420} height={452} label="An insulated box with the medicine and ice packs inside" /></View>
        <Text accessibilityRole="header" style={s.headline}>{p.headline}</Text>
        <View style={s.packs}>
          {packs.map((on, i) => (
            <Pressable key={i} accessibilityRole="checkbox" accessibilityState={{ checked: on }} onPress={() => setPacks(packs.map((v, n) => (n === i ? !v : v)))} style={s.pack}>
              {on ? <Check color={blue} /> : <View style={s.smallBox} />}
              <Text style={s.packText}>Ice pack {i + 1}</Text>
            </Pressable>
          ))}
        </View>
        <View style={s.grow} />
        {!!p.risks.length && (
          <>
            <Text accessibilityRole="header" style={s.chance}>Chance a trip leaves {'2\u20138 \u00b0C'}</Text>
            <View style={s.risks}>{p.risks.map((r) => <Risk key={r.label} label={r.label} n={r.n} color={r.good ? blue : red} />)}</View>
          </>
        )}
        <Text accessibilityRole={p.error ? 'alert' : undefined} style={[s.note, !!p.error && { color: '#A3222D' }]}>{p.error || p.note}</Text>
        <Pressable accessibilityRole="button" accessibilityState={{ disabled: blocked }} disabled={blocked} onPress={p.confirm.onPress} style={[s.confirm, blocked && { opacity: 0.5 }]}>
          <Text style={s.buttonText}>{p.confirm.label}</Text>
        </Pressable>
      </View>
    </View>
  );
}

export const TabletsArt = () => <Scene xml={scenes.bottle} width={88} height={88} />;

const text = { includeFontPadding: false, color: c.ink, fontFamily: f.regular } as const;
const nums = { ...text, fontVariant: ['tabular-nums' as const] };
const head = { ...text, fontFamily: f.heading };
const bold = { ...text, fontFamily: f.bold };
const semi = { ...text, fontFamily: f.semibold };

const s = StyleSheet.create({
  grow: { flex: 1 },
  page: { flex: 1, flexDirection: 'row' },
  left: { width: 456, paddingHorizontal: 24, backgroundColor: c.background },
  title: { ...head, marginTop: 22, height: 62, fontSize: 34, lineHeight: 44, letterSpacing: -0.68 },
  row: { height: 60, borderBottomWidth: 1, borderColor: rule, flexDirection: 'row', alignItems: 'center', gap: 14 },
  rowText: { ...text, flex: 1, color: slate, fontSize: 17, lineHeight: 24 },
  shelf: { ...nums, fontFamily: f.semibold, color: slate, fontSize: 17, lineHeight: 24 },
  smallBox: { width: 22, height: 22, margin: 2, borderRadius: 6, borderWidth: 2, borderColor: c.ink, backgroundColor: c.surface },
  current: { height: 128 },
  box: { position: 'absolute', left: 0, top: 32, width: 64, height: 64, borderRadius: 16, borderWidth: 3, borderColor: c.ink, backgroundColor: c.surface },
  art: { position: 'absolute', left: 76, top: 20, width: 88, alignItems: 'center' },
  what: { position: 'absolute', left: 172, top: 34, width: 160 },
  name: { ...bold, fontSize: 20, lineHeight: 26 },
  detail: { ...text, color: slate, marginTop: 2, fontSize: 17, lineHeight: 24 },
  bigShelf: { ...head, position: 'absolute', right: 0, top: 28, fontSize: 44, lineHeight: 72, letterSpacing: -0.88 },
  trip: { height: 328, borderTopWidth: 1, borderColor: rule },
  rider: { position: 'absolute', left: -6, top: 31 },
  tripText: { position: 'absolute', left: 208, top: 51, width: 200 },
  minutes: { ...nums, fontFamily: f.heading, fontSize: 44, lineHeight: 48, letterSpacing: -0.88 },
  tripNote: { ...text, color: slate, marginTop: 2, fontSize: 17, lineHeight: 24 },
  route: { position: 'absolute', left: 0, top: 187 },
  warning: { ...text, marginTop: 227, width: 400, fontSize: 17, lineHeight: 25 },
  foot: { height: 166, borderTopWidth: 1, borderColor: rule, paddingTop: 13 },
  status: { ...semi, height: 60, fontSize: 17, lineHeight: 26 },
  buttons: { flexDirection: 'row', gap: 12 },
  off: { flex: 1, height: 68, borderRadius: 18, backgroundColor: '#EAE2D4', alignItems: 'center', justifyContent: 'center' },
  problem: { width: 128, height: 68, borderRadius: 18, borderWidth: 2, borderColor: c.ink, alignItems: 'center', justifyContent: 'center' },
  buttonText: { ...bold, fontSize: 19, lineHeight: 24 },

  right: { flex: 1, paddingLeft: 32, paddingRight: 24, paddingBottom: 24, backgroundColor: '#E4EDFB' },
  coldbox: { position: 'absolute', left: 20, top: 92 },
  headline: { ...head, marginTop: 22, fontSize: 34, lineHeight: 42, letterSpacing: -0.68 },
  packs: { position: 'absolute', right: 24, top: 230, gap: 12 },
  pack: { width: 160, height: 72, borderRadius: 16, borderWidth: 2, borderColor: blue, backgroundColor: c.surface, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', gap: 10 },
  packText: { ...semi, fontSize: 17, lineHeight: 24 },
  chance: { ...semi, fontSize: 17, lineHeight: 24 },
  risks: { marginTop: 10, flexDirection: 'row' },
  risk: { width: 310 },
  riskText: { ...nums, marginTop: 4, fontSize: 17, lineHeight: 24 },
  note: { ...text, color: slate, marginTop: 6, marginBottom: 12, fontSize: 15, lineHeight: 22 },
  confirm: { height: 68, borderRadius: 18, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center' },
});
