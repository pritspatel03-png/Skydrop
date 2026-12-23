// RC-07 tracking: drone, around a zone, bike, why the time changed. Sizes and colours are the design's.
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { theme } from '@skydrop/ui-native';
import { Icon } from '@skydrop/ui-native/src/art';
import { useT } from '../../lib/i18n';
import { Cta } from './RC01';

const c = theme.colors;
const f = theme.fonts;
const line = '#E6DFD3'; // divider colour in the RC-07 design; no token for it
const handle = '#CDBC9F'; // drag handle of the sheet

export type TrackStep = { label: string; at: string; done: boolean; now: boolean };

export function TrackView(p: {
  map: ReactNode;
  orderNumber?: string;
  onBack: () => void;
  time: ReactNode;
  updated?: ReactNode;
  onWhy?: () => void;
  vehicleArt?: ReactNode;
  heading: string;
  sub?: string;
  muted?: boolean;
  mode?: ReactNode;
  code?: { label: string; value: string; hint: string };
  steps?: TrackStep[];
  place?: { art: ReactNode; name: string; sub?: string };
  note?: string;
  primary?: { label: string; icon?: 'call'; onPress: () => void };
  links?: { label: string; onPress: () => void }[];
  footnote?: string;
}) {
  const t = useT();
  const insets = useSafeAreaInsets();
  return (
    <View style={[s.page, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <ScrollView contentContainerStyle={s.content}>
        <View style={s.map}>
          {p.map}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('back')}
            onPress={p.onBack}
            style={s.back}
          >
            <Icon name="back" />
          </Pressable>
          {p.orderNumber ? <Text style={s.number}>{p.orderNumber}</Text> : null}
        </View>
        <View style={s.head}>
          <Text style={s.arrives}>{t('arrives')}</Text>
          {p.updated}
          <View style={s.fill} />
          {p.onWhy && (
            <Pressable accessibilityRole="button" onPress={p.onWhy} style={[s.why, s.whyTop]}>
              <Text style={s.link}>{t('whyTime')}</Text>
            </Pressable>
          )}
        </View>
        <View style={s.time}>{p.time}</View>

        <View style={[s.who, !!p.vehicleArt && s.whoArt]}>
          {p.vehicleArt ? <View style={s.avatar}>{p.vehicleArt}</View> : null}
          <View style={s.fill} accessibilityLiveRegion="polite">
            <Text accessibilityRole="header" style={s.heading}>
              {p.heading}
            </Text>
            {p.mode}
            {p.sub ? <Text style={[s.sub, p.muted && s.muted]}>{p.sub}</Text> : null}
          </View>
        </View>

        {p.code && (
          <View style={s.code}>
            <View style={s.codeLeft}>
              <Text style={s.codeLabel}>{p.code.label}</Text>
              <Text style={s.codeValue}>{p.code.value}</Text>
            </View>
            <Text style={s.codeHint}>{p.code.hint}</Text>
          </View>
        )}

        {p.steps && (
          <View style={s.steps}>
            {p.steps.map((step) => (
              <View key={step.label} style={s.step}>
                <View style={s.stepTop}>
                  {step.done && <Icon name="check" size={16} color={c.success} />}
                  <Text style={[s.stepLabel, step.now && s.stepNow]}>{step.label}</Text>
                </View>
                <Text style={s.stepAt}>{step.at}</Text>
              </View>
            ))}
          </View>
        )}
        {p.place && (
          <View style={s.place}>
            <View style={s.placeArt}>{p.place.art}</View>
            <View style={s.fill}>
              <Text style={s.placeName}>{p.place.name}</Text>
              {p.place.sub ? <Text style={s.placeSub}>{p.place.sub}</Text> : null}
            </View>
          </View>
        )}
        {p.note ? <Text style={s.note}>{p.note}</Text> : null}

        <View style={s.grow} />
        {p.primary && (
          <View style={s.cta}>
            <Cta {...p.primary} />
          </View>
        )}
        {p.links && (
          <View style={s.links}>
            {p.links.map((l) => (
              <Pressable key={l.label} accessibilityRole="button" onPress={l.onPress} style={s.why}>
                <Text style={s.link}>{l.label}</Text>
              </Pressable>
            ))}
          </View>
        )}
        {p.footnote ? <Text style={s.footnote}>{p.footnote}</Text> : null}
      </ScrollView>
    </View>
  );
}

export function WhySheet(p: {
  title: string;
  body?: string;
  graph?: ReactNode;
  rows?: { name: string; sub: string; value: string; now?: boolean }[];
  note?: string;
  primary: { label: string; onPress: () => void };
  secondary?: { label: string; onPress: () => void };
  footnote?: string;
}) {
  return (
    <View style={s.sheet}>
      <View style={s.handle} />
      <Text accessibilityRole="header" style={s.sheetTitle}>
        {p.title}
      </Text>
      {p.body ? <Text style={s.sheetBody}>{p.body}</Text> : null}
      {p.graph ? <View style={s.graph}>{p.graph}</View> : null}
      {p.rows && (
        <View style={s.rows}>
          {p.rows.map((r) => (
            <View key={r.name} style={s.row}>
              <View style={s.fill}>
                <Text style={[s.rowName, r.now && s.stepNow]}>{r.name}</Text>
                <Text style={s.rowSub}>{r.sub}</Text>
              </View>
              <Text style={s.rowValue}>{r.value}</Text>
            </View>
          ))}
        </View>
      )}
      {p.note ? <Text style={s.sheetNote}>{p.note}</Text> : null}
      <View style={s.sheetActions}>
        <Pressable accessibilityRole="button" onPress={p.primary.onPress} style={s.dark}>
          <Text style={s.darkText}>{p.primary.label}</Text>
        </Pressable>
        {p.secondary && (
          <Pressable accessibilityRole="button" onPress={p.secondary.onPress} style={s.outline}>
            <Text style={s.outlineText}>{p.secondary.label}</Text>
          </Pressable>
        )}
      </View>
      {p.footnote ? <Text style={s.sheetFoot}>{p.footnote}</Text> : null}
    </View>
  );
}

const text = { includeFontPadding: false, color: c.ink, fontFamily: f.regular } as const;
const nums = { ...text, fontVariant: ['tabular-nums' as const] };
const display = { ...nums, fontFamily: f.heading };

export const trackText = StyleSheet.create({
  time: { ...display, fontSize: 52, lineHeight: 58, letterSpacing: -1.82 },
});

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: c.background },
  content: { flexGrow: 1, paddingBottom: 28 },
  fill: { flex: 1 },
  grow: { flexGrow: 1 },
  map: { height: 392, overflow: 'hidden', backgroundColor: c.sandSoft },
  back: {
    position: 'absolute',
    left: 12,
    top: 12,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: c.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  number: {
    ...nums,
    position: 'absolute',
    right: 12,
    top: 12,
    height: 44,
    borderRadius: 22,
    paddingHorizontal: 16,
    backgroundColor: c.surface,
    fontFamily: f.semibold,
    fontSize: 16,
    lineHeight: 44,
    overflow: 'hidden',
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 30,
    marginTop: 6,
    marginHorizontal: 20,
  },
  arrives: { ...text, color: c.muted, fontSize: 16, lineHeight: 22 },
  why: { minHeight: 44, minWidth: 44, justifyContent: 'center' },
  whyTop: { top: 3 },
  link: { ...text, color: c.primary, fontFamily: f.semibold, fontSize: 16 },
  time: { marginTop: -6, marginHorizontal: 20 },
  who: { marginTop: 8, marginHorizontal: 20 },
  whoArt: { flexDirection: 'row', gap: 16 },
  avatar: {
    width: 76,
    height: 76,
    borderRadius: 38,
    marginTop: 2,
    overflow: 'hidden',
    alignItems: 'center',
    backgroundColor: c.warningTint,
  },
  heading: { ...text, fontFamily: f.bold, fontSize: 19, lineHeight: 26 },
  sub: { ...nums, fontSize: 16, lineHeight: 24, marginTop: 2 },
  muted: { color: c.muted },
  code: {
    flexDirection: 'row',
    marginTop: 16,
    paddingHorizontal: 20,
    paddingVertical: 10,
    minHeight: 104,
    borderTopWidth: 1,
    borderTopColor: line,
    backgroundColor: c.surface,
  },
  codeLeft: { width: 150 },
  codeLabel: { ...text, color: c.muted, fontSize: 16, lineHeight: 22 },
  codeValue: { ...display, fontSize: 48, lineHeight: 56, letterSpacing: 0.96 },
  codeHint: { ...text, flex: 1, fontSize: 16, lineHeight: 24, marginTop: 6 },
  steps: {
    flexDirection: 'row',
    marginTop: 12,
    marginHorizontal: 20,
    paddingTop: 11,
    paddingBottom: 15,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: line,
  },
  step: { flex: 1 },
  stepTop: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  stepLabel: { ...text, fontSize: 15, lineHeight: 21 },
  stepNow: { fontFamily: f.bold },
  stepAt: { ...nums, color: c.muted, fontSize: 15, lineHeight: 21 },
  place: { flexDirection: 'row', gap: 16, marginTop: 9, marginHorizontal: 20 },
  placeArt: { width: 50, marginLeft: 2 },
  placeName: { ...nums, fontFamily: f.bold, fontSize: 17, lineHeight: 24 },
  placeSub: { ...nums, color: c.muted, fontSize: 16, lineHeight: 23 },
  note: {
    ...text,
    color: c.muted,
    fontSize: 15,
    lineHeight: 22,
    marginTop: 9,
    marginHorizontal: 20,
  },
  cta: { marginTop: 8 },
  links: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
    marginHorizontal: 20,
  },
  footnote: {
    ...text,
    color: c.muted,
    fontSize: 12,
    textAlign: 'center',
    marginTop: 12,
  },
  sheet: {
    backgroundColor: c.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingBottom: 10,
  },
  handle: {
    alignSelf: 'center',
    width: 48,
    height: 5,
    borderRadius: 3,
    marginTop: 10,
    backgroundColor: handle,
  },
  sheetTitle: {
    ...display,
    fontSize: 30,
    lineHeight: 36,
    letterSpacing: -0.6,
    marginTop: 13,
    marginHorizontal: 20,
  },
  sheetBody: { ...text, fontSize: 16, lineHeight: 24, marginTop: 10, marginHorizontal: 20 },
  graph: { marginTop: 10 },
  rows: {
    marginTop: 6,
    marginHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: line,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 58,
    borderTopWidth: 1,
    borderTopColor: line,
  },
  rowName: { ...nums, fontFamily: f.semibold, fontSize: 16, lineHeight: 22 },
  rowSub: { ...nums, color: c.muted, fontSize: 15, lineHeight: 21 },
  rowValue: { ...display, fontSize: 20, lineHeight: 26 },
  sheetNote: {
    ...nums,
    color: c.muted,
    fontSize: 15,
    lineHeight: 22,
    marginTop: 9,
    marginHorizontal: 20,
  },
  sheetActions: { marginTop: 12, marginHorizontal: 20, gap: 8 },
  dark: {
    minHeight: 56,
    borderRadius: 16,
    backgroundColor: c.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  darkText: { ...text, color: c.surface, fontFamily: f.bold, fontSize: 17 },
  outline: {
    minHeight: 56,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: c.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  outlineText: { ...nums, fontFamily: f.bold, fontSize: 17 },
  sheetFoot: {
    ...nums,
    color: c.muted,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    marginTop: 6,
  },
});
