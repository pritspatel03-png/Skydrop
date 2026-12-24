// S9x-07 profile and the list of orders, rentals and SOS requests. Sizes and colours are the design's.
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';
import { theme } from '@skydrop/ui-native';
import { Icon, Scene } from '@skydrop/ui-native/src/art';
import type { IconName } from '@skydrop/shared/art';
import { scenes } from './scenes-s9x07';

const c = theme.colors;
const f = theme.fonts;
// Panel grounds and the divider in the design; no tokens for them.
const green = '#DDEBE3';
const blue = '#E7EDF4';
const violet = '#E9E6FC';
const rule = '#E6DFD3';

/** Dotted up to today, solid from there to the ring where it ends. */
function MiniLine({ width, at }: { width: number; at: number }) {
  return (
    <Svg width={width} height={20}>
      {Array.from({ length: Math.max(0, Math.floor((at - 12) / 7.5)) }, (_, i) => <Circle key={i} cx={5 + i * 7.5} cy={10} r={1.5} fill={c.muted} />)}
      <Line x1={at} y1={10} x2={width - 16} y2={10} stroke={c.ink} strokeWidth={5} />
      <Circle cx={at} cy={10} r={7} fill={c.primary} />
      <Circle cx={width - 10} cy={10} r={7} fill={c.surface} stroke={c.ink} strokeWidth={3} />
    </Svg>
  );
}

export interface ProfileRow {
  label: string;
  art?: ReactNode;
  icon?: IconName;
  value?: string;
  live?: boolean;
  onPress: () => void;
}

export function ProfileView(p: {
  name: string;
  phone?: string;
  now?: ReactNode;
  status?: ReactNode;
  rows: ProfileRow[];
  note: string;
  signOut: { label: string; disabled?: boolean; onPress: () => void };
}) {
  return (
    <ScrollView style={s.page} contentContainerStyle={s.grow}>
      <View style={s.who}>
        <View style={s.person}><Scene xml={scenes.person} width={162} height={171} /></View>
        <Text accessibilityRole="header" numberOfLines={1} style={s.name}>{p.name}</Text>
        {p.phone ? <Text style={s.phone}>{p.phone}</Text> : null}
      </View>
      {p.now}
      {p.status}
      {p.rows.map((r, i) => (
        <Pressable key={r.label} accessibilityRole="button" onPress={r.onPress} style={[s.row, i === 0 && s.first]}>
          <View style={s.rowIcon}>{r.art ?? (r.icon && <Icon name={r.icon} />)}</View>
          <Text style={s.rowLabel}>{r.label}</Text>
          {r.value ? <Text numberOfLines={1} style={[s.rowValue, r.live && { color: theme.modes.drone }]}>{r.value}</Text> : null}
          <Icon name="forward" size={20} color={c.muted} />
        </Pressable>
      ))}
      <View style={s.rule} />
      <Text style={s.note}>{p.note}</Text>
      <View style={s.grow} />
      <Pressable accessibilityRole="button" accessibilityState={{ disabled: !!p.signOut.disabled }} disabled={p.signOut.disabled} onPress={p.signOut.onPress} style={s.signOut}>
        <Text style={s.signOutText}>{p.signOut.label}</Text>
      </Pressable>
    </ScrollView>
  );
}

/** The rental in hand, on the profile. */
export function NowRental({ art, title, backBy, done, onPress }: { art: ReactNode; title: string; backBy: string; done: number; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={title} onPress={onPress} style={s.now}>
      <View style={s.nowArt}>{art}</View>
      <Text numberOfLines={1} style={s.nowTitle}>{title}</Text>
      <View style={s.nowLine}><MiniLine width={214} at={Math.min(Math.max(done, 0.08), 0.88) * 198 + 8} /></View>
      <Text numberOfLines={1} style={s.nowBack}>{backBy}</Text>
      <View style={s.nowChevron}><Icon name="forward" /></View>
    </Pressable>
  );
}

export function History(p: {
  back: { label: string; onPress: () => void };
  title: string;
  tabs: { key: string; label: string; on: boolean; onPress: () => void }[];
  children: ReactNode;
  more?: { label: string; onPress: () => void };
}) {
  return (
    <ScrollView style={s.page} contentContainerStyle={s.grow}>
      <View style={s.header}>
        <Pressable accessibilityRole="button" accessibilityLabel={p.back.label} onPress={p.back.onPress} style={s.back}>
          <Icon name="back" />
        </Pressable>
        <Text accessibilityRole="header" style={s.headerTitle}>{p.title}</Text>
      </View>
      <View style={s.tabs}>
        {p.tabs.map((t) => (
          <Pressable key={t.key} accessibilityRole="tab" accessibilityState={{ selected: t.on }} onPress={t.onPress} style={s.tab}>
            <Text style={[s.tabText, t.on && s.tabOn]}>{t.label}</Text>
            {t.on && <View style={s.tabBar} />}
          </Pressable>
        ))}
      </View>
      {p.children}
      <View style={s.grow} />
      {p.more && (
        <Pressable accessibilityRole="button" onPress={p.more.onPress} style={s.more}>
          <Text style={s.moreText}>{p.more.label}</Text>
          <Icon name="forward" size={20} />
        </Pressable>
      )}
    </ScrollView>
  );
}

/** An order on its way: the time or the status in large type over the line it travels. */
export function ArrivingCard({ label, big, note, art, onPress }: { label: string; big: string; note: string; art?: ReactNode; onPress?: () => void }) {
  return (
    <Pressable accessibilityRole="button" disabled={!onPress} onPress={onPress} style={s.arriving}>
      <View style={s.arrivingArt}>{art ?? <Scene xml={scenes.drone} width={116} height={82} />}</View>
      <Text style={s.arrives}>{label}</Text>
      <Text numberOfLines={1} style={s.eta}>{big}</Text>
      <View style={s.arc}>
        <Svg width={350} height={30}>
          <Path d="M6 6 Q175 40 344 6" fill="none" stroke={theme.modes.drone} strokeWidth={3} />
          <Circle cx={6} cy={6} r={6} fill={c.ink} />
          <Circle cx={344} cy={6} r={6} fill={c.primary} />
        </Svg>
      </View>
      <Text numberOfLines={1} style={s.arrivingNote}>{note}</Text>
    </Pressable>
  );
}

export function RentalRow({ art, name, sub, left, done, onPress }: { art: ReactNode; name: string; sub: string; left: string; done: number; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={s.rental}>
      <View style={s.rentalArt}>{art}</View>
      <Text numberOfLines={1} style={s.entryName}>{name}</Text>
      <Text numberOfLines={1} style={s.entrySub}>{sub}</Text>
      <Text style={s.left}>{left}</Text>
      <View style={s.rentalLine}><MiniLine width={260} at={Math.min(Math.max(done, 0.08), 0.88) * 244 + 8} /></View>
    </Pressable>
  );
}

export function SosRow({ name, sub }: { name: string; sub: string }) {
  return (
    <View style={s.sos}>
      <View style={s.sosArt}><Scene xml={scenes.sos} width={60} height={60} /></View>
      <Text numberOfLines={1} style={s.entryName}>{name}</Text>
      <Text style={s.entrySub}>{sub}</Text>
    </View>
  );
}

export function EntryRow({ art, name, sub, price, tall, onPress }: { art: ReactNode; name: string; sub: string; price?: string; tall?: boolean; onPress?: () => void }) {
  return (
    <Pressable accessibilityRole={onPress ? 'button' : undefined} disabled={!onPress} onPress={onPress} style={[s.entry, tall && { height: 80 }]}>
      <View style={[s.entryArt, tall && { top: 9, left: 20 }]}>{art}</View>
      <Text numberOfLines={1} style={[s.entryName, s.withPrice]}>{name}</Text>
      <Text numberOfLines={1} style={s.entrySub}>{sub}</Text>
      {price ? <Text style={s.price}>{price}</Text> : null}
    </Pressable>
  );
}

export const BagArt = () => <Scene xml={scenes.bag} width={42} height={42} />;
export const PackArt = () => <Scene xml={scenes.pack} width={36} height={36} />;
export const PacksArt = () => <Scene xml={scenes.packs} width={64} height={64} />;

const text = { includeFontPadding: false, color: c.ink, fontFamily: f.regular } as const;
const nums = { ...text, fontVariant: ['tabular-nums' as const] };
const display = { ...nums, fontFamily: f.heading };
const semibold = { ...text, fontFamily: f.semibold };
const bold = { ...text, fontFamily: f.bold };

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: c.background },
  grow: { flexGrow: 1 },
  who: { height: 166, backgroundColor: green, overflow: 'hidden' },
  person: { position: 'absolute', left: 216, top: 10 },
  name: { ...display, position: 'absolute', left: 20, top: 40, width: 200, fontSize: 46, lineHeight: 50, letterSpacing: -0.92 },
  phone: { ...nums, position: 'absolute', left: 20, top: 94, fontSize: 16, lineHeight: 23 },
  now: { height: 126, backgroundColor: blue },
  nowArt: { position: 'absolute', left: 18, top: 8 },
  nowTitle: { ...bold, position: 'absolute', left: 118, top: 14, right: 16, fontSize: 19, lineHeight: 26 },
  nowLine: { position: 'absolute', left: 118, top: 48 },
  nowBack: { ...nums, position: 'absolute', left: 118, top: 76, right: 16, fontSize: 16, lineHeight: 24 },
  nowChevron: { position: 'absolute', right: 16, top: 50 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, height: 54, marginHorizontal: 20, borderTopWidth: 1, borderColor: rule },
  first: { height: 58 },
  rowIcon: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  rowLabel: { ...semibold, flex: 1, fontSize: 16 },
  rowValue: { ...nums, color: c.muted, fontSize: 15, maxWidth: 160 },
  rule: { height: 1, backgroundColor: rule, marginHorizontal: 20 },
  note: { ...nums, color: c.muted, fontSize: 15, lineHeight: 22, marginTop: 13, marginLeft: 78, marginRight: 22 },
  signOut: { width: 150, height: 48, marginTop: 14, marginBottom: 24, marginLeft: 20, borderRadius: 14, borderWidth: 2, borderColor: c.ink, backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center' },
  signOutText: { ...bold, fontSize: 16 },

  header: { flexDirection: 'row', alignItems: 'center', gap: 4, height: 48, marginTop: 10, marginBottom: 4, paddingLeft: 12, paddingRight: 20 },
  back: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { ...semibold, flex: 1, fontSize: 16 },
  tabs: { flexDirection: 'row', height: 40, paddingHorizontal: 20, gap: 28 },
  tab: { height: 40, minWidth: 20, alignItems: 'center' },
  tabText: { ...text, fontSize: 16, marginTop: 8 },
  tabOn: { fontFamily: f.bold },
  tabBar: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 3, backgroundColor: c.ink },
  arriving: { height: 150, backgroundColor: violet },
  arrivingArt: { position: 'absolute', left: 262, top: 2 },
  arrives: { ...semibold, position: 'absolute', left: 20, top: 12, color: theme.modes.drone, fontSize: 16, lineHeight: 22 },
  eta: { ...display, position: 'absolute', left: 20, top: 34, width: 240, fontSize: 34, lineHeight: 42 },
  arc: { position: 'absolute', left: 20, top: 86 },
  arrivingNote: { ...nums, position: 'absolute', left: 20, top: 118, right: 20, fontSize: 15, lineHeight: 22 },
  rental: { height: 104, borderTopWidth: 1, borderColor: rule },
  rentalArt: { position: 'absolute', left: 20, top: 9 },
  left: { ...semibold, fontVariant: ['tabular-nums'], position: 'absolute', right: 20, top: 13, fontSize: 15, lineHeight: 21 },
  rentalLine: { position: 'absolute', left: 92, top: 68 },
  sos: { height: 104, backgroundColor: green },
  sosArt: { position: 'absolute', left: 20, top: 18 },
  entry: { height: 76, borderTopWidth: 1, borderColor: rule },
  entryArt: { position: 'absolute', left: 18, top: 5 },
  entryName: { ...bold, position: 'absolute', left: 98, top: 12, right: 20, fontSize: 17, lineHeight: 24 },
  withPrice: { right: 90 },
  entrySub: { ...nums, position: 'absolute', left: 98, top: 37, right: 16, color: c.muted, fontSize: 15, lineHeight: 21 },
  price: { ...bold, fontVariant: ['tabular-nums'], position: 'absolute', right: 20, top: 12, fontSize: 17, lineHeight: 24 },
  more: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 68, marginHorizontal: 0, paddingHorizontal: 20, borderTopWidth: 1, borderColor: rule },
  moreText: { ...semibold, fontSize: 16 },
});
