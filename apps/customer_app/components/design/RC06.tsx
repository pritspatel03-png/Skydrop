// RC-06 checkout: choose, confirming, declined. Sizes and colours are the ones in the RC-06 design.
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { theme } from '@skydrop/ui-native';
import { Icon, Scene } from '@skydrop/ui-native/src/art';
import { useT } from '../../lib/i18n';
import { Cta } from './RC01';
import { scenes } from './scenes-rc06';

const c = theme.colors;
const f = theme.fonts;
const line = '#E6DFD3'; // divider colour in the RC-06 design; no token for it
const shade = '#E3EAF2'; // shade on the right edge of the drawn receipt

type Frame = { title: string; amount?: string; banner: string; onBack: () => void };

function Page({ title, amount, banner, onBack, children }: Frame & { children: ReactNode }) {
  const t = useT();
  const insets = useSafeAreaInsets();
  return (
    <View style={[s.page, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <ScrollView contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
        <View style={s.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('back')}
            onPress={onBack}
            style={s.square}
          >
            <Icon name="back" />
          </Pressable>
          <Text accessibilityRole="header" style={s.headerTitle}>
            {title}
          </Text>
          {amount ? <Text style={s.headerAmount}>{amount}</Text> : null}
        </View>
        <Text style={s.banner}>{banner}</Text>
        {children}
      </ScrollView>
    </View>
  );
}

export type PayMethod = {
  key: string;
  name: string;
  sub: string;
  art: ReactNode;
  on: boolean;
  disabled?: boolean;
  onPress: () => void;
};

export function CheckoutChoose(
  p: Frame & {
    total?: string;
    rows: [string, string][];
    delivery?: [string, string];
    extraRows?: [string, string][];
    place: { art: ReactNode; name: string; mode: ReactNode; time: string };
    onChange: () => void;
    methods: PayMethod[];
    options?: ReactNode;
    cta: { label: string; disabled?: boolean; onPress: () => void };
    error?: string;
    footnote: string;
    loading?: ReactNode;
  },
) {
  const t = useT();
  const row = ([name, value]: [string, string]) => (
    <View key={name} style={s.line}>
      <Text style={[s.lineText, s.fill]}>{name}</Text>
      <Text style={s.lineText}>{value}</Text>
    </View>
  );
  return (
    <Page {...p}>
      <View style={s.receipt}>
        <View style={s.paper}>
          <View style={s.shade} />
          <Text style={s.toPay}>{t('toPay')}</Text>
          <Text style={s.total}>{p.total ?? '—'}</Text>
          <View style={s.parcel}>
            <Scene xml={scenes.parcel} width={108} height={103} />
          </View>
          <View style={s.lines}>
            {p.loading}
            {p.rows.map(row)}
            {p.delivery && (
              <>
                <View style={s.dots}>
                  <Scene xml={scenes.divider} width={312} height={3} />
                </View>
                {row(p.delivery)}
              </>
            )}
            {p.extraRows?.map(row)}
          </View>
        </View>
        <Scene xml={zigzag} width={350} height={8} />
      </View>

      <View style={s.place}>
        <View style={s.placeArt}>{p.place.art}</View>
        <View style={s.fill}>
          <Text style={s.placeName}>{p.place.name}</Text>
          {p.place.mode}
          <Text style={s.placeTime}>{p.place.time}</Text>
        </View>
        <Pressable accessibilityRole="button" onPress={p.onChange} style={s.change}>
          <Text style={s.changeText}>{t('change')}</Text>
        </Pressable>
      </View>

      <View accessibilityRole="radiogroup" style={s.methods}>
        {p.methods.map((m, i) => (
          <Pressable
            key={m.key}
            accessibilityRole="radio"
            accessibilityState={{ checked: m.on, disabled: !!m.disabled }}
            disabled={m.disabled}
            onPress={m.onPress}
            style={[s.method, { minHeight: i ? 76 : 84 }, m.on && s.methodOn]}
          >
            <View style={[s.radio, m.on && s.radioOn]} />
            <View style={s.methodArt}>{m.art}</View>
            <View style={s.fill}>
              <Text style={s.methodName}>{m.name}</Text>
              <Text style={s.methodSub}>{m.sub}</Text>
            </View>
          </Pressable>
        ))}
      </View>

      <View style={s.options}>{p.options}</View>
      {p.error ? (
        <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={s.error}>
          {p.error}
        </Text>
      ) : null}
      <View style={s.cta}>
        <Cta {...p.cta} />
      </View>
      <Text style={s.footnote}>{p.footnote}</Text>
    </Page>
  );
}

/** A tappable line between two dividers, like "Add a note for the hub". */
export function OptionRow(p: {
  icon: 'note' | 'time';
  label: string;
  onPress?: () => void;
  right?: ReactNode;
}) {
  const content = (
    <>
      {p.icon === 'note' ? <Scene xml={noteIcon} width={22} height={22} /> : <Icon name={p.icon} />}
      <Text style={s.optionText}>{p.label}</Text>
      {p.right ?? <Icon name="forward" size={20} color={c.muted} />}
    </>
  );
  return p.onPress ? (
    <Pressable accessibilityRole="button" onPress={p.onPress} style={s.option}>
      {content}
    </Pressable>
  ) : (
    <View style={s.option}>{content}</View>
  );
}

export function CheckoutConfirming(
  p: Frame & {
    steps: { label: string; value?: string; done: boolean }[];
    heading: string;
    sub: string;
    help?: { title: string; body: string };
    footnote?: string;
  },
) {
  const { width } = useWindowDimensions();
  return (
    <Page {...p}>
      <Scene xml={scenes.confirming} width={width} height={290} fit="slice" />
      <Text accessibilityRole="header" style={s.waitTitle}>
        {p.heading}
      </Text>
      <Text style={s.waitSub}>{p.sub}</Text>
      <View style={s.steps} accessibilityLiveRegion="polite">
        {p.steps.map((step) => (
          <View
            key={step.label}
            accessible
            accessibilityState={{ checked: step.done }}
            style={s.step}
          >
            {step.done ? (
              <Icon name="check" size={20} color={c.success} />
            ) : (
              <View style={s.ring} />
            )}
            <Text style={[s.stepText, !step.done && s.stepWaiting]}>{step.label}</Text>
            {step.value ? <Text style={s.stepValue}>{step.value}</Text> : null}
          </View>
        ))}
      </View>
      {p.help && (
        <View style={s.help}>
          <Text style={s.helpTitle}>{p.help.title}</Text>
          <Text style={s.helpBody}>{p.help.body}</Text>
        </View>
      )}
      {p.footnote ? <Text style={s.waitNote}>{p.footnote}</Text> : null}
    </Page>
  );
}

export function CheckoutDeclined(
  p: Frame & {
    heading: string;
    sub: string;
    saved?: { title: string; body: string };
    primary: { label: string; disabled?: boolean; onPress: () => void };
    secondary?: { label: string; onPress: () => void };
    link?: { label: string; onPress: () => void };
    footnote?: string;
  },
) {
  const { width } = useWindowDimensions();
  return (
    <Page {...p}>
      <Scene xml={scenes.declined} width={width} height={270} fit="slice" />
      <Text accessibilityRole="header" style={s.noTitle}>
        {p.heading}
      </Text>
      <Text style={s.noSub}>{p.sub}</Text>
      {p.saved && (
        <View style={s.saved}>
          <Text style={s.savedTitle}>{p.saved.title}</Text>
          <Text style={s.savedBody}>{p.saved.body}</Text>
        </View>
      )}
      <View style={s.noActions}>
        <Cta {...p.primary} />
        {p.secondary && (
          <Pressable accessibilityRole="button" onPress={p.secondary.onPress} style={s.outline}>
            <Text style={s.outlineText}>{p.secondary.label}</Text>
          </Pressable>
        )}
        {p.link && (
          <Pressable accessibilityRole="button" onPress={p.link.onPress} style={s.link}>
            <Text style={s.linkText}>{p.link.label}</Text>
          </Pressable>
        )}
      </View>
      {p.footnote ? <Text style={s.waitNote}>{p.footnote}</Text> : null}
    </Page>
  );
}

// The torn bottom edge of the receipt, as its own strip so the paper can grow with the cart.
// Not in the shared icon set; copied from the RC-06 design.
const noteIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="${c.ink}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h14v16H5zM8 9h8M8 13h5"/></svg>`;
const teeth = Array.from({ length: 36 }, (_, i) => (i % 2 ? 'l-9.72 -6' : 'l-9.72 6')).join('');
const zigzag = `<svg xmlns="http://www.w3.org/2000/svg" width="350" height="8" viewBox="0 243 350 8"><path d="M1 243H349V244${teeth}V243" fill="${c.surface}"/><path d="M349 243V244${teeth}V243" fill="none" stroke="${c.ink}" stroke-width="2" stroke-linejoin="round"/></svg>`;

const text = { includeFontPadding: false, color: c.ink, fontFamily: f.regular } as const;
const nums = { ...text, fontVariant: ['tabular-nums' as const] };
const display = { ...nums, fontFamily: f.heading };

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: c.background },
  content: { flexGrow: 1, paddingBottom: 12 },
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
  headerAmount: { ...nums, fontFamily: f.semibold, fontSize: 16 },
  banner: {
    ...text,
    color: c.surface,
    backgroundColor: c.ink,
    fontFamily: f.semibold,
    fontSize: 15,
    lineHeight: 20,
    minHeight: 32,
    paddingVertical: 6,
    paddingHorizontal: 12,
    textAlign: 'center',
  },
  receipt: { marginTop: 14, alignSelf: 'center', width: 350 },
  paper: {
    borderWidth: 2,
    borderBottomWidth: 0,
    borderColor: c.ink,
    backgroundColor: c.surface,
    minHeight: 243,
    paddingHorizontal: 16,
  },
  shade: { position: 'absolute', right: 0, top: 0, bottom: 0, width: 8, backgroundColor: shade },
  toPay: { ...text, color: c.muted, fontSize: 16, lineHeight: 22, marginTop: 12 },
  total: { ...display, fontSize: 54, lineHeight: 60, letterSpacing: -1.62, marginTop: -2 },
  parcel: { position: 'absolute', left: 200, top: 0 },
  lines: { marginTop: 14, paddingBottom: 8 },
  line: { flexDirection: 'row', gap: 10, minHeight: 26 },
  lineText: { ...nums, fontSize: 16, lineHeight: 24 },
  dots: { height: 3, marginTop: 4, marginBottom: 7 },
  place: {
    flexDirection: 'row',
    marginTop: 15,
    marginHorizontal: 20,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: line,
  },
  placeArt: { width: 54, marginTop: 4, marginRight: 16 },
  placeName: { ...text, fontFamily: f.bold, fontSize: 17, lineHeight: 24 },
  placeTime: { ...display, fontSize: 22, lineHeight: 28, marginTop: -2 },
  change: { minWidth: 44, height: 44, marginTop: -12, justifyContent: 'center' },
  changeText: { ...text, color: c.primary, fontFamily: f.semibold, fontSize: 16 },
  methods: { marginTop: 11, marginHorizontal: 12, gap: 6 },
  method: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  methodOn: { borderColor: c.ink, backgroundColor: c.surface },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: c.muted,
    backgroundColor: c.surface,
  },
  radioOn: { borderWidth: 7, borderColor: c.ink },
  methodArt: { width: 76, marginLeft: 12, marginRight: 10, alignItems: 'center' },
  methodName: { ...text, fontFamily: f.bold, fontSize: 16, lineHeight: 24 },
  methodSub: { ...nums, color: c.muted, fontSize: 15, lineHeight: 21 },
  options: { marginTop: 10, marginHorizontal: 20 },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 53,
    borderTopWidth: 1,
    borderTopColor: line,
  },
  optionText: { ...text, flex: 1, fontFamily: f.semibold, fontSize: 16 },
  error: {
    ...text,
    color: c.error,
    fontSize: 15,
    lineHeight: 22,
    marginTop: 8,
    marginHorizontal: 20,
  },
  cta: { marginTop: 14 },
  footnote: {
    ...nums,
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
    marginTop: 8,
    marginHorizontal: 20,
  },
  waitTitle: {
    ...display,
    fontSize: 32,
    lineHeight: 38,
    letterSpacing: -0.64,
    marginTop: 18,
    marginHorizontal: 20,
  },
  waitSub: { ...text, fontSize: 16, lineHeight: 24, marginTop: 6, marginHorizontal: 20 },
  steps: { marginTop: 14, marginHorizontal: 20 },
  step: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 44 },
  ring: { width: 20, height: 20, borderRadius: 10, borderWidth: 2.5, borderColor: c.muted },
  stepText: { ...text, flex: 1, fontSize: 17 },
  stepWaiting: { fontFamily: f.bold },
  stepValue: { ...nums, color: c.muted, fontSize: 16 },
  help: {
    marginTop: 10,
    marginHorizontal: 20,
    paddingTop: 13,
    borderTopWidth: 1,
    borderTopColor: line,
  },
  helpTitle: { ...text, fontFamily: f.bold, fontSize: 17, lineHeight: 24 },
  helpBody: { ...nums, fontSize: 16, lineHeight: 24, marginTop: 2 },
  waitNote: {
    ...text,
    color: c.muted,
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
    marginTop: 36,
    marginHorizontal: 20,
  },
  noTitle: {
    ...display,
    fontSize: 34,
    lineHeight: 40,
    letterSpacing: -0.68,
    marginTop: 18,
    marginHorizontal: 20,
  },
  noSub: { ...text, fontSize: 16, lineHeight: 24, marginTop: 6, marginHorizontal: 20 },
  saved: {
    marginTop: 18,
    marginHorizontal: 20,
    paddingTop: 11,
    borderTopWidth: 1,
    borderTopColor: line,
  },
  savedTitle: { ...display, fontSize: 20, lineHeight: 28 },
  savedBody: { ...nums, color: c.muted, fontSize: 16, lineHeight: 24, marginTop: 2 },
  noActions: { marginTop: 30, gap: 12 },
  outline: {
    minHeight: 56,
    marginHorizontal: 20,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: c.ink,
    backgroundColor: c.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  outlineText: { ...text, fontFamily: f.bold, fontSize: 17 },
  link: { minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  linkText: { ...text, color: c.primary, fontFamily: f.semibold, fontSize: 16 },
});
