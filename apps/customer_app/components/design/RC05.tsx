// RC-05 prescription: needed, reading, read, approved, need-info. Sizes and colours are the design's.
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { theme } from '@skydrop/ui-native';
import { tokens } from '@skydrop/shared';
import { Icon } from '@skydrop/ui-native/src/art';
import type { IconName } from '@skydrop/shared/art';
import { useT } from '../../lib/i18n';
import { Cta } from './RC01';

const c = theme.colors;
const f = theme.fonts;
const line = '#E6DFD3'; // divider colour in the RC-05 design; no token for it
const onDark = tokens.dashboard;

export type RxAction = { label: string; icon?: IconName; disabled?: boolean; onPress: () => void };
export type RxChoice = {
  key: string;
  label: string;
  price: string;
  share: number;
  on: boolean;
  disabled?: boolean;
  onPress: () => void;
};

export function RxView(p: {
  dark?: boolean;
  /** approved: the drawing fills the top and the back button floats on it. */
  hero?: ReactNode;
  header?: string;
  headerRight?: string;
  onBack?: () => void;
  title: string;
  sub?: string;
  rows?: { name: string; art: ReactNode; rx: boolean }[];
  art?: ReactNode;
  overlay?: ReactNode;
  body?: string;
  quote?: { avatar: ReactNode; text: string; by: string };
  offers?: { key: string; title: string; hint: string; choices: RxChoice[] }[];
  items?: [string, string][];
  total?: { value: string; saving?: string };
  progress?: number | null;
  status?: string;
  primary?: RxAction;
  secondary?: RxAction[];
  link?: RxAction;
  error?: string;
  note?: string;
}) {
  const t = useT();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const ink = p.dark ? { color: c.surface } : null;
  const back = p.onBack && (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('back')}
      onPress={p.onBack}
      style={[s.square, !!p.hero && s.floating]}
    >
      <Icon name="back" color={p.dark ? c.surface : c.ink} />
    </Pressable>
  );
  const kind = p.hero ? 'approved' : p.dark ? 'reading' : p.quote ? 'quote' : 'plain';

  return (
    <View style={[s.page, p.dark && s.dark, { paddingTop: insets.top }]}>
      <ScrollView contentContainerStyle={s.content}>
        {p.hero ? (
          <View style={{ width, height: 214 }}>
            {p.hero}
            {back}
          </View>
        ) : (
          <View style={s.header}>
            {back}
            <Text style={[s.headerTitle, ink, !p.onBack && s.headerAlone]}>{p.header}</Text>
            {p.headerRight ? <Text style={s.headerRight}>{p.headerRight}</Text> : null}
          </View>
        )}

        {kind === 'reading' && p.art ? <View style={s.readingArt}>{p.art}</View> : null}

        <Text
          accessibilityRole="header"
          style={[
            s.title,
            kind === 'approved' && s.titleApproved,
            kind === 'reading' && s.titleReading,
            !!p.rows?.length && s.titleRows,
            ink,
          ]}
        >
          {p.title}
        </Text>
        {p.sub ? (
          <Text
            style={[
              s.sub,
              kind === 'approved' && s.subApproved,
              kind === 'reading' && s.subReading,
            ]}
          >
            {p.sub}
          </Text>
        ) : null}

        {p.rows?.length ? (
          <View style={s.rows}>
            {p.rows.map((r) => (
              <View key={r.name} style={s.row}>
                <View style={s.rowArt}>{r.art}</View>
                <View style={s.fill}>
                  <Text style={s.rowName}>{r.name}</Text>
                  <Text style={[s.rowNote, r.rx && s.rowRx]}>
                    {t(r.rx ? 'rxNeedsOne' : 'rxNoNeed')}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        ) : null}

        {kind !== 'reading' && p.art ? (
          <View style={[s.band, kind === 'quote' && s.bandQuote, !!p.rows?.length && s.bandRows]}>
            {p.art}
          </View>
        ) : null}

        {p.body ? (
          <Text style={[s.body, !p.art && s.bodyAlone, !!p.rows?.length && s.bodyRows]}>
            {p.body}
          </Text>
        ) : null}

        {p.quote && (
          <View style={s.quote}>
            <View style={s.avatar}>{p.quote.avatar}</View>
            <View style={s.fill}>
              <Text style={s.quoteText}>{p.quote.text}</Text>
              <Text style={s.quoteBy}>{p.quote.by}</Text>
            </View>
          </View>
        )}

        {p.offers?.map((o) => (
          <View key={o.key} style={s.offer}>
            <Text style={s.offerTitle}>{o.title}</Text>
            <Text style={s.offerHint}>{o.hint}</Text>
            <View accessibilityRole="radiogroup" style={s.choices}>
              {o.choices.map((ch) => (
                <Pressable
                  key={ch.key}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: ch.on, disabled: !!ch.disabled }}
                  accessibilityLabel={`${ch.label}, ${ch.price}`}
                  disabled={ch.disabled}
                  onPress={ch.onPress}
                  style={[s.choice, ch.on && s.choiceOn]}
                >
                  <View style={[s.radio, ch.on && s.radioOn]} />
                  <View style={s.choiceMid}>
                    <Text style={s.choiceLabel}>{ch.label}</Text>
                    <View
                      style={[
                        s.bar,
                        ch.on && s.barOn,
                        { width: Math.max(8, Math.round(226 * ch.share)) },
                      ]}
                    />
                  </View>
                  <Text style={s.choicePrice}>{ch.price}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        ))}

        {p.items?.length ? (
          <View style={s.items}>
            {p.items.map(([name, price]) => (
              <View key={name} style={s.item}>
                <Text style={[s.itemText, s.fill]}>{name}</Text>
                <Text style={s.itemText}>{price}</Text>
              </View>
            ))}
          </View>
        ) : null}

        {p.total && (
          <View style={s.total}>
            <View style={s.totalRow}>
              <Text style={s.totalName}>{t('sumItems')}</Text>
              <Text style={s.totalValue}>{p.total.value}</Text>
            </View>
            {p.total.saving ? <Text style={s.saving}>{p.total.saving}</Text> : null}
          </View>
        )}

        {p.progress != null && (
          <View
            accessibilityRole="progressbar"
            accessibilityValue={{ min: 0, max: 100, now: Math.round(p.progress * 100) }}
            style={s.track}
          >
            <View style={[s.trackFill, { width: `${p.progress * 100}%` }]} />
          </View>
        )}
        {p.status ? (
          <View style={s.status}>
            <Text style={s.statusText}>{p.status}</Text>
            <Icon name="check" color={onDark.arrived} />
          </View>
        ) : null}

        {p.error ? (
          <Text accessibilityRole="alert" style={[s.error, ink]}>
            {p.error}
          </Text>
        ) : null}

        <View
          style={[
            s.actions,
            kind === 'reading' && s.actionsReading,
            kind === 'approved' && s.actionsApproved,
            kind === 'quote' && s.actionsQuote,
            !!p.rows?.length && s.actionsRows,
          ]}
        >
          {p.primary && <Cta {...p.primary} />}
          {p.secondary?.length ? (
            <View style={s.pair}>
              {p.secondary.map((a) => (
                <Pressable
                  key={a.label}
                  accessibilityRole="button"
                  accessibilityState={{ disabled: !!a.disabled }}
                  disabled={a.disabled}
                  onPress={a.onPress}
                  style={[
                    s.outline,
                    (kind === 'quote' || p.dark) && s.outlineTall,
                    !!p.body && !p.primary && s.outlineTall,
                    p.dark && s.outlineDark,
                  ]}
                >
                  {a.icon && <Icon name={a.icon} />}
                  <Text style={[s.outlineText, ink]}>{a.label}</Text>
                </Pressable>
              ))}
            </View>
          ) : null}
          {p.link && (
            <Pressable accessibilityRole="button" onPress={p.link.onPress} style={s.link}>
              <Text style={s.linkText}>{p.link.label}</Text>
            </Pressable>
          )}
        </View>
        {p.note ? <Text style={[s.note, !!p.rows?.length && s.noteRows]}>{p.note}</Text> : null}
        {p.overlay ? (
          <View pointerEvents="none" style={s.overlay}>
            {p.overlay}
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}

const text = { includeFontPadding: false, color: c.ink, fontFamily: f.regular } as const;
const nums = { ...text, fontVariant: ['tabular-nums' as const] };
const display = { ...nums, fontFamily: f.heading };

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: c.background },
  dark: { backgroundColor: c.ink },
  content: { flexGrow: 1, paddingBottom: 12 },
  fill: { flex: 1 },
  square: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  floating: {
    position: 'absolute',
    left: 12,
    top: 12,
    borderRadius: 22,
    backgroundColor: c.surface,
  },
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
  headerAlone: { marginLeft: 8 },
  headerRight: { ...nums, color: c.muted, fontSize: 16 },
  title: {
    ...display,
    fontSize: 34,
    lineHeight: 40,
    letterSpacing: -0.68,
    marginTop: 4,
    marginHorizontal: 20,
  },
  titleRows: { fontSize: 32, lineHeight: 38, marginTop: 6 },
  titleApproved: { fontSize: 26, lineHeight: 32, marginTop: 12, letterSpacing: -0.52 },
  titleReading: { marginTop: 24 },
  sub: { ...text, fontSize: 16, lineHeight: 24, marginTop: 4, marginHorizontal: 20 },
  subApproved: { lineHeight: 23, marginTop: 2 },
  subReading: {
    color: c.surfaceAlt,
    fontSize: 17,
    lineHeight: 26,
    marginTop: 8,
    marginRight: 40,
  },
  rows: { marginTop: 12 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 56,
    marginHorizontal: 20,
    borderTopWidth: 1,
    borderTopColor: line,
  },
  rowArt: { width: 46, marginRight: 12, alignItems: 'center' },
  rowName: { ...nums, fontFamily: f.bold, fontSize: 16, lineHeight: 22 },
  rowNote: { ...text, color: c.muted, fontSize: 15, lineHeight: 22 },
  rowRx: { color: c.warningText, fontFamily: f.semibold },
  band: { marginTop: 14 },
  bandQuote: { marginTop: 8 },
  bandRows: { marginTop: 6 },
  bodyRows: { marginTop: 12 },
  actionsRows: { marginTop: 12 },
  noteRows: { marginTop: 8 },
  readingArt: { marginTop: 18, alignItems: 'center' },
  overlay: { position: 'absolute', top: 0, left: 0, right: 0, alignItems: 'center' },
  body: { ...text, fontSize: 16, lineHeight: 24, marginTop: 18, marginHorizontal: 20 },
  bodyAlone: { marginTop: 12 },
  quote: { flexDirection: 'row', gap: 14, marginTop: 14, marginLeft: 20, marginRight: 16 },
  avatar: { width: 56, marginTop: 2 },
  quoteText: { ...text, fontSize: 16, lineHeight: 24 },
  quoteBy: {
    ...text,
    color: c.muted,
    fontFamily: f.semibold,
    fontSize: 15,
    lineHeight: 22,
    marginTop: 2,
  },
  offer: { marginTop: 10, borderTopWidth: 1, borderTopColor: line, marginHorizontal: 20 },
  offerTitle: { ...nums, fontFamily: f.bold, fontSize: 17, lineHeight: 24, marginTop: 9 },
  offerHint: { ...text, color: c.muted, fontSize: 15, lineHeight: 22 },
  choices: { marginTop: 6, marginHorizontal: -8, gap: 2 },
  choice: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 66,
    paddingHorizontal: 12,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  choiceOn: { borderColor: c.ink, backgroundColor: c.surface },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: c.muted,
    backgroundColor: c.surface,
  },
  radioOn: { borderWidth: 7, borderColor: c.ink },
  choiceMid: { flex: 1, marginLeft: 14 },
  choiceLabel: { ...text, fontFamily: f.semibold, fontSize: 16, lineHeight: 22 },
  bar: { height: 8, borderRadius: 4, marginTop: 8, backgroundColor: onDark.muted },
  barOn: { backgroundColor: c.success },
  choicePrice: { ...display, fontSize: 22, lineHeight: 28 },
  items: {
    marginTop: 12,
    paddingTop: 9,
    gap: 4,
    marginHorizontal: 20,
    borderTopWidth: 1,
    borderTopColor: line,
  },
  item: { flexDirection: 'row', gap: 10 },
  itemText: { ...nums, fontSize: 16, lineHeight: 24 },
  total: {
    marginTop: 10,
    paddingTop: 9,
    marginHorizontal: 20,
    borderTopWidth: 1,
    borderTopColor: line,
  },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  totalName: { ...display, fontSize: 20, lineHeight: 28, marginTop: 4 },
  totalValue: { ...display, fontSize: 30, lineHeight: 36 },
  saving: { ...nums, color: c.success, fontFamily: f.semibold, fontSize: 15, lineHeight: 22 },
  track: {
    height: 6,
    borderRadius: 3,
    marginTop: 16,
    marginHorizontal: 20,
    overflow: 'hidden',
    backgroundColor: c.sand,
  },
  trackFill: { height: 6, backgroundColor: c.primary },
  status: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 24,
    marginHorizontal: 20,
    paddingTop: 13,
    borderTopWidth: 1,
    borderTopColor: onDark.line,
  },
  statusText: { ...nums, color: c.surface, fontFamily: f.semibold, fontSize: 16, lineHeight: 24 },
  error: {
    ...text,
    color: c.error,
    fontSize: 15,
    lineHeight: 22,
    marginTop: 10,
    marginHorizontal: 20,
  },
  actions: { marginTop: 16, gap: 12 },
  actionsReading: { marginTop: 32 },
  actionsApproved: { marginTop: 18, gap: 0 },
  actionsQuote: { marginTop: 20 },
  pair: { flexDirection: 'row', gap: 14, marginHorizontal: 20 },
  outline: {
    flex: 1,
    flexDirection: 'row',
    gap: 10,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    borderWidth: 2,
    borderColor: c.ink,
    backgroundColor: c.surface,
  },
  outlineTall: { minHeight: 56 },
  outlineDark: { borderColor: onDark.muted, backgroundColor: 'transparent' },
  outlineText: { ...text, fontFamily: f.bold, fontSize: 17, textAlign: 'center' },
  link: {
    alignSelf: 'center',
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 12,
    marginTop: 8,
  },
  linkText: { ...text, color: c.primary, fontFamily: f.semibold, fontSize: 16 },
  note: {
    ...text,
    color: c.muted,
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
    marginTop: 16,
    marginHorizontal: 20,
  },
});
