// RC-04 cart, too heavy and drones paused. Sizes and colours are the ones in the RC-04 design.
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { theme } from '@skydrop/ui-native';
import { Art, Icon, Scene } from '@skydrop/ui-native/src/art';
import type { ArtName } from '@skydrop/shared/art';
import { useT } from '../../lib/i18n';
import { Cta } from './RC01';
import { scenes } from './scenes-rc04';

const c = theme.colors;
const f = theme.fonts;
const line = '#E6DFD3';
const over = '#A3212C'; // text colour for "over the limit" in the design

export type CartRow = { id: string; name: string; art: ArtName; price: string; qty: number };
export type ModeRow = {
  key: 'drone' | 'bike';
  name: string;
  value?: string;
  note?: string;
  on?: boolean;
};

const artWidth: Partial<Record<ArtName, number>> = {
  'tablet-strip-15': 36.8,
  strip: 46,
  sachet: 46,
  'water-bottle': 24.5,
  'vitamin-tube': 32.3,
  'syrup-carton': 38,
};

export function CartView(p: {
  state: 'cart' | 'heavy' | 'wind';
  count: string;
  onBack: () => void;
  headline: string;
  sub?: string;
  weight?: { total: number; limit: number; label: string; limitLabel: string };
  rows: CartRow[];
  onQty?: (id: string, qty: number) => void;
  modes: ModeRow[];
  onMode?: (key: string) => void;
  sums: [string, string][];
  total?: string;
  primary: { label: string; disabled?: boolean; onPress: () => void };
  secondary?: { label: string; onPress: () => void };
  note?: string;
  extra?: ReactNode;
}) {
  const t = useT();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const wind = p.state === 'wind';
  const hero = { cart: scenes.heroCart, heavy: scenes.heroHeavy, wind: scenes.heroWind }[p.state];
  const modes = p.modes.map((m, i) => {
    const content = (
      <>
        <View style={[s.radio, m.on && s.radioOn]} />
        <View style={s.modeArt}>
          <Art
            name={m.key === 'drone' ? 'drone-side' : 'bike-rider'}
            width={wind ? 62 : m.on ? 66 : 58}
          />
        </View>
        <View style={s.modeText}>
          <Text style={s.modeName}>{m.name}</Text>
          {m.note ? <Text style={s.modeNote}>{m.note}</Text> : null}
        </View>
        <Text style={s.modeValue}>{m.value}</Text>
      </>
    );
    const style = [
      s.mode,
      { minHeight: m.on ? 60 : wind ? 64 : 56 },
      m.on && s.modeOn,
      i > 0 && s.modeNext,
    ];
    return p.onMode ? (
      <Pressable
        key={m.key}
        accessibilityRole="radio"
        accessibilityState={{ selected: !!m.on }}
        onPress={() => p.onMode!(m.key)}
        style={style}
      >
        {content}
      </Pressable>
    ) : (
      <View key={m.key} accessible accessibilityState={{ selected: !!m.on }} style={style}>
        {content}
      </View>
    );
  });

  // Fill and limit mark share one scale: the mark sits at the same place for any limit.
  const scale = (p.weight?.limit ?? 1) * 1.44;
  const fill = p.weight ? Math.min(1, p.weight.total / scale) : 0;
  const mark = p.weight ? p.weight.limit / scale : 0;

  return (
    <View style={[s.page, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <View style={s.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('back')}
          onPress={p.onBack}
          style={s.square}
        >
          <Icon name="back" />
        </Pressable>
        <Text accessibilityRole="header" style={s.headerTitle}>
          {t('yourCart')}
        </Text>
        <Text style={s.headerCount}>{p.count}</Text>
      </View>
      <ScrollView style={s.fill}>
        <View>
          <Scene xml={hero} width={width} height={214} fit="slice" />
          {!wind && (
            <View style={s.heroText}>
              <Text
                accessibilityRole="header"
                style={p.state === 'heavy' ? s.heavyTitle : s.weightTitle}
              >
                {p.headline}
              </Text>
              {p.sub ? (
                <Text style={[s.heroSub, p.state === 'heavy' && s.heroSubOver]}>{p.sub}</Text>
              ) : null}
            </View>
          )}
        </View>
        {wind ? (
          <>
            <Text accessibilityRole="header" style={s.windTitle}>
              {p.headline}
            </Text>
            <Text style={s.windSub}>{p.sub}</Text>
            <View style={s.windModes}>{modes}</View>
          </>
        ) : (
          p.weight && (
            <View
              style={s.meter}
              testID="payload-meter"
              accessible
              accessibilityLabel={p.weight.label}
            >
              <View style={s.track}>
                <View
                  style={[
                    s.bar,
                    p.state === 'cart' && s.barFits,
                    { width: `${Math.min(fill, mark) * 100}%` },
                  ]}
                />
                {fill > mark && (
                  <View
                    style={[
                      s.barOver,
                      { left: `${mark * 100}%`, width: `${(fill - mark) * 100}%` },
                    ]}
                  />
                )}
              </View>
              <View style={[s.mark, { left: `${mark * 100}%` }]} />
              <View style={s.meterLabels}>
                <Text style={s.meterText}>{p.weight.label}</Text>
                <Text style={[s.meterText, s.meterLimit, { left: `${mark * 100}%` }]}>
                  {p.weight.limitLabel}
                </Text>
              </View>
            </View>
          )
        )}
        <View style={s.rows}>
          {p.rows.map((r, i) => {
            const heavy = p.state === 'heavy' && i === 0;
            const size = wind ? 36 / 46 : 1;
            return (
              <View
                key={r.id}
                style={[
                  s.row,
                  { minHeight: wind ? 44 : p.state === 'heavy' ? (heavy ? 68 : 50) : 56 },
                  heavy && s.rowHeavy,
                  i === 0 && s.rowFirst,
                ]}
              >
                <View style={s.rowArt}>
                  <Art name={r.art} width={(artWidth[r.art] ?? 40) * size} />
                </View>
                <View style={s.rowText}>
                  <Text style={[s.rowName, wind && s.tight]}>{r.name}</Text>
                  <Text style={[s.rowPrice, wind && s.tight]}>{r.price}</Text>
                </View>
                {p.onQty ? (
                  <View style={s.stepper}>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={t('oneLess', { name: r.name })}
                      onPress={() => p.onQty!(r.id, r.qty - 1)}
                      style={s.square}
                    >
                      <Icon name="minus" size={20} />
                    </Pressable>
                    <Text style={s.qty}>{r.qty}</Text>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={t('oneMore', { name: r.name })}
                      onPress={() => p.onQty!(r.id, r.qty + 1)}
                      style={s.square}
                    >
                      <Icon name="plus" size={20} />
                    </Pressable>
                  </View>
                ) : (
                  <Text style={s.qtyOnly}>{r.qty}</Text>
                )}
              </View>
            );
          })}
        </View>
        {!wind && modes.length > 0 && <View style={s.modes}>{modes}</View>}
        {p.extra}
      </ScrollView>
      <View style={{ paddingBottom: { cart: 24, heavy: 20, wind: 16 }[p.state] }}>
        <View style={[s.sums, { marginBottom: { cart: 23, heavy: 21, wind: 17 }[p.state] }]}>
          {p.sums.map(([name, value]) => (
            <View key={name} style={s.sum}>
              <Text style={s.sumText}>{name}</Text>
              <Text style={[s.sumText, s.sumValue]}>{value}</Text>
            </View>
          ))}
          {p.total ? (
            <View style={s.sum}>
              <Text style={s.totalName}>{t('sumTotal')}</Text>
              <Text testID="cart-total" style={s.total}>
                {p.total}
              </Text>
            </View>
          ) : null}
        </View>
        <Cta label={p.primary.label} disabled={p.primary.disabled} onPress={p.primary.onPress} />
        {p.secondary && (
          <Pressable accessibilityRole="button" onPress={p.secondary.onPress} style={s.secondary}>
            <Text style={s.secondaryText}>{p.secondary.label}</Text>
          </Pressable>
        )}
        {p.note ? <Text style={s.note}>{p.note}</Text> : null}
      </View>
    </View>
  );
}

const text = { includeFontPadding: false, color: c.ink, fontFamily: f.regular } as const;
const nums = { fontVariant: ['tabular-nums' as const] };
const display = { ...text, ...nums, fontFamily: f.heading };

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: c.background },
  fill: { flex: 1 },
  square: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    height: 48,
    marginTop: 10,
    paddingLeft: 12,
    paddingRight: 20,
  },
  headerTitle: { ...text, flex: 1, fontFamily: f.semibold, fontSize: 16 },
  headerCount: { ...text, ...nums, color: c.muted, fontSize: 16 },
  heroText: { position: 'absolute', left: 20, top: 16, width: 200 },
  weightTitle: { ...display, fontSize: 52, lineHeight: 61, letterSpacing: -1.56, marginTop: 0 },
  heavyTitle: { ...display, width: 190, fontSize: 36, lineHeight: 40, letterSpacing: -0.72 },
  heroSub: { ...text, fontSize: 16, lineHeight: 23, marginTop: -1, width: 170 },
  heroSubOver: { color: over, fontFamily: f.semibold, marginTop: 8, width: 150 },
  meter: { height: 68, marginHorizontal: 20 },
  track: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 18,
    height: 12,
    borderRadius: 6,
    overflow: 'hidden',
    backgroundColor: '#E7DDCB',
  },
  barFits: { backgroundColor: c.primary },
  bar: { height: 12, borderRadius: 6, backgroundColor: c.ink },
  barOver: {
    position: 'absolute',
    height: 12,
    borderTopRightRadius: 6,
    borderBottomRightRadius: 6,
    backgroundColor: c.error,
  },
  mark: {
    position: 'absolute',
    top: 9,
    width: 3,
    height: 30,
    marginLeft: -1.5,
    backgroundColor: c.ink,
  },
  meterLabels: { position: 'absolute', left: 0, right: 0, top: 38, height: 20 },
  meterText: {
    ...text,
    ...nums,
    position: 'absolute',
    fontFamily: f.semibold,
    fontSize: 15,
    lineHeight: 20,
  },
  meterLimit: { width: 120, marginLeft: -60, textAlign: 'center' },
  rows: {},
  tight: { lineHeight: 21 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    borderTopWidth: 1,
    borderTopColor: line,
  },
  rowFirst: {},
  rowHeavy: {
    marginHorizontal: 0,
    paddingHorizontal: 20,
    backgroundColor: c.surface,
    borderTopWidth: 0,
  },
  rowArt: { width: 46, marginRight: 10, marginLeft: -0.5, alignItems: 'center' },
  rowText: { flex: 1 },
  rowName: { ...text, ...nums, fontFamily: f.bold, fontSize: 16, lineHeight: 22 },
  rowPrice: { ...text, ...nums, color: c.muted, fontSize: 15, lineHeight: 22 },
  stepper: { flexDirection: 'row', alignItems: 'center', marginRight: -6 },
  qty: { ...text, ...nums, fontFamily: f.bold, fontSize: 17, width: 20, textAlign: 'center' },
  qtyOnly: { ...text, ...nums, fontFamily: f.semibold, fontSize: 16 },
  modes: {
    marginTop: 1,
    paddingTop: 9,
    marginHorizontal: 12,
    borderTopWidth: 1,
    borderTopColor: line,
  },
  windModes: { marginTop: 14, marginHorizontal: 12, marginBottom: 10 },
  mode: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  modeOn: { borderColor: c.ink, backgroundColor: c.surface },
  modeNext: { marginTop: 4 },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: c.muted,
    backgroundColor: c.surface,
  },
  radioOn: { borderWidth: 7, borderColor: c.ink },
  modeArt: { width: 66, marginLeft: 10, alignItems: 'center' },
  modeText: { flex: 1, marginLeft: 10 },
  modeName: { ...text, fontFamily: f.bold, fontSize: 16, lineHeight: 24 },
  modeNote: { ...text, color: c.muted, fontSize: 15, lineHeight: 20 },
  modeValue: { ...display, fontSize: 20, lineHeight: 28 },
  windTitle: {
    ...display,
    fontSize: 34,
    lineHeight: 40,
    letterSpacing: -0.68,
    marginTop: 13,
    marginHorizontal: 20,
  },
  windSub: { ...text, fontSize: 16, lineHeight: 24, marginTop: 3, marginHorizontal: 20 },
  sums: {
    borderTopWidth: 1,
    borderTopColor: line,
    marginHorizontal: 20,
    paddingTop: 7,
  },
  sum: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    minHeight: 24,
  },
  sumText: { ...text, ...nums, color: c.muted, fontSize: 16, lineHeight: 22 },
  sumValue: { color: c.ink },
  totalName: { ...display, fontSize: 20, lineHeight: 26, marginTop: 5 },
  total: { ...display, fontSize: 28, lineHeight: 34, marginTop: 2 },
  secondary: {
    minHeight: 54,
    marginTop: 10,
    marginHorizontal: 20,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: c.ink,
    backgroundColor: c.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryText: { ...text, fontFamily: f.bold, fontSize: 17 },
  note: {
    ...text,
    ...nums,
    color: c.muted,
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
    marginTop: 8,
    marginHorizontal: 20,
  },
});
