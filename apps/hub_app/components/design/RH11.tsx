// RH-11 pharmacist review (tablet). Sizes and colours are the design's. Only the pharmacist approves.
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { theme } from '@skydrop/ui-native';

const c = theme.colors;
const f = theme.fonts;
// Grounds and inks of the design; no tokens for them.
const urgent = '#A3222D';
const open = '#FFF0D3';
const rule = '#D9D0BF';
const slate = '#4A5568';

export interface RxLine {
  name: string;
  qty: string;
  confidence: number;
  onEdit?: () => void;
  generic?: { label: string; bold?: string; on: boolean; onToggle: () => void };
  /** The line the pharmacist still has to settle. */
  question?: {
    crop: ReactNode;
    guess: string;
    confirm?: { label: string; onPress: () => void };
    other: () => void;
  };
  /** The editor for this line, when open. */
  editor?: ReactNode;
}

export function HubRxReview(p: {
  photo: ReactNode;
  tools?: { onOut: () => void; onIn: () => void; onTurn: () => void };
  code: string;
  phone?: string;
  onBack: () => void;
  notes?: ReactNode;
  lines: RxLine[];
  extra?: ReactNode;
  who: ReactNode;
  status: string;
  approve: { label: string; disabled: boolean; onPress: () => void };
  onAsk: () => void;
  onReject: () => void;
}) {
  return (
    <View style={s.page}>
      <View style={s.left}>
        {p.photo}
        {p.tools && (
          <View style={s.tools}>
            <Tool label="Zoom out" d="M5 12h14" onPress={p.tools.onOut} />
            <Tool label="Zoom in" d="M5 12h14M12 5v14" onPress={p.tools.onIn} />
            <Tool label="Turn" d="M4 4v6h6M4.5 10a8 8 0 1 1-.3 4" onPress={p.tools.onTurn} />
          </View>
        )}
      </View>
      <View style={s.right}>
        <View style={s.head}>
          <Pressable accessibilityRole="button" accessibilityLabel="Back to the queue" onPress={p.onBack} style={s.back}>
            <Svg width={32} height={32} viewBox="0 0 24 24" fill="none" stroke={c.ink} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round"><Path d="M15 5l-7 7 7 7" /></Svg>
          </Pressable>
          <Text accessibilityRole="header" numberOfLines={1} style={s.code}>{p.code}</Text>
          {!!p.phone && <Text numberOfLines={1} style={s.phone}>{p.phone}</Text>}
        </View>
        <Text style={s.ai}>Read by AI. A suggestion only.</Text>
        <ScrollView style={{ flex: 1 }} keyboardShouldPersistTaps="handled">
          {p.notes}
          {p.lines.map((l, i) =>
            l.question ? (
              <View key={i} style={s.ask}>
                <View style={s.askHead}>
                  <Text style={[s.no, { color: c.ink }]}>{i + 1}</Text>
                  <Text accessibilityRole="header" numberOfLines={1} style={s.askTitle}>What does line {i + 1} say?</Text>
                  <Text style={s.askSure}>{l.confidence}% sure</Text>
                </View>
                <View style={s.crop}>{l.question.crop}</View>
                <Text style={s.guess}>{l.question.guess}</Text>
                <View style={s.choices}>
                  {l.question.confirm && (
                    <Pressable accessibilityRole="button" onPress={l.question.confirm.onPress} style={s.choice}>
                      <Text numberOfLines={1} style={s.choiceText}>{l.question.confirm.label}</Text>
                    </Pressable>
                  )}
                  <Pressable accessibilityRole="button" onPress={l.question.other} style={s.choice}>
                    <Svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke={c.ink} strokeWidth={2.2} strokeLinecap="round"><Circle cx={11} cy={11} r={7} /><Path d="M20 20l-4-4" /></Svg>
                    <Text style={s.choiceText}>Another medicine</Text>
                  </Pressable>
                </View>
                {l.editor}
              </View>
            ) : (
              <View key={i} style={[s.line, { paddingBottom: l.generic ? 7 : 12 }]}>
                {!p.lines[i - 1]?.question && <View style={s.sep} />}
                <View style={s.lineTop}>
                  <Text style={s.no}>{i + 1}</Text>
                  <View style={{ flex: 1 }}>
                    <Text numberOfLines={1} style={s.name}>{l.name}</Text>
                    <View style={s.qtyRow}>
                      <Text numberOfLines={1} style={s.qty}>{l.qty}</Text>
                      <View style={s.track}><View style={[s.fill, { width: `${l.confidence}%` }]} /></View>
                      <Text style={s.pct}>{l.confidence}%</Text>
                    </View>
                  </View>
                  {l.onEdit && (
                    <Pressable accessibilityRole="button" accessibilityLabel={`Edit line ${i + 1}`} onPress={l.onEdit} style={s.edit}>
                      <Text style={s.editText}>Edit</Text>
                    </Pressable>
                  )}
                </View>
                {l.generic && (
                  <Pressable accessibilityRole="switch" accessibilityState={{ checked: l.generic.on }} onPress={l.generic.onToggle} style={s.generic}>
                    <View style={[s.switch, l.generic.on && { backgroundColor: '#0B7A5A' }]}><View style={[s.knob, l.generic.on && { left: 24 }]} /></View>
                    <Text style={s.genericText}>{l.generic.label}{!!l.generic.bold && <Text style={{ fontFamily: f.bold }}> {l.generic.bold}</Text>}</Text>
                  </Pressable>
                )}
                {l.editor}
              </View>
            ),
          )}
          {p.extra}
        </ScrollView>
        <View style={s.foot}>
          <View style={s.signed}>
            <View style={{ flex: 1 }}>{p.who}</View>
            <Text accessibilityRole="alert" style={s.status}>{p.status}</Text>
          </View>
          <View style={s.actions}>
            <Pressable accessibilityRole="button" accessibilityState={{ disabled: p.approve.disabled }} disabled={p.approve.disabled} onPress={p.approve.onPress} style={[s.approve, p.approve.disabled && { backgroundColor: '#EAE2D4' }]}>
              <Text style={[s.approveText, p.approve.disabled && { color: '#5B6472' }]}>{p.approve.label}</Text>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={p.onAsk} style={s.askButton}><Text style={s.askText}>Ask customer</Text></Pressable>
            <Pressable accessibilityRole="button" onPress={p.onReject} style={s.reject}><Text style={s.rejectText}>Reject</Text></Pressable>
          </View>
        </View>
      </View>
    </View>
  );
}

const Tool = ({ label, d, onPress }: { label: string; d: string; onPress: () => void }) => (
  <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={s.tool}>
    <Svg width={30} height={30} viewBox="0 0 24 24" fill="none" stroke={c.surface} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round"><Path d={d} /></Svg>
  </Pressable>
);

const text = { includeFontPadding: false, color: c.ink, fontFamily: f.regular } as const;
const nums = { ...text, fontVariant: ['tabular-nums' as const] };
const head = { ...text, fontFamily: f.heading };
const bold = { ...text, fontFamily: f.bold };

const s = StyleSheet.create({
  page: { flex: 1, flexDirection: 'row', backgroundColor: c.background },
  left: { width: 500, backgroundColor: '#6E573C', overflow: 'hidden' },
  tools: { position: 'absolute', left: 24, top: 754, flexDirection: 'row', gap: 12 },
  tool: { width: 64, height: 64, borderRadius: 16, backgroundColor: c.ink, alignItems: 'center', justifyContent: 'center' },
  right: { flex: 1 },
  head: { flexDirection: 'row', alignItems: 'center', height: 68, paddingTop: 12, paddingLeft: 8 },
  back: { width: 56, height: 56, alignItems: 'center', justifyContent: 'center', marginRight: 4 },
  code: { ...head, fontSize: 34, lineHeight: 44, letterSpacing: -0.68 },
  phone: { ...nums, marginLeft: 18, marginTop: 4, color: slate, fontSize: 18, lineHeight: 28 },
  ai: { ...text, fontFamily: f.semibold, marginLeft: 32, height: 36, fontSize: 18, lineHeight: 26 },
  line: { paddingHorizontal: 32 },
  sep: { height: 1, backgroundColor: rule },
  lineTop: { flexDirection: 'row', minHeight: 65, paddingTop: 10 },
  no: { ...nums, fontFamily: f.heading, width: 32, marginTop: 3, color: slate, fontSize: 22, lineHeight: 30 },
  name: { ...bold, fontSize: 20, lineHeight: 28 },
  qtyRow: { flexDirection: 'row', alignItems: 'center', marginTop: 2 },
  qty: { ...nums, width: 190, fontSize: 17, lineHeight: 24 },
  track: { width: 120, height: 10, borderRadius: 5, backgroundColor: '#E2DACB', overflow: 'hidden' },
  fill: { height: 10, borderRadius: 5, backgroundColor: slate },
  pct: { ...nums, fontFamily: f.semibold, marginLeft: 12, color: slate, fontSize: 17, lineHeight: 24 },
  edit: { width: 100, height: 56, alignItems: 'center', justifyContent: 'center' },
  editText: { ...bold, fontSize: 17, lineHeight: 21, textDecorationLine: 'underline' },
  generic: { flexDirection: 'row', alignItems: 'center', gap: 12, height: 56, marginLeft: 32, marginTop: -3 },
  switch: { width: 52, height: 32, borderRadius: 16, backgroundColor: '#7A8494' },
  knob: { position: 'absolute', left: 4, top: 4, width: 24, height: 24, borderRadius: 12, backgroundColor: c.surface },
  genericText: { ...nums, fontSize: 17 },
  ask: { backgroundColor: open, paddingHorizontal: 32, paddingTop: 12, paddingBottom: 20 },
  askHead: { flexDirection: 'row', alignItems: 'center', height: 32 },
  askTitle: { ...head, flex: 1, fontSize: 26, lineHeight: 32, letterSpacing: -0.52 },
  askSure: { ...nums, fontFamily: f.bold, color: urgent, fontSize: 20, lineHeight: 28 },
  crop: { height: 84, marginTop: 10, borderRadius: 8, overflow: 'hidden' },
  guess: { ...nums, marginTop: 6, fontSize: 17, lineHeight: 24 },
  choices: { flexDirection: 'row', gap: 12, marginTop: 14 },
  choice: { flex: 1, height: 72, borderRadius: 18, borderWidth: 2, borderColor: c.ink, backgroundColor: c.surface, flexDirection: 'row', gap: 10, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 },
  choiceText: { ...bold, fontSize: 19, lineHeight: 24 },
  foot: { marginHorizontal: 32, marginRight: 24, borderTopWidth: 2, borderColor: c.ink, paddingTop: 14, paddingBottom: 24 },
  signed: { flexDirection: 'row', alignItems: 'center', minHeight: 26, gap: 12 },
  status: { ...nums, fontFamily: f.semibold, color: urgent, fontSize: 18, lineHeight: 26 },
  actions: { flexDirection: 'row', gap: 12, marginTop: 24 },
  approve: { flex: 196, height: 80, borderRadius: 18, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center' },
  approveText: { ...bold, fontSize: 20, lineHeight: 25 },
  askButton: { flex: 180, height: 80, borderRadius: 18, borderWidth: 2, borderColor: c.ink, backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center' },
  askText: { ...bold, fontSize: 18, lineHeight: 22 },
  reject: { flex: 134, height: 80, borderRadius: 18, borderWidth: 2, borderColor: '#C62F3A', backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center' },
  rejectText: { ...bold, color: urgent, fontSize: 19, lineHeight: 24 },
});
