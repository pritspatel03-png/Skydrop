// RH-05 pack an order (tablet): the pick list on the left, the scale on the right. Sizes are the design's.
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Line, Path, Rect } from 'react-native-svg';
import { theme } from '@skydrop/ui-native';
import { Scene } from '@skydrop/ui-native/src/art';
import { scenes } from './scenes-rh05';

const c = theme.colors;
const f = theme.fonts;
// Grounds and inks of the weight states in the design; no tokens for them.
const rule = '#E6DFD3';
const bad = { ground: '#F9E6E2', ink: '#A3222D' };
const good = { ground: theme.hub.leafTint, ink: '#075C44' };
const off = '#EAE2D4';

export interface PackRow {
  key: string;
  art: ReactNode;
  name: string;
  detail: string;
  shelf: string;
  ticked: boolean;
  onToggle: () => void;
  /** The weight difference equals one of these: shown large, to be counted again. */
  recount?: { bigArt: ReactNode; count: number };
}

export interface Scale {
  tone: 'bad' | 'good' | 'idle';
  headline: string;
  hint?: string;
  /** The picture, or the number pad. */
  body: ReactNode;
  measuredG: number | null;
  expectedG: number;
  toleranceG: number;
  limitG?: number;
}

export function HubPack(p: {
  title: string;
  rows: PackRow[];
  extra?: ReactNode;
  status: string;
  packed: { label: string; ready: boolean; onPress: () => void };
  problem: () => void;
  scale: Scale;
  actions: { primary: { label: string; onPress: () => void }; secondary?: { label: string; onPress: () => void } };
}) {
  const tone = p.scale.tone === 'bad' ? bad : p.scale.tone === 'good' ? good : { ground: theme.hub.bgSand, ink: c.ink };
  return (
    <View style={s.page}>
      <View style={s.left}>
        <Text accessibilityRole="header" style={s.title}>{p.title}</Text>
        <ScrollView style={s.grow}>
          {p.rows.map((r) => (
            <Pressable
              key={r.key}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: r.ticked }}
              accessibilityLabel={`${r.name}, ${r.detail}, shelf ${r.shelf}`}
              onPress={r.onToggle}
              style={r.recount ? s.recount : s.row}
            >
              {r.recount ? (
                <>
                  <View style={s.bigArt}>{r.recount.bigArt}</View>
                  <Text style={s.again}>Count this one again</Text>
                  <Text numberOfLines={1} style={s.bigName}>{r.name}</Text>
                  <Text numberOfLines={1} style={s.bigDetail}>{r.detail}, shelf {r.shelf}</Text>
                  <Text style={s.should}>There should be</Text>
                  <Text style={s.count}>{r.recount.count}</Text>
                </>
              ) : (
                <>
                  <View style={s.tick}>{r.ticked ? <Svg width={28} height={28} viewBox="0 0 24 24" fill="none" stroke={c.success} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round"><Path d="M5 12.5l4.5 4.5L19 7.5" /></Svg> : <View style={s.box} />}</View>
                  <View style={s.art}>{r.art}</View>
                  <Text numberOfLines={1} style={s.name}>{r.name}</Text>
                  <Text numberOfLines={1} style={s.detail}>{r.detail}</Text>
                  <Text style={s.shelf}>{r.shelf}</Text>
                  <View style={s.rowRule} />
                </>
              )}
            </Pressable>
          ))}
          {p.extra}
        </ScrollView>
        <Text accessibilityRole="alert" style={s.status}>{p.status}</Text>
        <View style={s.buttons}>
          <Pressable accessibilityRole="button" accessibilityState={{ disabled: !p.packed.ready }} disabled={!p.packed.ready} onPress={p.packed.onPress} style={[s.packed, !p.packed.ready && { backgroundColor: off }]}>
            <Text style={[s.packedText, !p.packed.ready && { color: '#5B6472' }]}>{p.packed.label}</Text>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={p.problem} style={s.problem}>
            <Text style={s.packedText}>Problem</Text>
          </Pressable>
        </View>
      </View>
      <View style={[s.right, { backgroundColor: tone.ground }]}>
        <Text accessibilityRole="header" numberOfLines={1} adjustsFontSizeToFit style={[s.headline, { color: tone.ink }]}>{p.scale.headline}</Text>
        {p.scale.hint ? <Text style={s.hint}>{p.scale.hint}</Text> : null}
        <View style={s.body}>{p.scale.body}</View>
        <WeightBar {...p.scale} />
        <View style={s.buttons}>
          <Pressable accessibilityRole="button" onPress={p.actions.primary.onPress} style={s.primary}>
            <Text style={s.primaryText}>{p.actions.primary.label}</Text>
          </Pressable>
          {p.actions.secondary && (
            <Pressable accessibilityRole="button" onPress={p.actions.secondary.onPress} style={s.secondary}>
              <Text style={s.secondaryText}>{p.actions.secondary.label}</Text>
            </Pressable>
          )}
        </View>
      </View>
    </View>
  );
}

const TRACK = 535;
const grams = (n: number) => `${n.toLocaleString('en-IN')} g`;

/** Empty to the drone limit (or past the expected weight), with the accepted band and the reading. */
function WeightBar({ measuredG, expectedG, toleranceG, limitG }: Scale) {
  const max = limitG ?? Math.max(expectedG, measuredG ?? 0, 1) * 1.4;
  const x = (g: number) => (Math.min(g, max) / max) * TRACK;
  const band = Math.max(8, x(expectedG + toleranceG) - x(expectedG - toleranceG));
  const mid = x(expectedG);
  const at = measuredG === null ? null : x(measuredG);
  const wrong = measuredG !== null && Math.abs(measuredG - expectedG) > toleranceG;
  return (
    <View style={s.bar}>
      <Svg width={582} height={46}>
        <Rect x={1} y={14} width={TRACK} height={14} rx={7} fill={c.surface} stroke={c.ink} strokeWidth={2} />
        {at !== null && <Rect x={4} y={17} width={Math.max(0, (wrong && at > mid ? mid : at) - 4)} height={8} rx={4} fill={c.ink} />}
        {wrong && at !== null && at > mid && <Rect x={mid + band / 2} y={16} width={Math.max(0, at - mid - band / 2)} height={10} fill="#C62F3A" />}
        <Rect x={mid - band / 2} y={8} width={band} height={26} fill={c.success} stroke={c.surface} strokeWidth={2} />
        {at !== null && wrong && <Line x1={at} y1={2} x2={at} y2={44} stroke="#C62F3A" strokeWidth={5} strokeLinecap="round" />}
        {limitG !== undefined && <Line x1={TRACK} y1={3} x2={TRACK} y2={39} stroke={c.ink} strokeWidth={5} />}
      </Svg>
      <Text style={[s.should2, { left: Math.max(0, Math.min(mid - 90, TRACK - 320)) }]}>Should be {grams(expectedG)}{'\n'}give or take {grams(toleranceG)}</Text>
      {limitG !== undefined && <Text style={s.limit}>{grams(limitG)}{'\n'}drone limit</Text>}
    </View>
  );
}

export const StripsArt = () => <Scene xml={scenes.strips} width={60} height={60} />;
export const SachetsArt = () => <Scene xml={scenes.sachets} width={60} height={60} />;
export const GelArt = () => <Scene xml={scenes.gel} width={36} height={60} />;
export const SyrupArt = () => <Scene xml={scenes.syrup} width={132} height={132} />;
export const DroneReady = ({ time, note }: { time: string; note: string }) => (
  <View style={s.drone}>
    <Scene xml={scenes.drone} width={150} height={105} />
    <View style={s.droneText}>
      <Text style={s.time}>{time}</Text>
      <Text style={s.timeNote}>{note}</Text>
    </View>
  </View>
);
// The open lid rises above the drawing's own box, so the viewBox is opened upwards.
const scaleXml = scenes.scale.replace('height="500" viewBox="0 0 570 500"', 'height="540" viewBox="0 -40 570 540"');
export const ScaleArt = () => <Scene xml={scaleXml} width={570} height={540} />;

const text = { includeFontPadding: false, color: c.ink, fontFamily: f.regular } as const;
const nums = { ...text, fontVariant: ['tabular-nums' as const] };
const head = { ...text, fontFamily: f.heading };
const bold = { ...text, fontFamily: f.bold };

const s = StyleSheet.create({
  page: { flex: 1, flexDirection: 'row', backgroundColor: c.background },
  grow: { flex: 1 },
  left: { width: 456, paddingTop: 20, paddingBottom: 24 },
  title: { ...head, marginLeft: 24, height: 56, fontSize: 34, lineHeight: 44, letterSpacing: -0.68 },
  row: { height: 84, marginHorizontal: 24 },
  rowRule: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 1, backgroundColor: rule },
  tick: { position: 'absolute', left: 0, top: 26 },
  box: { width: 22, height: 22, margin: 1, borderRadius: 6, borderWidth: 2, borderColor: c.muted },
  art: { position: 'absolute', left: 40, top: 12, width: 60, alignItems: 'center' },
  name: { ...bold, position: 'absolute', left: 112, top: 16, right: 56, fontSize: 19, lineHeight: 26 },
  detail: { ...nums, position: 'absolute', left: 112, top: 42, right: 56, color: c.muted, fontSize: 17, lineHeight: 24 },
  shelf: { ...head, position: 'absolute', right: 0, top: 22, color: c.muted, fontSize: 26, lineHeight: 40, letterSpacing: -0.52 },
  recount: { height: 176, backgroundColor: bad.ground },
  bigArt: { position: 'absolute', left: 12, top: 16 },
  again: { ...bold, position: 'absolute', left: 152, top: 24, color: bad.ink, fontSize: 17, lineHeight: 24 },
  bigName: { ...bold, position: 'absolute', left: 152, top: 50, width: 220, fontSize: 24, lineHeight: 32 },
  bigDetail: { ...text, position: 'absolute', left: 152, top: 82, width: 200, color: c.muted, fontSize: 17, lineHeight: 24 },
  should: { ...text, position: 'absolute', left: 152, top: 112, fontSize: 17, lineHeight: 24 },
  count: { ...head, position: 'absolute', right: 36, top: 58, fontSize: 104, lineHeight: 110 },
  status: { ...text, fontFamily: f.semibold, marginHorizontal: 24, marginTop: 8, marginBottom: 48, fontSize: 18, lineHeight: 26 },
  buttons: { flexDirection: 'row', gap: 12, marginHorizontal: 24 },
  packed: { flex: 1, height: 68, borderRadius: 18, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center' },
  packedText: { ...bold, fontSize: 19, lineHeight: 24 },
  problem: { width: 128, height: 68, borderRadius: 18, borderWidth: 2, borderColor: c.ink, backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center' },

  drone: { flexDirection: 'row', height: 112, marginTop: 28, marginLeft: 16 },
  droneText: { marginLeft: 20 },
  time: { ...head, fontVariant: ['tabular-nums'], marginTop: -4, fontSize: 44, lineHeight: 50, letterSpacing: -0.88 },
  timeNote: { ...text, marginTop: 2, color: c.muted, fontSize: 17, lineHeight: 24 },

  right: { flex: 1, paddingTop: 20, paddingBottom: 24, overflow: 'hidden' },
  headline: { ...head, fontVariant: ['tabular-nums'], marginHorizontal: 32, fontSize: 52, lineHeight: 60, letterSpacing: -1.04 },
  hint: { ...text, width: 236, marginLeft: 32, marginTop: 4, fontSize: 20, lineHeight: 28, zIndex: 1 },
  body: { flex: 1 },
  bar: { height: 92, marginHorizontal: 32, marginBottom: 9 },
  should2: { ...nums, fontFamily: f.semibold, position: 'absolute', top: 44, color: good.ink, fontSize: 17, lineHeight: 24 },
  limit: { ...nums, position: 'absolute', top: 44, left: TRACK - 144, width: 144, textAlign: 'right', fontSize: 17, lineHeight: 24 },
  primary: { flex: 1, height: 68, borderRadius: 18, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center', marginLeft: 8 },
  primaryText: { ...bold, fontSize: 20, lineHeight: 25 },
  secondary: { width: 164, height: 68, borderRadius: 18, borderWidth: 2, borderColor: c.ink, alignItems: 'center', justifyContent: 'center' },
  secondaryText: { ...bold, fontSize: 18, lineHeight: 22 },
});
