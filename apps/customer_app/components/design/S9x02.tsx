// S9x-02 SOS: call first, choose an item, confirm the place. Sizes and colours are the ones in the design.
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { theme } from '@skydrop/ui-native';
import { Icon, Scene } from '@skydrop/ui-native/src/art';
import { scenes } from './scenes-s9x02';

const c = theme.colors;
const f = theme.fonts;
// Divider and the leaf ground behind the AED in the design; no tokens for them.
const line = '#E6DFD3';
const leafGround = '#DDEBE3';

export function SosCallFirst(p: {
  title: string;
  sub: string;
  call: { label: string; onPress: () => void };
  demoNote?: string;
  then: string;
  answers: { label: string; onPress: () => void }[];
  hospital: { label: string; onPress: () => void };
  number: { label: string; change: string; onPress: () => void };
}) {
  return (
    <ScrollView style={s.page} contentContainerStyle={s.grow}>
      <Text accessibilityRole="header" style={s.title}>{p.title}</Text>
      <Text style={s.sub}>{p.sub}</Text>
      <Pressable accessibilityRole="button" onPress={p.call.onPress} style={s.bigCall}>
        <Icon name="call" size={32} />
        <Text style={s.bigCallText}>{p.call.label}</Text>
      </Pressable>
      <Text style={s.demoNote}>{p.demoNote ?? ' '}</Text>
      <Text accessibilityRole="header" style={s.then}>{p.then}</Text>
      {p.answers.map((a) => (
        <Pressable key={a.label} accessibilityRole="button" onPress={a.onPress} style={s.answer}>
          <Text style={s.answerText}>{a.label}</Text>
        </Pressable>
      ))}
      <Pressable accessibilityRole="button" onPress={p.hospital.onPress} style={s.row}>
        <Text style={s.rowStrong}>{p.hospital.label}</Text>
        <Icon name="forward" size={20} />
      </Pressable>
      <View style={s.row}>
        <Text style={s.rowText}>{p.number.label}</Text>
        <Pressable accessibilityRole="button" onPress={p.number.onPress} style={s.change}>
          <Text style={s.changeText}>{p.number.change}</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

/** Back and the small call button, over the item and place steps. */
export function SosTop({ back, call }: { back: { label: string; onPress: () => void }; call: { label: string; onPress: () => void } }) {
  return (
    <View style={s.top}>
      <Pressable accessibilityRole="button" accessibilityLabel={back.label} onPress={back.onPress} style={s.back}>
        <Icon name="back" />
      </Pressable>
      <Pressable accessibilityRole="button" onPress={call.onPress} style={s.smallCall}>
        <Icon name="call" size={20} />
        <Text style={s.smallCallText}>{call.label}</Text>
      </Pressable>
    </View>
  );
}

export interface SosItem {
  id: 'aed' | 'kit' | 'blanket' | 'shield';
  name: string;
  sub: string;
  label: string;
  onPress: () => void;
}
const art = {
  kit: { width: 100, height: 100 },
  blanket: { width: 92, height: 90.02 },
  shield: { width: 98, height: 85.22 },
};

export function SosItems({ top, title, items, free }: { top: ReactNode; title: string; items: SosItem[]; free: string }) {
  const [first, ...rest] = items;
  return (
    <ScrollView style={s.page} contentContainerStyle={s.grow}>
      {top}
      <Text accessibilityRole="header" style={s.what}>{title}</Text>
      {first && (
        <Pressable accessibilityRole="button" accessibilityLabel={first.label} onPress={first.onPress} style={s.hero}>
          <Text style={s.heroName}>{first.name}</Text>
          <Text style={s.heroSub}>{first.sub}</Text>
          <View style={s.heroArt}><Scene xml={scenes.aed} width={188} height={176} /></View>
          <View style={s.heroChevron}><Icon name="forward" size={24} /></View>
        </Pressable>
      )}
      {rest.map((it) => (
        <Pressable key={it.id} accessibilityRole="button" accessibilityLabel={it.label} onPress={it.onPress} style={s.item}>
          <View style={s.itemArt}>
            <Scene xml={scenes[it.id]} {...art[it.id as keyof typeof art]} />
          </View>
          <View style={s.itemWords}>
            <Text style={s.itemName}>{it.name}</Text>
            <Text style={s.itemSub}>{it.sub}</Text>
          </View>
          <Icon name="forward" size={24} />
        </Pressable>
      ))}
      <View style={s.freeRule} />
      <Text style={s.free}>{free}</Text>
    </ScrollView>
  );
}

export function SosPlace(p: {
  top: ReactNode;
  title: string;
  map: ReactNode;
  place: string;
  accuracy: string;
  elsewhere?: { label: string; onPress: () => void };
  extra?: ReactNode;
  item: { art: ReactNode; name: string; change: string; onPress: () => void };
  send: { label: string; disabled?: boolean; onPress: () => void };
}) {
  return (
    <ScrollView style={s.page} contentContainerStyle={s.grow} keyboardShouldPersistTaps="handled">
      {p.top}
      <Text accessibilityRole="header" style={s.here}>{p.title}</Text>
      <View style={s.map}>{p.map}</View>
      <Text style={s.place}>{p.place}</Text>
      <Text style={s.accuracy}>{p.accuracy}</Text>
      {p.elsewhere && (
        <Pressable accessibilityRole="button" onPress={p.elsewhere.onPress} style={s.elsewhere}>
          <Text style={s.elsewhereText}>{p.elsewhere.label}</Text>
        </Pressable>
      )}
      {p.extra}
      <View style={s.picked}>
        {p.item.art}
        <Text style={s.pickedName}>{p.item.name}</Text>
        <Pressable accessibilityRole="button" onPress={p.item.onPress} style={s.change}>
          <Text style={s.changeText}>{p.item.change}</Text>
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

const text = { includeFontPadding: false, color: c.ink, fontFamily: f.regular } as const;
const nums = { ...text, fontVariant: ['tabular-nums' as const] };
const display = { ...nums, fontFamily: f.heading };
const semibold = { ...text, fontFamily: f.semibold };
const bold = { ...text, fontFamily: f.bold };

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: c.background },
  grow: { flexGrow: 1 },
  title: { ...display, fontSize: 52, lineHeight: 58, letterSpacing: -1.04, marginTop: 20, marginHorizontal: 20 },
  sub: { ...text, color: c.muted, fontSize: 18, lineHeight: 26, marginTop: 4, marginHorizontal: 20 },
  bigCall: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 16, height: 104, marginTop: 14, marginHorizontal: 20, borderRadius: 24, backgroundColor: c.accent },
  bigCallText: { ...display, fontSize: 32 },
  demoNote: { ...text, color: c.muted, fontSize: 15, lineHeight: 22, marginTop: 10, marginHorizontal: 20 },
  then: { ...display, fontSize: 22, lineHeight: 28, letterSpacing: -0.44, marginTop: 22, marginBottom: 2, marginHorizontal: 20 },
  answer: { minHeight: 72, marginTop: 12, marginHorizontal: 20, marginBottom: 4, borderRadius: 20, borderWidth: 2, borderColor: c.ink, backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center' },
  answerText: { ...bold, fontSize: 20 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 52, marginHorizontal: 20, borderTopWidth: 1, borderColor: line },
  rowStrong: { ...semibold, fontSize: 16 },
  rowText: { ...text, fontSize: 16 },
  change: { minWidth: 48, height: 48, alignItems: 'flex-end', justifyContent: 'center' },
  changeText: { ...semibold, color: c.primary, fontSize: 16 },

  top: { height: 55, marginTop: 4 },
  back: { position: 'absolute', left: 12, top: 0, width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  smallCall: { position: 'absolute', right: 12, top: 0, width: 132, height: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 14, borderWidth: 2, borderColor: c.ink, backgroundColor: c.surface },
  smallCallText: { ...bold, fontSize: 16 },
  what: { ...display, fontSize: 36, lineHeight: 42, letterSpacing: -0.72, marginTop: 4, marginBottom: 13, marginHorizontal: 20 },
  hero: { height: 206, backgroundColor: leafGround },
  heroName: { ...display, position: 'absolute', left: 20, top: 58, fontSize: 44, lineHeight: 48 },
  heroSub: { ...text, position: 'absolute', left: 20, top: 110, width: 130, fontSize: 16, lineHeight: 22 },
  heroArt: { position: 'absolute', left: 160, top: 16 },
  heroChevron: { position: 'absolute', right: 16, top: 91 },
  item: { flexDirection: 'row', alignItems: 'center', height: 108, paddingLeft: 16, paddingRight: 16, borderTopWidth: 1, borderColor: line },
  itemArt: { width: 104, height: 96, alignItems: 'center', justifyContent: 'center' },
  itemWords: { flex: 1, alignSelf: 'flex-start', marginTop: 23, marginLeft: 16 },
  itemName: { ...bold, fontSize: 20, lineHeight: 28 },
  itemSub: { ...text, color: c.muted, fontSize: 16, lineHeight: 22, marginTop: 2, maxWidth: 200 },
  freeRule: { height: 1, backgroundColor: line },
  free: { ...text, fontSize: 16, lineHeight: 24, marginTop: 13, marginBottom: 12, marginHorizontal: 20 },

  here: { ...display, fontSize: 42, lineHeight: 48, letterSpacing: -0.84, marginTop: 3, marginBottom: 12, marginHorizontal: 20 },
  map: { height: 268, overflow: 'hidden' },
  place: { ...bold, fontSize: 22, lineHeight: 28, marginTop: 14, marginHorizontal: 20 },
  accuracy: { ...text, color: c.muted, fontSize: 16, lineHeight: 24, marginTop: 2, marginHorizontal: 20 },
  elsewhere: { height: 56, marginTop: 12, marginHorizontal: 20, borderRadius: 16, borderWidth: 2, borderColor: c.ink, backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center' },
  elsewhereText: { ...bold, fontSize: 18 },
  picked: { flexDirection: 'row', alignItems: 'center', gap: 14, height: 72, marginTop: 16, marginHorizontal: 20 },
  pickedName: { ...bold, flex: 1, fontSize: 20 },
  send: { height: 80, marginTop: 12, marginBottom: 16, marginHorizontal: 20, borderRadius: 22, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center' },
  sendText: { ...bold, fontSize: 24 },
  off: { opacity: 0.5 },
});
