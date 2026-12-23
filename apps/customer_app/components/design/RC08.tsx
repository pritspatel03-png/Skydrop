// RC-08 collect: arrived, door open, rate. Sizes and colours are the ones in the RC-08 design.
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { theme } from '@skydrop/ui-native';
import { Icon, Scene } from '@skydrop/ui-native/src/art';
import { useT } from '../../lib/i18n';
import { Cta } from './RC01';
import { scenes } from './scenes-rc08';

const c = theme.colors;
const f = theme.fonts;
const line = '#E6DFD3'; // divider colour in the RC-08 design; no token for it
const chip = '#F0E7D8'; // unpicked tag

function Page({ children, onBack }: { children: ReactNode; onBack?: () => void }) {
  const t = useT();
  const insets = useSafeAreaInsets();
  return (
    <View style={[s.page, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <ScrollView contentContainerStyle={s.content}>
        {children}
        {onBack && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('back')}
            onPress={onBack}
            style={s.back}
          >
            <Icon name="back" />
          </Pressable>
        )}
      </ScrollView>
    </View>
  );
}

function Outline({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={s.outline}>
      <Text style={s.outlineText}>{label}</Text>
    </Pressable>
  );
}

export function CollectCode(p: {
  onBack: () => void;
  art: ReactNode;
  title: string;
  sub: string;
  code?: { label: string; digits: string; hint?: string; square?: ReactNode };
  loading?: ReactNode;
  until?: { title: string; body?: string };
  action?: { label: string; onPress: () => void };
  footnote?: string;
}) {
  return (
    <Page onBack={p.onBack}>
      <View style={s.art}>{p.art}</View>
      <Text accessibilityRole="header" style={s.title}>
        {p.title}
      </Text>
      <Text style={s.sub}>{p.sub}</Text>
      {p.loading}
      {p.code && (
        <View style={s.band}>
          <View style={s.fill}>
            <Text style={s.codeLabel}>{p.code.label}</Text>
            <Text
              style={s.code}
              adjustsFontSizeToFit
              numberOfLines={1}
              accessibilityLabel={p.code.digits.split('').join(' ')}
            >
              {p.code.digits}
            </Text>
            {p.code.hint ? <Text style={s.hint}>{p.code.hint}</Text> : null}
          </View>
          {p.code.square}
        </View>
      )}
      {p.until && (
        <View style={s.until}>
          <Text style={s.untilTitle}>{p.until.title}</Text>
          {p.until.body ? <Text style={s.untilBody}>{p.until.body}</Text> : null}
        </View>
      )}
      <View style={s.grow} />
      {p.action && (
        <View style={[s.action, s.lift]}>
          <Outline {...p.action} />
        </View>
      )}
      {p.footnote ? <Text style={s.foot}>{p.footnote}</Text> : null}
    </Page>
  );
}

export function DoorOpen(p: {
  onBack: () => void;
  art: ReactNode;
  title: string;
  sub: string;
  listTitle: string;
  items: { art: ReactNode; name: string; qty: string }[];
  primary: { label: string; onPress: () => void };
  secondary: { label: string; onPress: () => void };
  note: string;
}) {
  return (
    <Page onBack={p.onBack}>
      {p.art}
      <Text accessibilityRole="header" style={[s.title, s.titleOpen]}>
        {p.title}
      </Text>
      <Text style={s.openSub}>{p.sub}</Text>
      <Text style={s.listTitle}>{p.listTitle}</Text>
      <View style={s.list}>
        {p.items.map((item) => (
          <View key={item.name} style={s.item}>
            <View style={s.itemArt}>{item.art}</View>
            <Text style={s.itemName}>{item.name}</Text>
            <Text style={s.itemQty}>{item.qty}</Text>
          </View>
        ))}
      </View>
      <View style={s.openActions}>
        <Cta {...p.primary} />
        <Outline {...p.secondary} />
      </View>
      <Text style={s.foot}>{p.note}</Text>
    </Page>
  );
}

export function RateView(p: {
  title: string;
  sub: string;
  stars: number;
  onStars: (n: number) => void;
  starsText?: string;
  tags?: { label: string; on: boolean }[];
  field?: string;
  primary?: { label: string; disabled?: boolean; onPress: () => void };
  secondary?: { label: string; onPress: () => void };
  thanks?: string;
  footnote?: string;
}) {
  const t = useT();
  return (
    <Page>
      <Scene xml={scenes.rate} width={390} height={290} fit="slice" />
      <Text accessibilityRole="header" style={[s.title, s.titleRate]}>
        {p.title}
      </Text>
      <Text style={s.rateSub}>{p.sub}</Text>
      {p.thanks ? (
        <Text style={s.thanks} accessibilityLiveRegion="polite">
          {p.thanks}
        </Text>
      ) : (
        <>
          <View accessibilityRole="radiogroup" style={s.stars}>
            {[1, 2, 3, 4, 5].map((n) => (
              <Pressable
                key={n}
                accessibilityRole="radio"
                accessibilityState={{ checked: n === p.stars }}
                accessibilityLabel={t('starLabel', { n })}
                onPress={() => p.onStars(n)}
                style={s.star}
              >
                <Scene xml={n <= p.stars ? scenes.starOn : scenes.starOff} width={56} height={56} />
              </Pressable>
            ))}
          </View>
          <Text style={s.starsText}>{p.starsText}</Text>
        </>
      )}
      {p.tags && (
        <View style={s.tags}>
          {p.tags.map((tag) => (
            <Text key={tag.label} style={[s.tag, tag.on && s.tagOn]}>
              {tag.label}
            </Text>
          ))}
        </View>
      )}
      {p.field ? <Text style={s.field}>{p.field}</Text> : null}
      <View style={s.grow} />
      {p.primary && (
        <View style={s.action}>
          <Cta {...p.primary} />
        </View>
      )}
      {p.secondary && (
        <Pressable accessibilityRole="button" onPress={p.secondary.onPress} style={s.plain}>
          <Text style={s.plainText}>{p.secondary.label}</Text>
        </Pressable>
      )}
      {p.footnote ? <Text style={s.foot}>{p.footnote}</Text> : null}
    </Page>
  );
}

const text = { includeFontPadding: false, color: c.ink, fontFamily: f.regular } as const;
const nums = { ...text, fontVariant: ['tabular-nums' as const] };
const display = { ...nums, fontFamily: f.heading };

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: c.background },
  content: { flexGrow: 1, paddingBottom: 12 },
  fill: { flex: 1 },
  grow: { flexGrow: 1 },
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
  art: { minHeight: 340, overflow: 'hidden', backgroundColor: c.sandSoft },
  title: {
    ...display,
    fontSize: 36,
    lineHeight: 42,
    letterSpacing: -0.72,
    marginTop: 12,
    marginHorizontal: 20,
  },
  sub: { ...nums, fontSize: 16, lineHeight: 24, marginTop: 2, marginHorizontal: 20 },
  band: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 16,
    paddingHorizontal: 20,
    paddingVertical: 16,
    minHeight: 196,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: line,
    backgroundColor: c.surface,
  },
  codeLabel: { ...text, color: c.muted, fontSize: 16, lineHeight: 22 },
  code: { ...display, fontSize: 72, lineHeight: 82, marginTop: 2 },
  hint: { ...text, fontSize: 16, lineHeight: 23, marginTop: 10, maxWidth: 180 },
  until: { marginTop: 14, marginHorizontal: 20 },
  untilTitle: { ...display, fontSize: 20, lineHeight: 28 },
  untilBody: { ...text, color: c.muted, fontSize: 16, lineHeight: 24, marginTop: 2 },
  action: { marginTop: 12 },
  lift: { marginBottom: 14 },
  outline: {
    minHeight: 52,
    marginHorizontal: 20,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: c.ink,
    backgroundColor: c.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  outlineText: { ...text, fontFamily: f.bold, fontSize: 17 },
  foot: {
    ...text,
    color: c.muted,
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
    marginTop: 12,
    marginHorizontal: 20,
  },
  titleOpen: { marginTop: 14 },
  openSub: { ...text, fontSize: 17, lineHeight: 25, marginTop: 4, marginHorizontal: 20 },
  listTitle: {
    ...text,
    fontFamily: f.semibold,
    fontSize: 16,
    lineHeight: 22,
    marginTop: 15,
    marginHorizontal: 20,
  },
  list: {
    marginTop: 6,
    marginHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: line,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 60,
    borderTopWidth: 1,
    borderTopColor: line,
  },
  itemArt: { width: 50, alignItems: 'center', marginRight: 16 },
  itemName: { ...text, flex: 1, fontFamily: f.semibold, fontSize: 17, lineHeight: 24 },
  itemQty: { ...nums, color: c.muted, fontSize: 16, lineHeight: 24 },
  openActions: { marginTop: 27, gap: 10 },
  titleRate: { marginTop: 13 },
  rateSub: {
    ...nums,
    color: c.muted,
    fontSize: 16,
    lineHeight: 24,
    marginTop: 2,
    marginHorizontal: 20,
  },
  thanks: {
    ...text,
    fontFamily: f.bold,
    fontSize: 17,
    textAlign: 'center',
    marginTop: 32,
    marginHorizontal: 20,
  },
  stars: {
    flexDirection: 'row',
    marginTop: 16,
    paddingTop: 19,
    marginHorizontal: 10,
    borderTopWidth: 1,
    borderTopColor: line,
  },
  star: { flex: 1, height: 64, alignItems: 'center', justifyContent: 'center' },
  starsText: {
    ...nums,
    fontFamily: f.bold,
    fontSize: 17,
    lineHeight: 24,
    textAlign: 'center',
    marginTop: 4,
  },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 16, marginHorizontal: 20 },
  tag: {
    ...text,
    height: 44,
    paddingHorizontal: 14,
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: chip,
    fontFamily: f.semibold,
    fontSize: 16,
    lineHeight: 44,
  },
  tagOn: { backgroundColor: c.ink, color: c.surface },
  field: {
    ...text,
    color: c.muted,
    fontSize: 16,
    lineHeight: 52,
    height: 52,
    marginTop: 16,
    marginHorizontal: 20,
    borderBottomWidth: 2,
    borderBottomColor: c.ink,
  },
  plain: { minHeight: 44, alignItems: 'center', justifyContent: 'center', marginTop: 4 },
  plainText: { ...text, fontFamily: f.semibold, fontSize: 16 },
});
