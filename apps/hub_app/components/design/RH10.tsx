// RH-10 prescription queue (tablet). Sizes and colours are the design's.
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { theme } from '@skydrop/ui-native';
import { Scene } from '@skydrop/ui-native/src/art';
import { scenes } from './scenes-rh10';

const c = theme.colors;
const f = theme.fonts;
// Inks of the design; no tokens for them.
const amber = '#8A5300';
const green = '#0B7A5A';
const blocked = { fill: '#C62F3A', ink: '#A3222D' };
const rule = '#D9D0BF';

export interface QueueRow {
  id: string;
  sub: string;
  thumb: ReactNode;
  confidence?: number;
  blocked?: boolean;
  onOpen?: () => void;
}

export function HubRxQueue(p: {
  photo: ReactNode;
  first?: { code: string; sub: string; sure: string; rest: string; onCheck: () => void };
  title: string;
  who: string;
  rows: QueueRow[];
  waiting?: { id: string; note: string; onOpen: () => void }[];
  done: { count: number; line: string; action: string; onPress: () => void };
}) {
  return (
    <View style={s.page}>
      <View style={s.left}>
        {p.photo}
        {p.first && (
          <View style={s.dark}>
            <Text style={s.firstLabel}>Check this one first</Text>
            <Text accessibilityRole="header" numberOfLines={1} style={s.code}>{p.first.code}</Text>
            <Text numberOfLines={1} style={s.firstSub}>{p.first.sub}</Text>
            <Text numberOfLines={1} style={[s.firstSub, { marginTop: 10 }]}><Text style={{ fontFamily: f.bold }}>{p.first.sure}</Text> {p.first.rest}</Text>
            <Pressable accessibilityRole="button" onPress={p.first.onCheck} style={s.check}>
              <Text style={s.checkText}>Check {p.first.code}</Text>
            </Pressable>
          </View>
        )}
      </View>
      <View style={s.right}>
        <View style={s.head}>
          <Text accessibilityRole="header" style={s.title}>{p.title}</Text>
          <Text style={s.reads}>The AI reads. You decide.</Text>
          <Text style={s.nothing}>Nothing is packed before you approve.</Text>
          <View style={s.portrait}><View style={{ margin: 2 }}><Scene xml={scenes.pharmacist} width={122} height={128.8} /></View></View>
          <Text numberOfLines={1} style={s.who}>{p.who}</Text>
        </View>
        <View style={s.thick} />
        <ScrollView>
          {p.rows.map((r, i) => (
            <View key={r.id} style={[s.row, i > 0 && { borderTopWidth: 1, borderColor: rule }]}>
              <View style={s.thumb}>{r.thumb}</View>
              <View style={s.rowText}>
                <Text numberOfLines={1} style={s.rowCode}>{r.id}</Text>
                <Text numberOfLines={1} style={s.rowSub}>{r.sub}</Text>
                {r.blocked ? (
                  <View style={s.sureRow}>
                    <Svg width={26} height={26} viewBox="0 0 26 26"><Circle cx={13} cy={13} r={11} fill="none" stroke={blocked.fill} strokeWidth={3.5} /><Path d="M5.5 20.5L20.5 5.5" stroke={blocked.fill} strokeWidth={3.5} /></Svg>
                    <Text style={s.blocked}>Schedule X. Cannot be sold</Text>
                  </View>
                ) : r.confidence !== undefined && (
                  <View style={s.sureRow}>
                    <View style={s.track}><View style={[s.fill, { width: `${r.confidence}%` }]} /></View>
                    <Text style={s.sure}>{r.confidence}% sure</Text>
                  </View>
                )}
              </View>
              {r.onOpen && <Open onPress={r.onOpen} label={r.id} />}
            </View>
          ))}
          {!!p.waiting?.length && (
            <View style={s.waiting}>
              <Text accessibilityRole="header" style={s.waitingTitle}>Waiting for the customer</Text>
              {p.waiting.map((w) => (
                <View key={w.id} style={s.waitRow}>
                  <Text style={s.waitCode}>{w.id}</Text>
                  <Text numberOfLines={1} style={s.waitNote}>{w.note}</Text>
                  <Open onPress={w.onOpen} label={w.id} top={-10} />
                </View>
              ))}
            </View>
          )}
          <View style={s.done}>
            <Text style={s.doneCount}>{p.done.count}</Text>
            <Text style={s.doneLine}>{p.done.line}</Text>
            <Pressable accessibilityRole="button" onPress={p.done.onPress} style={s.list}><Text style={s.listText}>{p.done.action}</Text></Pressable>
          </View>
        </ScrollView>
        <Text style={s.foot}>Lowest certainty comes first. Synthetic data.</Text>
      </View>
    </View>
  );
}

const Open = ({ onPress, label, top }: { onPress: () => void; label: string; top?: number }) => (
  <Pressable accessibilityRole="button" accessibilityLabel={`Open ${label}`} onPress={onPress} style={[s.open, top !== undefined && { marginTop: top }]}><Text style={s.openText}>Open</Text></Pressable>
);

const text = { includeFontPadding: false, color: c.ink, fontFamily: f.regular } as const;
const nums = { ...text, fontVariant: ['tabular-nums' as const] };
const head = { ...text, fontFamily: f.heading };
const bold = { ...text, fontFamily: f.bold };

const s = StyleSheet.create({
  page: { flex: 1, flexDirection: 'row', backgroundColor: c.background },
  left: { width: 496, backgroundColor: '#6E573C', overflow: 'hidden' },
  dark: { position: 'absolute', left: 0, right: 0, top: 512, bottom: 0, backgroundColor: c.ink, paddingHorizontal: 24, paddingTop: 20 },
  firstLabel: { ...text, fontFamily: f.semibold, color: '#E8EEF7', fontSize: 18, lineHeight: 26 },
  code: { ...head, color: c.surface, fontSize: 44, lineHeight: 52, letterSpacing: -0.88 },
  firstSub: { ...text, color: c.surface, fontSize: 18, lineHeight: 26, marginTop: 6 },
  check: { position: 'absolute', left: 24, right: 24, top: 206, height: 88, borderRadius: 22, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center' },
  checkText: { ...bold, fontSize: 24, lineHeight: 30 },
  right: { flex: 1, paddingLeft: 32, paddingRight: 24 },
  head: { height: 176, paddingTop: 20 },
  title: { ...head, fontSize: 44, lineHeight: 52, letterSpacing: -0.88 },
  reads: { ...text, fontSize: 20, lineHeight: 28, marginTop: 6 },
  nothing: { ...text, color: c.muted, fontSize: 17, lineHeight: 24, marginTop: 2 },
  portrait: { position: 'absolute', right: 0, top: 20, width: 124, height: 132, borderRadius: 12, overflow: 'hidden', backgroundColor: '#DDEBE3' },
  who: { ...text, fontFamily: f.semibold, position: 'absolute', right: 0, top: 158, fontSize: 16, lineHeight: 24 },
  thick: { height: 2, marginTop: 20, backgroundColor: c.ink },
  row: { height: 174, flexDirection: 'row', paddingTop: 20 },
  thumb: { width: 104, height: 132, borderRadius: 8, overflow: 'hidden', backgroundColor: rule, alignItems: 'center', justifyContent: 'center' },
  rowText: { flex: 1, marginLeft: 24 },
  rowCode: { ...bold, fontSize: 24, lineHeight: 32 },
  rowSub: { ...nums, color: c.muted, fontSize: 17, lineHeight: 24, marginTop: 2 },
  sureRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 10, minHeight: 26 },
  track: { width: 130, height: 10, borderRadius: 5, backgroundColor: '#E2DACB', overflow: 'hidden', marginRight: 2 },
  fill: { height: 10, borderRadius: 5, backgroundColor: amber },
  sure: { ...nums, fontFamily: f.semibold, fontSize: 17, lineHeight: 24 },
  blocked: { ...bold, color: blocked.ink, fontSize: 17, lineHeight: 24 },
  open: { width: 104, height: 60, marginTop: 28, borderRadius: 16, borderWidth: 2, borderColor: c.ink, backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center' },
  openText: { ...bold, fontSize: 18, lineHeight: 22 },
  waiting: { marginTop: 2, borderTopWidth: 2, borderColor: c.ink, paddingTop: 16, borderBottomWidth: 1, borderBottomColor: rule, paddingBottom: 20 },
  waitingTitle: { ...head, fontSize: 20, lineHeight: 28, letterSpacing: -0.4 },
  waitRow: { flexDirection: 'row', height: 60, marginBottom: 2 },
  waitCode: { ...bold, width: 128, marginTop: 8, fontSize: 20, lineHeight: 28 },
  waitNote: { ...nums, flex: 1, marginTop: 8, fontSize: 18, lineHeight: 28 },
  done: { flexDirection: 'row', height: 88, paddingTop: 20 },
  doneCount: { ...nums, fontFamily: f.heading, color: green, minWidth: 80, fontSize: 56, lineHeight: 64, letterSpacing: -1.12 },
  doneLine: { ...nums, flex: 1, marginTop: 8, fontSize: 18, lineHeight: 26 },
  list: { width: 204, height: 64, alignItems: 'center', justifyContent: 'center' },
  listText: { ...bold, fontSize: 18, lineHeight: 22, textDecorationLine: 'underline' },
  foot: { ...text, position: 'absolute', left: 32, top: 776, color: c.muted, fontSize: 16, lineHeight: 24 },
});
