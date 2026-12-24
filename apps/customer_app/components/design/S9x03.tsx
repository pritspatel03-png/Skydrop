// S9x-03 SOS follow: waiting, on the way, cannot bring. Sizes and colours are the ones in the design.
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { theme } from '@skydrop/ui-native';
import { Icon, Scene } from '@skydrop/ui-native/src/art';
import { scenes } from './scenes-s9x03';

const c = theme.colors;
const f = theme.fonts;
// Divider, map ground and avatar ground in the design; no tokens for them.
const line = '#E6DFD3';
const ground = '#F0E7D8';
const avatarGround = '#DCE8FB';

type Action = { label: string; onPress: () => void };

function CallMain({ label, onPress, big }: Action & { big?: boolean }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={[s.call, big ? s.callBig : s.callDock]}>
      <Icon name="call" size={big ? 28 : 24} />
      <Text style={[s.callText, big && s.callTextBig]}>{label}</Text>
    </Pressable>
  );
}
function Outline({ label, onPress, style }: Action & { style?: object }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={[s.outline, style]}>
      <Text style={s.outlineText}>{label}</Text>
    </Pressable>
  );
}

/** An open request: other tabs and cancel on top, call and hub always at the bottom. */
export function FollowFrame(p: { other: Action; cancel: Action; children: ReactNode; call: Action; hub?: Action }) {
  return (
    <View style={s.page}>
      <ScrollView contentContainerStyle={s.scroll}>
        <View style={s.top}>
          <Pressable accessibilityRole="button" onPress={p.other.onPress} style={s.topButton}>
            <Icon name="down" />
            <Text style={s.topText}>{p.other.label}</Text>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={p.cancel.onPress} style={s.topButton}>
            <Text style={[s.topText, s.underline]}>{p.cancel.label}</Text>
          </Pressable>
        </View>
        {p.children}
      </ScrollView>
      <View style={s.dock}>
        <CallMain {...p.call} />
        {p.hub && <Outline {...p.hub} style={s.hub} />}
      </View>
    </View>
  );
}

export function SentHeader({ title, sub }: { title: string; sub: string }) {
  return (
    <>
      <Text accessibilityRole="header" style={s.sent}>{title}</Text>
      <Text style={s.sentSub}>{sub}</Text>
    </>
  );
}

/** The design's slack line to the hub, with nobody there yet. */
export function WaitingArt({ you, hub, dot }: { you: string; hub: string; dot?: ReactNode }) {
  return (
    <View style={s.waiting} accessible accessibilityLabel={hub}>
      <View style={s.abs}><Scene xml={scenes.waiting} width={390} height={268} /></View>
      <Text style={s.you}>{you}</Text>
      <View style={s.person}><Scene xml={scenes.person} width={132} height={132} /></View>
      <Text style={s.hubName}>{hub}</Text>
      {dot}
    </View>
  );
}

export function OwnerHeader({ title, since, updated }: { title: string; since: string; updated?: string }) {
  return (
    <View style={s.owner}>
      <View style={s.avatar}><Scene xml={scenes.avatar} width={84} height={84} /></View>
      <View style={s.flex}>
        <Text accessibilityRole="header" accessibilityLiveRegion="polite" style={s.ownerName}>{title}</Text>
        <Text style={s.since}>{since}</Text>
        {updated ? <Text style={s.updated}>{updated}</Text> : null}
      </View>
    </View>
  );
}

export function Status({ first, second, strong }: { first: string; second?: string; strong?: boolean }) {
  return (
    <View style={[s.status, !!second && { marginTop: 10 }]} accessibilityLiveRegion="polite">
      <Text style={strong ? s.statusStrong : s.statusText}>{first}</Text>
      {second ? <Text style={s.statusSecond}>{second}</Text> : null}
    </View>
  );
}

export function StayBlock({ stay, alone, note, tight }: { stay: string; alone: string; note: string; tight?: boolean }) {
  return (
    <>
      <View style={[s.rule, tight && { marginTop: 11 }]} />
      <Text style={[s.stay, tight && { marginTop: 9 }]}>{stay}</Text>
      <Text style={s.alone}>{alone}</Text>
      <Text style={s.note}>{note}</Text>
    </>
  );
}

export function CantView(p: {
  title: string;
  stay: string;
  item?: { name: string; you: string; held: string };
  why: string;
  closed: string;
  call: Action;
  hub?: Action;
  other: Action;
}) {
  return (
    <ScrollView style={s.page} contentContainerStyle={s.scroll}>
      <Text accessibilityRole="header" style={s.cant}>{p.title}</Text>
      <Text style={s.cantStay}>{p.stay}</Text>
      {p.item && (
        <View style={s.held} accessible accessibilityLabel={`${p.item.name}, ${p.item.held}`}>
          <View style={s.abs}><Scene xml={scenes.held} width={390} height={190} /></View>
          <View style={s.kit}><Scene xml={scenes.kit} width={122} height={122} /></View>
          <Text style={s.kitName}>{p.item.name}</Text>
          <Text style={s.heldText}>{p.item.held}</Text>
          <Text style={s.heldYou}>{p.item.you}</Text>
        </View>
      )}
      <Text style={s.why}>{p.why}</Text>
      <Text style={s.closed}>{p.closed}</Text>
      <CallMain {...p.call} big />
      <View style={s.pair}>
        {p.hub && <Outline {...p.hub} style={s.flex} />}
        <Outline {...p.other} style={s.flex} />
      </View>
    </ScrollView>
  );
}

const text = { includeFontPadding: false, color: c.ink, fontFamily: f.regular } as const;
const nums = { ...text, fontVariant: ['tabular-nums' as const] };
const display = { ...nums, fontFamily: f.heading };
const semibold = { ...text, fontFamily: f.semibold };
const bold = { ...text, fontFamily: f.bold };

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: c.background },
  scroll: { flexGrow: 1 },
  flex: { flex: 1 },
  abs: { position: 'absolute', left: 0, top: 0 },
  top: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4, paddingHorizontal: 12 },
  topButton: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 48, paddingHorizontal: 8 },
  topText: { ...semibold, fontSize: 16 },
  underline: { textDecorationLine: 'underline' },

  sent: { ...display, fontSize: 44, lineHeight: 50, letterSpacing: -0.88, marginTop: 12, marginHorizontal: 20 },
  sentSub: { ...nums, color: c.muted, fontSize: 16, lineHeight: 24, marginTop: 2, marginHorizontal: 20 },
  waiting: { height: 268, marginTop: 14, backgroundColor: ground },
  you: { ...semibold, position: 'absolute', left: 27, top: 82, width: 70, textAlign: 'center', fontSize: 16, lineHeight: 22 },
  person: { position: 'absolute', left: 246, top: 44 },
  hubName: { ...semibold, position: 'absolute', left: 239, top: 190, width: 146, textAlign: 'center', fontSize: 16, lineHeight: 22 },

  owner: { flexDirection: 'row', gap: 16, marginTop: 8, marginHorizontal: 20, minHeight: 100 },
  avatar: { width: 84, height: 84, borderRadius: 42, overflow: 'hidden', backgroundColor: avatarGround },
  ownerName: { ...display, fontSize: 26, lineHeight: 32, letterSpacing: -0.52, marginTop: 2 },
  since: { ...nums, color: c.muted, fontSize: 16, lineHeight: 22, marginTop: 4 },
  updated: { ...semibold, fontVariant: ['tabular-nums'], fontSize: 16, lineHeight: 22 },

  status: { marginTop: 14, marginHorizontal: 20 },
  statusStrong: { ...bold, fontSize: 18, lineHeight: 26 },
  statusText: { ...semibold, fontSize: 18, lineHeight: 26 },
  statusSecond: { ...text, fontSize: 16, lineHeight: 23, marginTop: 1 },
  rule: { height: 1, backgroundColor: line, marginTop: 14, marginHorizontal: 20 },
  stay: { ...bold, fontSize: 22, lineHeight: 29, marginTop: 13, marginHorizontal: 20 },
  alone: { ...text, fontSize: 20, lineHeight: 28, marginTop: 6, marginHorizontal: 20 },
  note: { ...text, color: c.muted, fontSize: 16, lineHeight: 24, marginTop: 8, marginBottom: 8, marginHorizontal: 20 },

  dock: { flexDirection: 'row', gap: 16, paddingHorizontal: 20, paddingTop: 4, paddingBottom: 20 },
  call: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', borderRadius: 22, backgroundColor: c.accent },
  callDock: { width: 210, height: 76, gap: 10 },
  callBig: { height: 80, gap: 12, marginTop: 14, marginHorizontal: 20 },
  callText: { ...bold, fontSize: 22 },
  callTextBig: { fontSize: 26 },
  outline: { height: 76, borderRadius: 22, borderWidth: 2, borderColor: c.ink, backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center' },
  hub: { width: 124 },
  outlineText: { ...bold, fontSize: 18 },

  cant: { ...display, fontSize: 52, lineHeight: 56, letterSpacing: -1.04, marginTop: 24, marginHorizontal: 20 },
  cantStay: { ...bold, fontSize: 22, lineHeight: 30, marginTop: 12, marginHorizontal: 20 },
  held: { height: 190, marginTop: 18, backgroundColor: ground },
  kit: { position: 'absolute', left: 14, top: 34 },
  kitName: { ...semibold, position: 'absolute', left: 20, top: 152, width: 150, fontSize: 16, lineHeight: 22 },
  heldText: { ...bold, position: 'absolute', left: 168, top: 58, width: 66, textAlign: 'center', color: c.warningText, fontSize: 16, lineHeight: 22 },
  heldYou: { ...semibold, position: 'absolute', right: 20, top: 124, textAlign: 'right', fontSize: 16, lineHeight: 22 },
  why: { ...text, fontSize: 18, lineHeight: 26, marginTop: 14, marginHorizontal: 20 },
  closed: { ...nums, color: c.muted, fontSize: 15, lineHeight: 22, marginTop: 6, marginHorizontal: 20 },
  pair: { flexDirection: 'row', gap: 16, marginTop: 16, marginBottom: 16, marginHorizontal: 20 },
});
