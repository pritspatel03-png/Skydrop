// S9x-04 SOS for verified hospital staff: one sentence to send, and the trip. Sizes and colours are the design's.
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { theme } from '@skydrop/ui-native';
import { Icon, Scene } from '@skydrop/ui-native/src/art';
import { scenes } from './scenes-s9x04';

const c = theme.colors;
const f = theme.fonts;
// The sky behind the two hospitals; no token for it.
const sky = '#E7EDF4';

/** lead: plain words that must stay on the same line as the phrase that follows. */
export interface Phrase { text: string; lead?: string; onPress?: () => void }

/** One flowing sentence; a phrase with onPress is underlined and tappable, and may wrap across lines. */
export function Sentence({ parts }: { parts: Phrase[] }) {
  return (
    <View style={s.sentence}>
      {parts.map((part, i) => {
        const words = part.text.split(' ');
        return words.map((word, j) => {
          const last = j === words.length - 1;
          const inner = <Text style={[s.word, !part.onPress && s.join]}>{word + (part.onPress && !last ? ' ' : '')}</Text>;
          const space = last ? s.gap : undefined;
          const token = part.onPress ? (
            <Pressable key={`${i}-${j}`} onPress={part.onPress} accessible={j === 0} accessibilityRole="button" accessibilityLabel={part.text} style={[s.token, s.under, space]}>
              {inner}
            </Pressable>
          ) : (
            <View key={`${i}-${j}`} style={[s.token, s.gap]}>{inner}</View>
          );
          if (j > 0 || !part.lead) return token;
          return (
            <View key={`${i}-lead`} style={s.glued}>
              {part.lead.split(' ').map((w, _, all) => <View key={w} style={[s.token, all.length > 1 ? s.leadGap : s.gap]}><Text style={[s.word, s.join]}>{w}</Text></View>)}
              {token}
            </View>
          );
        });
      })}
    </View>
  );
}

export function HospitalRequest(p: {
  name: string;
  verified: string;
  call: { label: string; onPress: () => void };
  parts: Phrase[];
  from: string;
  to: string;
  estimate?: { label: string; value: string };
  reference: { label: string; value: string; edit: string; onEdit: () => void };
  extra?: ReactNode;
  send: { label: string; disabled?: boolean; onPress: () => void };
}) {
  return (
    <ScrollView style={s.page} contentContainerStyle={s.grow} keyboardShouldPersistTaps="handled">
      <View style={s.head}>
        <Text style={[s.org, s.flex]}>
          <Text style={s.orgName}>{p.name}</Text>
          <Text style={s.verified}>{p.verified}</Text>
        </Text>
        <Pressable accessibilityRole="button" onPress={p.call.onPress} style={s.callLink}>
          <Icon name="call" size={20} />
          <Text style={s.callText}>{p.call.label}</Text>
        </Pressable>
      </View>
      <Sentence parts={p.parts} />
      {p.extra}
      <View style={s.flex} />
      <View style={s.sites}>
        <View style={s.abs}><Scene xml={scenes.sites} width={390} height={222} /></View>
        <View style={s.riverside}><Scene xml={scenes.riverside} width={140} height={163} /></View>
        <View style={s.lakeview}><Scene xml={scenes.lakeview} width={140} height={166.8} /></View>
        <View style={s.abs}><Scene xml={scenes.link} width={390} height={222} /></View>
        <Text numberOfLines={1} style={[s.siteName, s.siteFrom]}>{p.from}</Text>
        <Text numberOfLines={1} style={[s.siteName, s.siteTo]}>{p.to}</Text>
      </View>
      <View style={s.facts}>
        {p.estimate && (
          <View style={s.fact}>
            <Text style={s.factLabel}>{p.estimate.label}</Text>
            <Text style={s.factValue}>{p.estimate.value}</Text>
          </View>
        )}
        <View style={s.flex}>
          <Text style={s.factLabel}>{p.reference.label}</Text>
          <Text style={s.factValue}>{p.reference.value}</Text>
        </View>
        <Pressable accessibilityRole="button" onPress={p.reference.onEdit} style={s.edit}>
          <Text style={s.editText}>{p.reference.edit}</Text>
        </Pressable>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: !!p.send.disabled }}
        disabled={p.send.disabled}
        onPress={p.send.onPress}
        style={[s.send, p.send.disabled && s.off]}
      >
        <Text style={s.sendText}>{p.send.label}</Text>
      </Pressable>
    </ScrollView>
  );
}

/** The tracking sample from the design: estimate, what is carried, the trip and two calls. */
export function HospitalTracking(p: {
  other: { label: string; onPress: () => void };
  cancel: { label: string; onPress: () => void };
  label: string;
  estimate: string;
  carrying: string;
  map: ReactNode;
  follows: string;
  owner: string;
  calls: { label: string; onPress: () => void }[];
}) {
  return (
    <View style={s.page}>
      <ScrollView contentContainerStyle={s.grow}>
        <View style={s.top}>
          <Pressable accessibilityRole="button" onPress={p.other.onPress} style={s.topButton}>
            <Icon name="down" />
            <Text style={s.topText}>{p.other.label}</Text>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={p.cancel.onPress} style={s.topButton}>
            <Text style={[s.topText, s.underline]}>{p.cancel.label}</Text>
          </Pressable>
        </View>
        <Text style={s.estimateLabel}>{p.label}</Text>
        <Text accessibilityRole="header" style={s.estimate}>{p.estimate}</Text>
        <Text style={s.carrying}>{p.carrying}</Text>
        {p.map}
        <Text style={s.follows}>{p.follows}</Text>
        <Text style={s.owner}>{p.owner}</Text>
      </ScrollView>
      <View style={s.calls}>
        {p.calls.map((call) => (
          <Pressable key={call.label} accessibilityRole="button" onPress={call.onPress} style={s.outline}>
            <Icon name="call" size={20} />
            <Text style={s.outlineText}>{call.label}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

export function TripMap({ from, handed, drone, carries, rider, to, signs }: Record<'from' | 'handed' | 'drone' | 'carries' | 'rider' | 'to' | 'signs', string>) {
  return (
    <View style={s.map}>
      <View style={s.abs}><Scene xml={scenes.track} width={390} height={406} /></View>
      <Text style={[s.mapTitle, s.mapFrom]}>{from}</Text>
      <View style={s.handed}>
        <Icon name="check" size={20} color={c.success} />
        <Text style={s.handedText}>{handed}</Text>
      </View>
      <Text style={s.droneText}>
        <Text style={s.droneName}>{drone}</Text>
        {'\n' + carries}
      </Text>
      <Text style={s.riderText}>{rider}</Text>
      <Text style={[s.mapTitle, s.mapTo]}>{to}</Text>
      <Text style={s.signs}>{signs}</Text>
    </View>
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
  flex: { flex: 1 },
  abs: { position: 'absolute', left: 0, top: 0 },
  head: { flexDirection: 'row', alignItems: 'center', minHeight: 48, marginTop: 12, marginHorizontal: 20 },
  org: { ...text, fontSize: 16 },
  orgName: { fontFamily: f.bold },
  verified: { color: c.muted },
  callLink: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 48 },
  callText: { ...semibold, fontSize: 16 },

  sentence: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-start', marginTop: 10, marginLeft: 20, marginRight: 14, rowGap: 6.5 },
  token: { height: 39.5, justifyContent: 'center' },
  under: { borderBottomWidth: 3, borderColor: c.primary },
  gap: { marginRight: 6 },
  leadGap: { marginRight: 4 },
  glued: { flexDirection: 'row' },
  word: { ...display, fontSize: 26, letterSpacing: -0.26 },
  join: { fontFamily: f.semibold, color: c.muted },

  sites: { height: 222, backgroundColor: sky },
  riverside: { position: 'absolute', left: 20, top: 24 },
  lakeview: { position: 'absolute', left: 234, top: 30 },
  siteName: { ...semibold, position: 'absolute', top: 190, width: 150, fontSize: 16, lineHeight: 24 },
  siteFrom: { left: 20 },
  siteTo: { right: 20, textAlign: 'right' },
  facts: { flexDirection: 'row', alignItems: 'center', marginTop: 12, marginHorizontal: 20, height: 52 },
  fact: { width: 186 },
  factLabel: { ...text, color: c.muted, fontSize: 16, lineHeight: 22 },
  factValue: { ...display, fontSize: 24, lineHeight: 30, letterSpacing: -0.48 },
  edit: { position: 'absolute', right: 0, top: 5, minWidth: 56, height: 48, alignItems: 'flex-end', justifyContent: 'center' },
  editText: { ...semibold, color: c.primary, fontSize: 16 },
  send: { height: 72, marginTop: 12, marginBottom: 12, marginHorizontal: 20, borderRadius: 20, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center' },
  sendText: { ...bold, fontSize: 22 },
  off: { opacity: 0.5 },

  top: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4, paddingHorizontal: 12 },
  topButton: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 48, paddingHorizontal: 8 },
  topText: { ...semibold, fontSize: 16 },
  underline: { textDecorationLine: 'underline' },
  estimateLabel: { ...text, color: c.muted, fontSize: 16, lineHeight: 24, marginTop: 4, marginHorizontal: 20 },
  estimate: { ...display, fontSize: 52, lineHeight: 56, letterSpacing: -1.82, marginHorizontal: 20 },
  carrying: { ...nums, fontSize: 16, lineHeight: 24, marginTop: 6, marginHorizontal: 20 },
  map: { height: 406, marginTop: 10, overflow: 'hidden' },
  mapTitle: { ...bold, position: 'absolute', fontSize: 18, lineHeight: 24 },
  mapFrom: { left: 20, top: 16, width: 220 },
  handed: { position: 'absolute', left: 20, top: 42, flexDirection: 'row', alignItems: 'center', gap: 6 },
  handedText: { ...semibold, color: c.success, fontSize: 16, lineHeight: 24 },
  droneText: { ...text, position: 'absolute', right: 222, top: 164, textAlign: 'right', fontSize: 15, lineHeight: 20 },
  droneName: { fontFamily: f.bold },
  riderText: { ...semibold, position: 'absolute', left: 344, top: 238, fontSize: 15, lineHeight: 24 },
  mapTo: { left: 170, top: 346, width: 210 },
  signs: { ...text, position: 'absolute', left: 170, top: 370, width: 215, fontSize: 15, lineHeight: 24 },
  follows: { ...text, fontSize: 16, lineHeight: 23, marginTop: 14, marginHorizontal: 20 },
  owner: { ...nums, color: c.muted, fontSize: 16, lineHeight: 23, marginTop: 14, marginHorizontal: 20 },
  calls: { flexDirection: 'row', gap: 16, paddingHorizontal: 20, paddingTop: 4, paddingBottom: 24 },
  outline: { flex: 1, height: 64, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, borderRadius: 20, borderWidth: 2, borderColor: c.ink, backgroundColor: c.surface },
  outlineText: { ...bold, fontSize: 18 },
});
