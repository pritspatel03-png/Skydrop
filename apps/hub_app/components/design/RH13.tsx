// RH-13 the hub app on a phone: pack, load and launched. Sizes and colours are the design's.
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Line, Path, Rect } from 'react-native-svg';
import { theme } from '@skydrop/ui-native';
import { Scene } from '@skydrop/ui-native/src/art';
import { scenes } from './scenes-rh13';

const c = theme.colors;
const f = theme.fonts;
// Grounds and inks of the design; no tokens for them.
const bad = { ground: '#F9E6E2', ink: '#A3222D' };
const good = { ground: '#DDEBE3', ink: '#075C44' };
const sky = '#DCE9FC';
const rule = '#D9D0BF';

export interface Press { label: string; onPress: () => void; disabled?: boolean }

export function Header({ title, onBack, leave, right, height = 64 }: { title: string; onBack: () => void; leave?: string; right?: ReactNode; height?: number }) {
  return (
    <View style={[s.header, { height }]}>
      <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={onBack} style={s.back}>
        <Svg width={28} height={28} viewBox="0 0 24 24" fill="none" stroke={c.ink} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><Path d="M15 18l-6-6 6-6" /></Svg>
      </Pressable>
      <Text accessibilityRole="header" numberOfLines={1} style={s.headerTitle}>{title}</Text>
      {!!leave && (
        <View style={s.leave}>
          <Text style={s.leaveValue}>{leave}</Text>
          <Text style={s.leaveNote}>to leave</Text>
        </View>
      )}
      {right}
    </View>
  );
}

export const Primary = ({ p, height = 72, size = 21 }: { p: Press; height?: number; size?: number }) => (
  <Pressable accessibilityRole="button" accessibilityState={{ disabled: p.disabled }} disabled={p.disabled} onPress={p.onPress} style={[s.primary, { height }, p.disabled && { opacity: 0.5 }]}>
    <Text style={[s.primaryText, { fontSize: size }]}>{p.label}</Text>
  </Pressable>
);
export const Link = ({ p }: { p: Press }) => (
  <Pressable accessibilityRole="button" onPress={p.onPress} style={s.link}>
    <View style={s.linkLine}><Text style={s.linkText}>{p.label}</Text></View>
  </Pressable>
);

const TRACK = 331.5;
const grams = (n: number) => `${n.toLocaleString('en-IN')} g`;

/** Empty to the drone limit (or past the expected weight), with the accepted band and the reading. */
function WeightBar({ measuredG, expectedG, toleranceG, limitG }: PhoneScale) {
  const max = limitG ?? Math.max(expectedG, measuredG ?? 0, 1) * 1.4;
  const x = (g: number) => (Math.min(g, max) / max) * TRACK;
  const band = Math.max(8, x(expectedG + toleranceG) - x(expectedG - toleranceG));
  const at = measuredG === null ? null : x(measuredG);
  const wrong = measuredG !== null && Math.abs(measuredG - expectedG) > toleranceG;
  return (
    <View style={s.bar}>
      <Svg width={362} height={46}>
        <Rect x={1} y={16} width={TRACK - 1} height={14} rx={7} fill={c.surface} stroke={c.ink} strokeWidth={2} />
        {at !== null && <Path d={`M7 23H${Math.max(7, at)}`} stroke={c.ink} strokeWidth={8} strokeLinecap="round" />}
        <Rect x={x(expectedG) - band / 2} y={10} width={band} height={26} fill={c.success} stroke={c.surface} strokeWidth={2} />
        {at !== null && <Line x1={at} y1={2} x2={at} y2={44} stroke={wrong ? '#C62F3A' : c.ink} strokeWidth={5} strokeLinecap="round" />}
        {limitG !== undefined && <Line x1={TRACK} y1={4} x2={TRACK} y2={42} stroke={c.ink} strokeWidth={5} />}
      </Svg>
      <View style={s.barText}>
        <Text style={s.reading}>{measuredG === null ? `Should be ${grams(expectedG)}` : `${grams(measuredG)}, should be ${grams(expectedG)}`}</Text>
        {limitG !== undefined && <Text style={s.limit}>limit {grams(limitG)}</Text>}
      </View>
    </View>
  );
}

export interface PhoneScale {
  tone: 'good' | 'bad' | 'idle';
  headline: string;
  hint?: string;
  /** The picture, or the number pad. */
  body: ReactNode;
  measuredG: number | null;
  expectedG: number;
  toleranceG: number;
  limitG?: number;
}

export function PhonePack(p: {
  title: string;
  onBack: () => void;
  leave?: string;
  scale: PhoneScale;
  items: { key: string; art: ReactNode; count: number; label: string; shelf?: string; ticked: boolean; onToggle: () => void }[];
  extra?: ReactNode;
  status: string;
  primary: Press;
  link: Press;
}) {
  const tone = p.scale.tone === 'bad' ? bad : p.scale.tone === 'good' ? good : { ground: theme.hub.bgSand, ink: c.ink };
  return (
    <View style={s.page}>
      <Header title={p.title} onBack={p.onBack} leave={p.leave} />
      <ScrollView style={s.grow} keyboardShouldPersistTaps="handled">
        <View style={[s.zone, { backgroundColor: tone.ground }]}>
          <Text accessibilityLiveRegion="polite" numberOfLines={1} adjustsFontSizeToFit style={[s.h1, { color: tone.ink }]}>{p.scale.headline}</Text>
          {!!p.scale.hint && <Text style={s.hint}>{p.scale.hint}</Text>}
          {p.scale.body}
          <WeightBar {...p.scale} />
        </View>
        <View style={s.items}>
          {p.items.map((it) => (
            <Pressable key={it.key} accessibilityRole="checkbox" accessibilityState={{ checked: it.ticked }} accessibilityLabel={`${it.count} ${it.label}${it.shelf ? `, shelf ${it.shelf}` : ''}`} onPress={it.onToggle} style={s.item}>
              <View style={s.itemArt}>{it.art}</View>
              <View style={s.itemCount}>
                {it.ticked ? (
                  <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={c.success} strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round"><Path d="M5 12.5l4.5 4.5L19 7.5" /></Svg>
                ) : <View style={s.untick} />}
                <Text style={s.count}>{it.count}</Text>
              </View>
              {!!it.shelf && <Text numberOfLines={2} style={s.itemNote}>{it.label}{'\n'}{it.shelf}</Text>}
            </Pressable>
          ))}
        </View>
        {p.extra}
      </ScrollView>
      <View style={s.foot}>
        <Text accessibilityLiveRegion="polite" style={s.status}>{p.status}</Text>
        <Primary p={p.primary} />
        <Link p={p.link} />
      </View>
    </View>
  );
}

export function PhoneLoad(p: {
  title: string;
  onBack: () => void;
  leave?: string;
  /** The camera, the number entry or a picture of the box. */
  frame: ReactNode;
  label: string;
  code: string;
  art: ReactNode;
  after: string;
  error?: string | null;
  button: Press;
}) {
  return (
    <View style={s.page}>
      <Header title={p.title} onBack={p.onBack} leave={p.leave} />
      <ScrollView style={s.grow} keyboardShouldPersistTaps="handled">
        <View style={s.frame}>{p.frame}</View>
        <View style={s.need}>
          <View style={s.padArt}>{p.art}</View>
          <Text style={s.needLabel}>{p.label}</Text>
          <Text style={s.needCode}>{p.code}</Text>
          <View style={s.rule} />
        </View>
        <Text accessibilityRole={p.error ? 'alert' : undefined} style={[s.after, !!p.error && { color: bad.ink }]}>{p.error || p.after}</Text>
      </ScrollView>
      <Pressable accessibilityRole="button" onPress={p.button.onPress} style={s.outline}><Text style={s.outlineText}>{p.button.label}</Text></Pressable>
    </View>
  );
}

export function PhoneLaunched(p: {
  title: string;
  code: string;
  arrives?: string;
  note: string;
  art: ReactNode;
  next?: { label: string; code: string; note: string; art?: ReactNode };
  primary: Press;
  link?: Press;
}) {
  return (
    <View style={[s.page, { backgroundColor: sky }]}>
      <View style={s.grow}>
        <View pointerEvents="none" style={s.launchArt}>{p.art}</View>
        <Text accessibilityRole="header" numberOfLines={1} adjustsFontSizeToFit style={s.gone}>{p.title}</Text>
        <Text style={s.goneSub}>{p.code} {p.arrives ? <>arrives <Text style={{ fontFamily: f.bold }}>{p.arrives}</Text></> : 'is on its way'}</Text>
        <Text style={s.goneNote}>{p.note}</Text>
      </View>
      <View style={s.nextFoot}>
        {p.next && (
          <View style={s.next}>
            <Text style={s.nextLabel}>{p.next.label}</Text>
            <Text style={s.nextCode}>{p.next.code}</Text>
            <Text style={s.nextNote}>{p.next.note}</Text>
            {p.next.art && <View style={s.nextArt}>{p.next.art}</View>}
          </View>
        )}
        <Primary p={p.primary} />
        {p.link && <Link p={p.link} />}
      </View>
    </View>
  );
}

export const PhoneScaleArt = () => <View style={{ height: 368, marginTop: -10 }}><Scene xml={scenes.scale} width={390} height={390} label="Box on the scale" /></View>;
export const StripsS = () => <Scene xml={scenes.strips} width={54} height={54} />;
export const SachetsS = () => <Scene xml={scenes.sachets} width={54} height={54} />;
export const SyrupS = () => <Scene xml={scenes.syrup} width={54} height={54} />;
export const GelS = () => <Scene xml={scenes.gel} width={34} height={56.67} />;
export const CameraArt = () => (
  <>
    <Scene xml={scenes.camera} width={390} height={430} label="Camera with a box in the frame" />
    <View style={s.placeholder}><Text style={s.placeholderText}>Camera placeholder</Text></View>
  </>
);
export const PadSmall = () => <Scene xml={scenes.pad} width={194} height={164} />;
export const PhoneLaunchArt = () => <Scene xml={scenes.launch} width={390} height={600} label="The drone has left the pad" />;
export const NextBox = () => <Scene xml={scenes.next} width={82} height={91.8} />;

const text = { includeFontPadding: false, color: c.ink, fontFamily: f.regular } as const;
const nums = { ...text, fontVariant: ['tabular-nums' as const] };
const head = { ...text, fontFamily: f.heading };
const bold = { ...text, fontFamily: f.bold };

const s = StyleSheet.create({
  grow: { flex: 1 },
  page: { flex: 1, backgroundColor: c.background },
  header: { marginTop: 8, paddingLeft: 4, paddingRight: 16, flexDirection: 'row' },
  back: { width: 56, height: 56, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { ...bold, flex: 1, marginLeft: 2, marginTop: 16, fontSize: 19, lineHeight: 24 },
  leave: { marginTop: 5, alignItems: 'flex-end' },
  leaveValue: { ...nums, fontFamily: f.heading, fontSize: 24, lineHeight: 26, letterSpacing: -0.48 },
  leaveNote: { ...text, fontSize: 16, lineHeight: 20 },

  zone: { minHeight: 484, paddingTop: 16 },
  h1: { ...head, marginHorizontal: 16, fontSize: 34, lineHeight: 42, letterSpacing: -0.68 },
  hint: { ...text, marginHorizontal: 16, marginBottom: 8, fontSize: 16, lineHeight: 22 },
  bar: { paddingLeft: 16, height: 68 },
  barText: { position: 'absolute', left: 16, right: 16, top: 40, flexDirection: 'row', justifyContent: 'space-between' },
  reading: { ...text, fontFamily: f.semibold, fontSize: 16, lineHeight: 22 },
  limit: { ...text, fontSize: 16, lineHeight: 22 },
  items: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, paddingTop: 16, paddingLeft: 16, paddingRight: 14 },
  item: { width: 85, minHeight: 86 },
  itemArt: { height: 58, alignItems: 'center', justifyContent: 'center' },
  itemCount: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, height: 24, marginTop: 4 },
  untick: { width: 18, height: 18, borderRadius: 9, borderWidth: 2, borderColor: c.muted },
  count: { ...nums, fontFamily: f.bold, fontSize: 17, lineHeight: 24 },
  itemNote: { ...text, color: c.muted, textAlign: 'center', fontSize: 13, lineHeight: 17 },
  foot: { height: 172, paddingHorizontal: 16 },
  status: { ...text, fontFamily: f.semibold, height: 40, fontSize: 18, lineHeight: 26 },
  primary: { borderRadius: 20, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center' },
  primaryText: { ...bold, fontSize: 21, lineHeight: 26 },
  link: { height: 56, marginTop: 2, alignItems: 'center', justifyContent: 'center' },
  linkLine: { borderBottomWidth: 1.5, borderColor: c.ink, marginTop: 2 },
  linkText: { ...bold, fontSize: 17, lineHeight: 21 },

  frame: { height: 430, overflow: 'hidden', justifyContent: 'center', backgroundColor: '#C9BCA6' },
  placeholder: { position: 'absolute', left: 112, top: 391, width: 166, height: 27, borderRadius: 6, backgroundColor: c.ink, alignItems: 'center', justifyContent: 'center' },
  placeholderText: { ...text, fontFamily: f.semibold, color: c.surface, fontSize: 15, lineHeight: 20 },
  need: { height: 180, paddingLeft: 16 },
  padArt: { position: 'absolute', left: 196, top: -2 },
  needLabel: { ...text, marginTop: 16, fontSize: 18, lineHeight: 26 },
  needCode: { ...nums, fontFamily: f.heading, marginLeft: -2, marginTop: -4, fontSize: 66, lineHeight: 74, letterSpacing: -1.32 },
  rule: { position: 'absolute', left: 16, right: 16, top: 166, height: 1, backgroundColor: rule },
  after: { ...text, fontFamily: f.semibold, marginHorizontal: 16, width: 350, fontSize: 18, lineHeight: 26 },
  outline: { height: 68, marginHorizontal: 16, marginBottom: 20, borderRadius: 18, borderWidth: 2, borderColor: c.ink, backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center' },
  outlineText: { ...bold, fontSize: 19, lineHeight: 24 },

  launchArt: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, overflow: 'hidden' },
  gone: { ...head, marginTop: 24, marginHorizontal: 16, fontSize: 42, lineHeight: 50, letterSpacing: -0.84 },
  goneSub: { ...text, marginTop: 4, marginHorizontal: 16, fontSize: 19, lineHeight: 28 },
  goneNote: { ...text, marginHorizontal: 16, fontSize: 18, lineHeight: 26 },
  nextFoot: { paddingTop: 16, paddingHorizontal: 16, paddingBottom: 2, backgroundColor: c.background },
  next: { height: 100 },
  nextLabel: { ...text, fontSize: 18, lineHeight: 26 },
  nextCode: { ...bold, fontSize: 30, lineHeight: 38 },
  nextNote: { ...text, marginTop: 2, fontSize: 17, lineHeight: 24 },
  nextArt: { position: 'absolute', right: -8, top: 0 },
});
