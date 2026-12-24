// S7x-01 talk to order: listening, cart filled, refusal. Sizes and colours are the ones in the design.
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { theme } from '@skydrop/ui-native';
import { Icon, Scene } from '@skydrop/ui-native/src/art';
import { useT } from '../../lib/i18n';
import { Cta } from './RC01';
import { scenes } from './scenes-s7x01';

const c = theme.colors;
const f = theme.fonts;
// Colours of the ink panel and dividers in the design; no tokens for them.
const onInk = '#E8EEF7';
const onInkMuted = '#9FB0C7';
const live = '#FF6B6E';
const line = '#E6DFD3';

export function TalkPage({
  onBack,
  sound,
  children,
}: {
  onBack: () => void;
  sound: { on: boolean; label: string; a11y: string; onPress: () => void };
  children: ReactNode;
}) {
  const t = useT();
  const insets = useSafeAreaInsets();
  return (
    <View style={[s.page, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <View style={s.header}>
        <Pressable accessibilityRole="button" accessibilityLabel={t('back')} onPress={onBack} style={s.back}>
          <Icon name="back" />
        </Pressable>
        <Text accessibilityRole="header" style={s.headerTitle}>
          {t('talkTitle')}
        </Text>
        <Pressable accessibilityRole="button" accessibilityLabel={sound.a11y} onPress={sound.onPress} style={s.sound}>
          <Icon name={sound.on ? 'sound' : 'mute'} size={18} color={c.muted} />
          <Text style={s.soundText}>{sound.label}</Text>
        </Pressable>
      </View>
      {children}
    </View>
  );
}

export function Listening(p: {
  title: string;
  hint: string;
  wave: ReactNode;
  status: string;
  time?: string;
  warn?: boolean;
  mic: ReactNode;
  action: string;
  note: string;
  links: { label: string; onPress: () => void }[];
}) {
  return (
    <ScrollView contentContainerStyle={s.grow}>
      <Text accessibilityRole="header" style={s.ask}>
        {p.title}
      </Text>
      <Text style={s.tryIt}>{p.hint}</Text>
      <View style={s.ink}>
        <View style={s.waveBox}>{p.wave}</View>
        <View style={s.status} accessibilityLiveRegion="polite">
          {p.time ? <View style={s.dot} /> : null}
          <Text style={s.statusText}>{p.status}</Text>
          {p.time ? <Text style={[s.statusText, s.time, p.warn && s.warn]}>{p.time}</Text> : null}
        </View>
        <View style={s.micBox}>{p.mic}</View>
        <Text style={s.action}>{p.action}</Text>
        <Text style={s.note}>{p.note}</Text>
        <View style={s.grow} />
        <View style={s.links}>
          {p.links.map((l) => (
            <Pressable key={l.label} accessibilityRole="button" onPress={l.onPress} style={s.link}>
              <Text style={s.linkText}>{l.label}</Text>
            </Pressable>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

export function HoldBar({ label, mic }: { label: string; mic: ReactNode }) {
  return (
    <View style={s.holdBar}>
      <View style={s.holdArt}>
        <Scene xml={scenes.bar} width={390} height={84} />
      </View>
      <Text style={s.holdText}>{label}</Text>
      <View style={s.holdMic}>{mic}</View>
    </View>
  );
}

export function SmallMic({ label, ...press }: { label: string; onPress?: () => void; onPressIn?: () => void; onPressOut?: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} {...press} style={s.smallMic}>
      <Icon name="mic" />
    </Pressable>
  );
}

export type Said = { me: boolean; text: string; strong?: boolean };

export function Ordering(p: {
  said: Said[];
  reply: string;
  bar: ReactNode;
  listTitle: string;
  items: { id: string; art: ReactNode; name: string; sub: string; price: string; undo?: () => void }[];
  totalLabel: string;
  total: string;
  totalNote: string;
  cta: { label: string; onPress: () => void };
}) {
  const t = useT();
  return (
    <ScrollView contentContainerStyle={s.grow}>
      <View style={s.talk}>
        {p.said.map((m, i) => (
          <Text key={i} style={m.me ? [s.mine, m.strong && s.mineStrong] : s.theirs}>
            {m.text}
          </Text>
        ))}
        <Text style={s.reply} accessibilityLiveRegion="polite">
          {p.reply}
        </Text>
      </View>
      {p.bar}
      <View style={s.tray}>
        <Text accessibilityRole="header" style={s.listTitle}>
          {p.listTitle}
        </Text>
        <View style={s.items}>
          {p.items.map((item) => (
            <View key={item.id} style={s.item}>
              <View style={s.itemArt}>{item.art}</View>
              <View style={s.fill}>
                <Text style={s.itemName}>{item.name}</Text>
                <Text style={s.itemSub}>{item.sub}</Text>
              </View>
              <View style={s.right}>
                <Text style={s.itemName}>{item.price}</Text>
                {item.undo && (
                  <Pressable accessibilityRole="button" onPress={item.undo} hitSlop={14}>
                    <Text style={s.undo}>{t('talkUndo')}</Text>
                  </Pressable>
                )}
              </View>
            </View>
          ))}
        </View>
        <View style={s.rule} />
        <View style={s.totalRow}>
          <Text style={s.totalLabel}>{p.totalLabel}</Text>
          <Text style={s.total}>{p.total}</Text>
        </View>
        <Text style={s.totalNote}>{p.totalNote}</Text>
        <View style={s.grow} />
        <View style={s.cta}>
          <Cta {...p.cta} />
        </View>
      </View>
    </ScrollView>
  );
}

export function Refusal(p: {
  said: string;
  title: string;
  body: string;
  pharmacist?: { name: string; sub: string };
  ask: { label: string; onPress: () => void };
  kept?: { art: ReactNode; text: string; view: { label: string; onPress: () => void } };
  extra?: ReactNode;
  bar: ReactNode;
}) {
  return (
    <>
      <ScrollView contentContainerStyle={s.grow}>
        <View style={s.thread} pointerEvents="none">
          <Scene xml={scenes.thread} width={390} height={844} />
        </View>
        <Text style={s.question}>{p.said}</Text>
        <Text accessibilityRole="header" style={s.refuseTitle}>
          {p.title}
        </Text>
        <Text style={s.refuseBody}>{p.body}</Text>
        <Scene xml={scenes.pharmacist} width={336} height={212} />
        <View style={s.who}>
          {p.pharmacist && (
            <>
              <Text style={s.whoName}>{p.pharmacist.name}</Text>
              <Text style={s.whoSub}>{p.pharmacist.sub}</Text>
            </>
          )}
        </View>
        <Pressable accessibilityRole="button" onPress={p.ask.onPress} style={s.askBtn}>
          <Icon name="chat" size={20} color={c.surface} />
          <Text style={s.askText}>{p.ask.label}</Text>
        </Pressable>
        {p.extra}
        {p.kept && (
          <View style={s.kept}>
            {p.kept.art}
            <Text style={s.keptText}>{p.kept.text}</Text>
            <Pressable accessibilityRole="button" onPress={p.kept.view.onPress} style={s.view}>
              <Text style={s.viewText}>{p.kept.view.label}</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>
      {p.bar}
    </>
  );
}

const text = { includeFontPadding: false, color: c.ink, fontFamily: f.regular } as const;
const nums = { ...text, fontVariant: ['tabular-nums' as const] };
const display = { ...nums, fontFamily: f.heading };
const semibold = { ...text, fontFamily: f.semibold };

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: c.background },
  grow: { flexGrow: 1 },
  fill: { flex: 1 },
  right: { alignItems: 'flex-end' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 4, height: 48, marginTop: 10, paddingLeft: 12, paddingRight: 20 },
  back: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { ...semibold, fontSize: 16, flex: 1 },
  sound: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 44, paddingLeft: 8 },
  soundText: { ...text, color: c.muted, fontSize: 14 },

  ask: { ...display, fontSize: 42, lineHeight: 46, letterSpacing: -0.84, marginTop: 20, marginHorizontal: 20, maxWidth: 260 },
  tryIt: { ...text, color: c.muted, fontSize: 16, lineHeight: 24, marginTop: 16, marginHorizontal: 20, maxWidth: 300 },
  ink: { flexGrow: 1, minHeight: 576, marginTop: 34, backgroundColor: c.ink },
  waveBox: { height: 264 },
  status: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, height: 24 },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: live },
  statusText: { ...semibold, color: onInk, fontSize: 20 },
  time: { ...nums, color: onInkMuted, fontSize: 20 },
  warn: { color: c.warning },
  micBox: { height: 88, marginTop: 38, alignItems: 'center', justifyContent: 'center' },
  action: { ...semibold, color: onInk, fontSize: 17, lineHeight: 22, textAlign: 'center', marginTop: 16 },
  note: { ...text, color: onInkMuted, fontSize: 14, lineHeight: 20, textAlign: 'center', marginTop: 4, alignSelf: 'center', maxWidth: 320 },
  links: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 20, paddingBottom: 14 },
  link: { height: 48, justifyContent: 'center' },
  linkText: { ...semibold, color: onInk, fontSize: 15 },

  holdBar: { height: 84, backgroundColor: c.ink },
  holdArt: { position: 'absolute', left: 0, top: 0 },
  holdText: { ...semibold, color: onInk, fontSize: 15, lineHeight: 22, marginLeft: 20, marginTop: 16 },
  holdMic: { position: 'absolute', right: 20, top: 14 },
  smallMic: { width: 56, height: 56, borderRadius: 28, backgroundColor: c.background, alignItems: 'center', justifyContent: 'center' },

  talk: { minHeight: 250, paddingTop: 14, paddingBottom: 20 },
  mine: { ...text, color: c.muted, fontSize: 15, lineHeight: 22, textAlign: 'right', alignSelf: 'flex-end', maxWidth: 262, marginRight: 20 },
  mineStrong: { ...semibold, fontSize: 19, lineHeight: 26, maxWidth: 300, marginTop: 17 },
  theirs: { ...text, color: c.muted, fontSize: 15, lineHeight: 22, maxWidth: 270, marginTop: 10, marginHorizontal: 20 },
  reply: { ...display, fontSize: 26, lineHeight: 32, letterSpacing: -0.52, maxWidth: 290, marginTop: 11, marginHorizontal: 20 },
  tray: { flexGrow: 1, backgroundColor: c.surface, paddingHorizontal: 20, paddingTop: 20, paddingBottom: 32 },
  listTitle: { ...display, fontSize: 20, lineHeight: 28, letterSpacing: -0.4 },
  items: { marginTop: 10, gap: 16 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 76 },
  itemArt: { width: 64, alignItems: 'center' },
  itemName: { ...nums, fontFamily: f.bold, fontSize: 17, lineHeight: 24 },
  itemSub: { ...text, color: c.muted, fontSize: 14, lineHeight: 20, maxWidth: 180 },
  undo: { ...semibold, color: c.primary, fontSize: 14, lineHeight: 24 },
  rule: { height: 1, backgroundColor: line, marginTop: 22 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 13 },
  totalLabel: { ...text, fontSize: 16 },
  total: { ...display, fontSize: 26, lineHeight: 32, letterSpacing: -0.52 },
  totalNote: { ...text, color: c.muted, fontSize: 14, lineHeight: 20, marginTop: 4 },
  cta: { marginHorizontal: -20, marginTop: 16 },

  thread: { position: 'absolute', left: 0, top: -58 },
  question: { ...semibold, fontSize: 17, lineHeight: 24, textAlign: 'right', alignSelf: 'flex-end', maxWidth: 290, marginTop: 16, marginRight: 20 },
  refuseTitle: { ...display, fontSize: 42, lineHeight: 46, letterSpacing: -0.84, marginTop: 28, marginHorizontal: 20 },
  refuseBody: { ...text, color: c.muted, fontSize: 16, lineHeight: 24, marginTop: 10, marginBottom: 14, marginHorizontal: 20, maxWidth: 300 },
  who: { marginTop: 8, marginHorizontal: 20, minHeight: 50 },
  whoName: { ...text, fontFamily: f.bold, fontSize: 20, lineHeight: 26 },
  whoSub: { ...text, color: c.muted, fontSize: 16, lineHeight: 24, marginTop: 2 },
  askBtn: { flexDirection: 'row', gap: 10, alignItems: 'center', justifyContent: 'center', height: 56, marginTop: 18, marginHorizontal: 20, borderRadius: 16, backgroundColor: c.success },
  askText: { ...text, color: c.surface, fontFamily: f.bold, fontSize: 17 },
  kept: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 56, marginTop: 22, marginHorizontal: 20 },
  keptText: { ...text, flex: 1, fontSize: 15, marginLeft: 8 },
  view: { height: 44, justifyContent: 'center' },
  viewText: { ...semibold, color: c.primary, fontSize: 15 },
});
