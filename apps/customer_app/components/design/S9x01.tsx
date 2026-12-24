// S9x-01 home: a live order, or a new customer. Sizes and colours are the ones in the design.
import type { ReactNode } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { theme } from '@skydrop/ui-native';
import { Icon, Scene } from '@skydrop/ui-native/src/art';
import { scenes } from './scenes-s9x01';

const c = theme.colors;
const f = theme.fonts;
// Shelf, plank and field colours in the design; no tokens for them.
const shelf = '#F0E7D8';
const plank = '#CDBC9F';
const fieldLine = '#D9D0C0';

export interface Bay {
  label: string;
  onPress: () => void;
}
export interface HomeProps {
  place: { label: string; onPress: () => void };
  orders: { label: string; onPress: () => void };
  live?: {
    title: string;
    window: string;
    art: ReactNode;
    status: string;
    line: string;
    follow: { label: string; a11y: string; onPress: () => void };
  };
  heading: string;
  /** Takes the heading's place when there is something better to say (the refill reminder). */
  notice?: ReactNode;
  search: { placeholder: string; button: string; onPress: () => void };
  talk: { label: string; a11y: string; hint: string; onPress: () => void };
  bays: [Bay, Bay, Bay];
  upload: string;
  note: string;
  refreshing?: boolean;
  onRefresh?: () => void;
}

export function HomeView(p: HomeProps) {
  const insets = useSafeAreaInsets();
  const [medicines, prescription, essentials] = p.bays;
  return (
    <ScrollView
      style={[s.page, { paddingTop: insets.top }]}
      contentContainerStyle={s.grow}
      refreshControl={p.onRefresh ? <RefreshControl refreshing={!!p.refreshing} onRefresh={p.onRefresh} /> : undefined}
    >
      <View style={s.top}>
        <Pressable accessibilityRole="button" onPress={p.place.onPress} style={s.topButton}>
          <Text style={s.topText} numberOfLines={1}>{p.place.label}</Text>
          <Icon name="down" size={20} />
        </Pressable>
        <Pressable accessibilityRole="button" onPress={p.orders.onPress} style={[s.topButton, s.orders]}>
          <Icon name="orders" size={24} />
          <Text style={s.topText}>{p.orders.label}</Text>
        </Pressable>
      </View>

      {p.live ? (
        <>
          <Text accessibilityRole="header" style={s.arrives}>{p.live.title}</Text>
          <Text style={s.window} numberOfLines={1} adjustsFontSizeToFit>{p.live.window}</Text>
          <Pressable accessibilityRole="button" accessibilityLabel={p.live.follow.a11y} onPress={p.live.follow.onPress} style={s.art}>
            <View style={s.artShift}>{p.live.art}</View>
            <Text style={s.status}>{p.live.status}</Text>
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel={p.live.follow.a11y} onPress={p.live.follow.onPress} style={s.followRow}>
            <Text style={s.line} numberOfLines={1}>{p.live.line}</Text>
            <Text style={s.follow}>{p.live.follow.label}</Text>
            <Icon name="forward" size={20} color={c.primary} />
          </Pressable>
          <View style={s.search}>
            <Pressable accessibilityRole="search" onPress={p.search.onPress} style={s.searchPart}>
              <Icon name="search" size={20} color={c.muted} />
              <Text style={s.placeholder} numberOfLines={1}>{p.search.placeholder}</Text>
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel={p.talk.a11y} onPress={p.talk.onPress} style={s.talk}>
              <Icon name="mic" size={20} color={c.accent} />
              <Text style={s.talkText}>{p.talk.label}</Text>
            </Pressable>
          </View>
          <View style={s.smallShelf}>
            <View style={s.pack1}><Scene xml={scenes.bottle} width={86} height={86} /></View>
            <View style={s.pack2}><Scene xml={scenes.strip} width={80} height={80} /></View>
            <View style={s.pack3}><Scene xml={scenes.rx} width={94} height={94} /></View>
            <View style={s.pack4}><Scene xml={scenes.bag} width={92} height={92} /></View>
          </View>
          <View style={s.smallPlank} />
          <View style={s.bayRow}>
            <Pressable accessibilityRole="button" onPress={medicines.onPress} style={s.bay}><Text style={s.bayText}>{medicines.label}</Text></Pressable>
            <Pressable accessibilityRole="button" onPress={prescription.onPress} style={s.bay}><Text style={[s.bayText, s.centre]}>{prescription.label}</Text></Pressable>
            <Pressable accessibilityRole="button" onPress={essentials.onPress} style={s.bay}><Text style={[s.bayText, s.end]}>{essentials.label}</Text></Pressable>
          </View>
        </>
      ) : (
        <>
          {p.notice ? <View style={s.notice}>{p.notice}</View> : <Text accessibilityRole="header" style={s.heading}>{p.heading}</Text>}
          <View style={s.bigSearch}>
            <Pressable accessibilityRole="search" onPress={p.search.onPress} style={s.searchPart}>
              <Icon name="search" size={20} />
              <Text style={s.placeholder} numberOfLines={1}>{p.search.placeholder}</Text>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={p.search.onPress} style={s.searchButton}>
              <Text style={s.searchButtonText}>{p.search.button}</Text>
            </Pressable>
          </View>
          <View style={s.bigShelf}>
            <View style={[s.bigPlank, s.plankTop]} />
            <View style={[s.bigPlank, s.plankBottom]} />
            <View style={s.abs}><Scene xml={scenes.shelf} width={390} height={142} /></View>
            <View style={[s.abs, { left: 8, top: 28.3 }]}><Scene xml={scenes.bigBottle} width={126} height={126} /></View>
            <View style={[s.abs, { left: 92, top: 22.3 }]}><Scene xml={scenes.bigStrip} width={124} height={124} /></View>
            <View style={[s.abs, { left: 196, top: 60.9 }]}><Scene xml={scenes.pen} width={96} height={96} /></View>
            <View style={[s.abs, { left: 24, top: 192 }]}><Scene xml={scenes.bigRx} width={124} height={124} /></View>
            <View style={[s.abs, { left: 214, top: 201.3 }]}><Scene xml={scenes.bigBag} width={122} height={122} /></View>
            <View style={[s.abs, { left: 306, top: 214.8 }]}><Scene xml={scenes.bigSachet} width={94} height={94} /></View>
            <Pressable accessibilityRole="button" onPress={medicines.onPress} style={s.medicines}>
              <Text style={s.shelfText}>{medicines.label}</Text>
              <Icon name="forward" size={20} />
            </Pressable>
            <Pressable accessibilityRole="button" onPress={prescription.onPress} style={s.upload}>
              <Text style={s.shelfText}>{p.upload}</Text>
              <Icon name="forward" size={20} />
            </Pressable>
            <Pressable accessibilityRole="button" onPress={essentials.onPress} style={s.essentials}>
              <Text style={s.shelfText}>{essentials.label}</Text>
              <Icon name="forward" size={20} />
            </Pressable>
          </View>
          <View style={s.talkBar}>
            <View style={s.abs}><Scene xml={scenes.bar} width={390} height={84} /></View>
            <Text style={s.hint}>{p.talk.hint}</Text>
            <Pressable accessibilityRole="button" accessibilityLabel={p.talk.a11y} onPress={p.talk.onPress} style={s.mic}>
              <Icon name="mic" />
            </Pressable>
          </View>
          <Text style={s.note}>{p.note}</Text>
        </>
      )}
    </ScrollView>
  );
}

const text = { includeFontPadding: false, color: c.ink, fontFamily: f.regular } as const;
const nums = { ...text, fontVariant: ['tabular-nums' as const] };
const semibold = { ...text, fontFamily: f.semibold };
const display = { ...nums, fontFamily: f.heading };

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: c.background },
  grow: { flexGrow: 1 },
  abs: { position: 'absolute' },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', height: 44, marginTop: 12, paddingLeft: 20, paddingRight: 12 },
  topButton: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 44, flexShrink: 1 },
  topText: { ...semibold, fontSize: 16, flexShrink: 1 },
  orders: { paddingHorizontal: 8 },

  arrives: { ...text, color: c.muted, fontSize: 16, lineHeight: 24, marginTop: 8, marginHorizontal: 20 },
  window: { ...display, fontSize: 56, lineHeight: 60, letterSpacing: -1.96, marginHorizontal: 20 },
  art: { height: 246, marginTop: 10, overflow: 'hidden' },
  artShift: { position: 'absolute', left: 0, top: -38 },
  status: { ...semibold, position: 'absolute', left: 20, top: 10, fontSize: 16, lineHeight: 24 },
  followRow: { flexDirection: 'row', alignItems: 'center', gap: 4, height: 44, marginHorizontal: 20 },
  line: { ...text, flex: 1, fontSize: 16 },
  follow: { ...semibold, color: c.primary, fontSize: 16 },
  search: { flexDirection: 'row', height: 56, marginTop: 6, marginHorizontal: 20, borderRadius: 16, borderWidth: 1.5, borderColor: fieldLine, backgroundColor: c.surface, overflow: 'hidden' },
  searchPart: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, paddingLeft: 14 },
  placeholder: { ...text, flex: 1, color: c.muted, fontSize: 16 },
  talk: { width: 104, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: c.ink },
  talkText: { ...semibold, color: c.surface, fontSize: 16 },
  smallShelf: { height: 104, marginTop: 16, backgroundColor: shelf },
  pack1: { position: 'absolute', left: 14, top: 27.4 },
  pack2: { position: 'absolute', left: 66, top: 27.8 },
  pack3: { position: 'absolute', left: 150, top: 20 },
  pack4: { position: 'absolute', left: 284, top: 26.1 },
  smallPlank: { height: 10, backgroundColor: plank, borderTopWidth: 2, borderBottomWidth: 2, borderColor: c.ink },
  bayRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 1, marginHorizontal: 20 },
  bay: { width: 112, height: 48, paddingTop: 4 },
  bayText: { ...semibold, fontSize: 16, lineHeight: 24 },
  centre: { textAlign: 'center' },
  end: { textAlign: 'right' },

  heading: { ...display, fontSize: 44, lineHeight: 48, letterSpacing: -0.88, marginTop: 12, marginHorizontal: 20 },
  notice: { marginTop: 8 },
  bigSearch: { flexDirection: 'row', alignItems: 'center', height: 60, marginTop: 16, marginHorizontal: 20, borderRadius: 18, borderWidth: 2, borderColor: c.ink, backgroundColor: c.surface, paddingRight: 4 },
  searchButton: { width: 92, height: 48, borderRadius: 13, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center' },
  searchButtonText: { ...text, fontFamily: f.bold, fontSize: 16 },
  bigShelf: { height: 344, marginTop: 22, backgroundColor: shelf, overflow: 'hidden' },
  bigPlank: { position: 'absolute', left: 0, width: 390, height: 38, backgroundColor: plank, borderColor: c.ink, borderTopWidth: 2 },
  plankTop: { top: 142, borderBottomWidth: 2 },
  plankBottom: { top: 306 },
  medicines: { position: 'absolute', left: 0, top: 0, width: 390, height: 178, paddingHorizontal: 20, paddingBottom: 6, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' },
  upload: { position: 'absolute', left: 0, top: 180, width: 205, height: 164, paddingLeft: 20, paddingBottom: 6, flexDirection: 'row', alignItems: 'flex-end', gap: 4 },
  essentials: { position: 'absolute', right: 0, top: 180, width: 180, height: 164, paddingRight: 20, paddingBottom: 6, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'flex-end', gap: 4 },
  shelfText: { ...semibold, fontSize: 16 },
  talkBar: { height: 84, backgroundColor: c.ink },
  hint: { ...semibold, color: '#E8EEF7', fontSize: 16, lineHeight: 24, marginLeft: 20, marginTop: 18, width: 280 },
  mic: { position: 'absolute', left: 314, top: 15, width: 56, height: 56, borderRadius: 28, backgroundColor: c.background, alignItems: 'center', justifyContent: 'center' },
  note: { ...text, color: c.muted, fontSize: 15, lineHeight: 22, marginTop: 16, marginBottom: 16, marginHorizontal: 20 },
});
