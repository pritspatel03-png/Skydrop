// RH-03 reject an order: the reason on the left, what happens next on the right. Sizes are the design's.
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { theme } from '@skydrop/ui-native';
import { Scene } from '@skydrop/ui-native/src/art';
import { scenes } from './scenes-rh03';

const c = theme.colors;
const f = theme.fonts;
// Panel ground, dividers and field border in the design; no tokens for them.
const sand = '#F0E7D8';
const rule = '#E6DFD3';
const sandRule = '#D2C4AB';
const field = '#8A93A1';
const urgent = '#A3222D';

export interface Reason<K extends string> {
  key: K;
  label: string;
  sub?: string;
}

export function RejectView<K extends string>(p: {
  title: string;
  reasons: Reason<K>[];
  selected: K | null;
  onSelect: (key: K) => void;
  note: string;
  onNote: (text: string) => void;
  keep: () => void;
  confirm: { label: string; disabled?: boolean; onPress: () => void };
  /** The right panel above the confirm button. */
  children: ReactNode;
}) {
  return (
    <View style={s.backdrop}>
      <View accessibilityViewIsModal style={s.card}>
        <ScrollView style={s.left} contentContainerStyle={s.grow} keyboardShouldPersistTaps="handled">
          <Text accessibilityRole="header" style={s.title}>{p.title}</Text>
          <View accessibilityRole="radiogroup">
            {p.reasons.map((r, i) => {
              const on = r.key === p.selected;
              return (
                <Pressable key={r.key} accessibilityRole="radio" accessibilityState={{ checked: on }} onPress={() => p.onSelect(r.key)} style={[s.reason, i === 0 && s.firstReason, on && s.reasonOn]}>
                  <View style={[s.radio, on && { borderColor: c.surface }]}>{on && <View style={s.radioDot} />}</View>
                  <View style={s.reasonText}>
                    <Text style={[s.reasonName, on && { color: c.surface }, i === 0 && { fontSize: 23 }]}>{r.label}</Text>
                    {r.sub ? <Text style={[s.reasonSub, on && { color: '#E8EEF7' }]}>{r.sub}</Text> : null}
                  </View>
                  {i > 0 && i < p.reasons.length - 1 && !on && <View style={s.reasonRule} />}
                </Pressable>
              );
            })}
          </View>
          <Text style={s.noteLabel}>Add a note</Text>
          <TextInput accessibilityLabel="Add a note" value={p.note} onChangeText={p.onNote} placeholder="Optional" placeholderTextColor="#5B6472" maxLength={200} style={s.note} />
          <View style={s.grow} />
          <Pressable accessibilityRole="button" onPress={p.keep} style={s.keep}>
            <Text style={s.keepText}>Keep order</Text>
          </Pressable>
        </ScrollView>
        <View style={s.right}>
          <ScrollView style={s.grow}>{p.children}</ScrollView>
          <Pressable accessibilityRole="button" accessibilityState={{ disabled: !!p.confirm.disabled }} disabled={p.confirm.disabled} onPress={p.confirm.onPress} style={[s.confirm, p.confirm.disabled && { opacity: 0.5 }]}>
            <Text style={s.confirmText}>{p.confirm.label}</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

export function ShelfCount({ shelf, free, next }: { shelf: string; free: string; next: string }) {
  return (
    <View>
      <View style={s.shelfHead}>
        <Text style={s.panelTitle}>{shelf}</Text>
        <Text style={[s.panelTitle, { color: urgent }]}>{free}</Text>
      </View>
      <View style={s.shelfArt}><Scene xml={scenes.shelf} width={352} height={80} /></View>
      <Text style={s.body}>{next}</Text>
      <View style={[s.divider, { marginTop: 17 }]} />
    </View>
  );
}

export function RefundAmount({ amount, note }: { amount: string; note: string }) {
  return (
    <View>
      <Text style={s.panelTitle}>What the customer gets</Text>
      <Text style={s.amount}>{amount}</Text>
      <Text style={[s.body, s.big]}>{note}</Text>
      <View style={[s.divider, { marginTop: 20 }]} />
    </View>
  );
}

export function GoingBack({ title, note }: { title: string; note: string }) {
  return (
    <View>
      <Text style={s.panelTitle}>{title}</Text>
      <Text style={[s.body, { marginTop: 2 }]}>{note}</Text>
      <View style={s.items}>
        {[scenes.item1, scenes.item2, scenes.item3, scenes.item4].map((xml, i) => <Scene key={i} xml={xml} width={72} height={72} />)}
      </View>
    </View>
  );
}

export function WhatHappens() {
  return (
    <View>
      <Text style={s.panelTitle}>What happens next</Text>
      <Text style={[s.body, s.big, { marginTop: 8 }]}>The customer is told and refunded. The order closes and its stock goes back to free stock.</Text>
    </View>
  );
}

const text = { includeFontPadding: false, color: c.ink, fontFamily: f.regular } as const;
const nums = { ...text, fontVariant: ['tabular-nums' as const] };
const head = { ...nums, fontFamily: f.heading };
const bold = { ...nums, fontFamily: f.bold };

const s = StyleSheet.create({
  grow: { flexGrow: 1 },
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(14,27,44,0.62)', alignItems: 'center', justifyContent: 'center', paddingLeft: 74, paddingVertical: 24 },
  card: { width: 900, maxWidth: '96%', height: 706, maxHeight: '100%', flexDirection: 'row', borderRadius: 28, overflow: 'hidden', backgroundColor: c.background, elevation: 12 },
  left: { width: 500, flexGrow: 0, flexShrink: 1 },
  title: { ...head, marginTop: 30, marginHorizontal: 32, height: 84, marginBottom: 18, fontSize: 34, lineHeight: 42, letterSpacing: -0.68 },
  reason: { height: 76, flexDirection: 'row', alignItems: 'center', gap: 22, paddingLeft: 32 },
  firstReason: { height: 92 },
  reasonOn: { backgroundColor: c.ink },
  radio: { width: 32, height: 32, borderRadius: 16, borderWidth: 3, borderColor: c.ink, alignItems: 'center', justifyContent: 'center' },
  radioDot: { width: 14, height: 14, borderRadius: 7, backgroundColor: c.surface },
  reasonText: { flex: 1, paddingRight: 16 },
  reasonName: { ...bold, fontSize: 21, lineHeight: 30 },
  reasonSub: { ...nums, color: c.muted, fontSize: 17, lineHeight: 24 },
  reasonRule: { position: 'absolute', left: 86, right: 32, bottom: 0, height: 1, backgroundColor: rule },
  noteLabel: { ...text, fontFamily: f.semibold, marginTop: 14, marginHorizontal: 32, fontSize: 18, lineHeight: 24 },
  note: { ...text, marginTop: 6, marginHorizontal: 32, height: 60, borderWidth: 2, borderColor: field, borderRadius: 14, backgroundColor: c.surface, paddingHorizontal: 18, paddingVertical: 0, fontSize: 17 },
  keep: { alignSelf: 'flex-start', width: 196, height: 68, marginLeft: 32, marginTop: 12, marginBottom: 28, borderRadius: 18, borderWidth: 2, borderColor: c.ink, backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center' },
  keepText: { ...bold, fontSize: 19, lineHeight: 24 },
  right: { flex: 1, backgroundColor: sand, paddingHorizontal: 28, paddingTop: 36, paddingBottom: 28, gap: 12 },
  shelfHead: { flexDirection: 'row', justifyContent: 'space-between' },
  panelTitle: { ...bold, fontSize: 18, lineHeight: 26 },
  shelfArt: { marginTop: 7, marginLeft: -4, marginBottom: 15 },
  body: { ...nums, fontSize: 17, lineHeight: 24 },
  big: { fontSize: 18, lineHeight: 26 },
  divider: { height: 1, backgroundColor: sandRule, marginBottom: 15 },
  amount: { ...head, marginTop: 6, marginLeft: -4, marginBottom: 4, fontSize: 76, lineHeight: 84, letterSpacing: -1.52 },
  items: { flexDirection: 'row', gap: 12, marginTop: 12, marginLeft: -6 },
  confirm: { height: 68, borderRadius: 18, backgroundColor: c.error, alignItems: 'center', justifyContent: 'center' },
  confirmText: { ...bold, color: c.surface, fontSize: 19, lineHeight: 24 },
});
