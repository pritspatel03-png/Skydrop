// RC-02 drop points and "not available". Sizes and colours are the ones in the RC-02 design.
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { theme } from '@skydrop/ui-native';
import { Scene } from '@skydrop/ui-native/src/art';
import { useT } from '../../lib/i18n';
import { Back, Cta } from './RC01';
import { scenes } from './scenes-rc02';

const c = theme.colors;
const f = theme.fonts;
const line = '#E6DFD3'; // divider colour in the RC-02 design; no token for it

export type PlaceKind = 'locker' | 'society' | 'desk';
export type Place = {
  id: string;
  name: string;
  kind: PlaceKind;
  distance?: string;
  lines: string[];
  warning?: string;
  disabled?: boolean;
};

// Row drawing per kind: [scene, width, height, left, row height].
const art = {
  list: {
    locker: [scenes.rowLocker, 70, 77.78, 18, 98],
    society: [scenes.rowSociety, 66, 47.52, 20, 92],
    desk: [scenes.rowDesk, 62, 32.48, 22, 94],
  },
  alt: {
    locker: [scenes.unavailableLocker, 62, 68.89, 22, 92],
    society: [scenes.unavailableSociety, 64, 46.08, 21, 82],
    desk: [scenes.rowDesk, 62, 32.48, 22, 82],
  },
} as const;

function Row({
  place,
  on,
  alt,
  onPress,
}: {
  place: Place;
  on: boolean;
  alt?: boolean;
  onPress: () => void;
}) {
  const [xml, width, height, left, rowHeight] = art[alt ? 'alt' : 'list'][place.kind];
  const tight = alt && place.lines.length < 2;
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected: on, disabled: !!place.disabled }}
      disabled={place.disabled}
      onPress={onPress}
      style={[s.row, { minHeight: rowHeight }, on ? s.rowOn : s.rowOff]}
    >
      <View style={[s.rowArt, { left }, place.disabled && s.faded]}>
        <Scene xml={xml} width={width} height={height} />
      </View>
      <View style={[s.rowText, tight && s.rowTextTight]}>
        <View style={s.rowHead}>
          <Text style={[s.name, on && s.nameOn, place.disabled && s.muted]}>{place.name}</Text>
          {place.distance ? <Text style={s.distance}>{place.distance}</Text> : null}
        </View>
        {place.warning ? <Text style={s.warning}>{place.warning}</Text> : null}
        {place.lines.map((l) => (
          <Text key={l} style={s.detail}>
            {l}
          </Text>
        ))}
      </View>
    </Pressable>
  );
}

function Frame({
  map,
  mapHeight,
  onBack,
  children,
  footer,
}: {
  map: (width: number, height: number) => ReactNode;
  mapHeight: number;
  onBack?: () => void;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const insets = useSafeAreaInsets();
  const window = useWindowDimensions();
  // On shorter screens the map gives up height first.
  const height = Math.max(
    160,
    mapHeight - Math.max(0, 844 - (window.height - insets.top - insets.bottom)),
  );
  return (
    <View style={[s.page, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <View style={{ height, overflow: 'hidden' }}>{map(window.width, height)}</View>
      {onBack && (
        <View style={[s.backBox, { top: insets.top }]}>
          <Back onPress={onBack} />
        </View>
      )}
      <ScrollView style={s.scroll}>{children}</ScrollView>
      {footer}
    </View>
  );
}

export function DropPoints(p: {
  map: (width: number, height: number) => ReactNode;
  places: Place[];
  selected?: string;
  onSelect: (id: string) => void;
  message?: ReactNode;
  cta: { label: string; disabled?: boolean; onPress: () => void };
  error?: string | null;
  onAddAddress?: () => void;
  onBack?: () => void;
}) {
  const t = useT();
  return (
    <Frame
      map={p.map}
      mapHeight={372}
      onBack={p.onBack}
      footer={
        <View style={s.footer}>
          {p.error ? <Text style={[s.detail, s.error]}>{p.error}</Text> : null}
          <Cta label={p.cta.label} disabled={p.cta.disabled} onPress={p.cta.onPress} />
          {p.onAddAddress ? (
            <Pressable accessibilityRole="link" onPress={p.onAddAddress} style={s.link}>
              <Text style={s.linkText}>{t('addAnotherAddress')}</Text>
            </Pressable>
          ) : (
            <View style={s.link} />
          )}
        </View>
      }
    >
      <Text accessibilityRole="header" style={s.title}>
        {t('whereCollect')}
      </Text>
      <View style={s.list}>
        {p.message ??
          p.places.map((place) => (
            <Row
              key={place.id}
              place={place}
              on={place.id === p.selected}
              onPress={() => p.onSelect(place.id)}
            />
          ))}
      </View>
    </Frame>
  );
}

export function Unavailable(p: {
  map: (width: number, height: number) => ReactNode;
  name: string;
  reason: string;
  places: Place[];
  selected?: string;
  onSelect: (id: string) => void;
  cta: { label: string; disabled?: boolean; onPress: () => void };
  note?: string;
  approximate?: boolean;
  onBack: () => void;
}) {
  const t = useT();
  return (
    <Frame
      map={p.map}
      mapHeight={330}
      onBack={p.onBack}
      footer={
        <View style={s.footerAlt}>
          <Cta label={p.cta.label} disabled={p.cta.disabled} onPress={p.cta.onPress} />
          <Text style={s.note}>{p.note ?? ' '}</Text>
        </View>
      }
    >
      {p.approximate && <Text style={s.approx}>{t('airspaceApprox')}</Text>}
      <Text accessibilityRole="header" textBreakStrategy="balanced" style={s.titleAlt}>
        {t('cantDeliverTo', { name: p.name })}
      </Text>
      <Text style={s.reason}>{p.reason}</Text>
      {p.places.length > 0 && <Text style={s.nearest}>{t('nearestWork')}</Text>}
      {p.places.map((place) => (
        <Row
          key={place.id}
          alt
          place={place}
          on={place.id === p.selected}
          onPress={() => p.onSelect(place.id)}
        />
      ))}
    </Frame>
  );
}

const text = { includeFontPadding: false, color: c.ink } as const;

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: c.background },
  scroll: { flex: 1 },
  backBox: { position: 'absolute', left: 0, width: 68, height: 68 },
  title: {
    ...text,
    fontFamily: f.heading,
    fontSize: 30,
    lineHeight: 36,
    letterSpacing: -0.6,
    marginTop: 14,
    marginHorizontal: 20,
  },
  list: { marginTop: 10 },
  row: { justifyContent: 'flex-start' },
  rowOn: { backgroundColor: c.surface },
  rowOff: { borderTopWidth: 1, borderTopColor: line },
  rowArt: { position: 'absolute', bottom: 10 },
  faded: { opacity: 0.6, filter: [{ grayscale: 1 }] },
  rowText: { marginLeft: 104, marginRight: 20, paddingTop: 14, paddingBottom: 8 },
  rowTextTight: { paddingTop: 12 },
  rowHead: { flexDirection: 'row', justifyContent: 'space-between', gap: 8, marginBottom: 2 },
  name: { ...text, flexShrink: 1, fontFamily: f.bold, fontSize: 17, lineHeight: 25 },
  nameOn: { fontSize: 19 },
  muted: { color: c.muted },
  distance: {
    ...text,
    fontFamily: f.semibold,
    fontSize: 16,
    lineHeight: 24,
    marginTop: 1,
    fontVariant: ['tabular-nums'],
  },
  detail: {
    ...text,
    color: c.muted,
    fontFamily: f.regular,
    fontSize: 15,
    lineHeight: 21,
    fontVariant: ['tabular-nums'],
  },
  warning: { ...text, color: c.warningText, fontFamily: f.bold, fontSize: 15, lineHeight: 21 },
  error: { color: c.error, textAlign: 'center', marginBottom: 4 },
  footer: { borderTopWidth: 1, borderTopColor: line, paddingTop: 15, paddingBottom: 10 },
  link: { minHeight: 44, marginTop: 2, alignItems: 'center', justifyContent: 'center' },
  linkText: { ...text, color: c.primary, fontFamily: f.semibold, fontSize: 16 },
  approx: {
    ...text,
    fontFamily: f.medium,
    fontSize: 14,
    lineHeight: 20,
    marginHorizontal: 20,
    marginTop: -30,
    marginBottom: 26,
    textShadowColor: '#F3EDE2',
    textShadowRadius: 6,
  },
  titleAlt: {
    ...text,
    fontFamily: f.heading,
    fontSize: 30,
    lineHeight: 36,
    letterSpacing: -0.6,
    marginTop: 0,
    marginHorizontal: 20,
  },
  reason: {
    ...text,
    fontFamily: f.regular,
    fontSize: 16,
    lineHeight: 24,
    marginTop: 6,
    marginHorizontal: 20,
  },
  nearest: {
    ...text,
    fontFamily: f.semibold,
    fontSize: 16,
    lineHeight: 22,
    marginTop: 14,
    marginBottom: 6,
    marginHorizontal: 20,
  },
  footerAlt: { borderTopWidth: 1, borderTopColor: line, paddingTop: 15, paddingBottom: 27 },
  note: {
    ...text,
    color: c.muted,
    fontFamily: f.regular,
    fontSize: 15,
    lineHeight: 22,
    marginTop: 10,
    textAlign: 'center',
    marginHorizontal: 20,
  },
});
