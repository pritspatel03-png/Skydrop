// RC-09 account: saved addresses, privacy, offline. Sizes and colours are the ones in the RC-09 design.
// Gallery only: the app has no screens, endpoints or offline detection for these yet.
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { theme } from '@skydrop/ui-native';
import type { IconName } from '@skydrop/shared/art';
import { Icon } from '@skydrop/ui-native/src/art';
import { useT } from '../../lib/i18n';
import { TabBar, TABS } from '../TabBar';
import { Cta } from './RC01';

const c = theme.colors;
const f = theme.fonts;
const line = '#E6DFD3'; // divider colour in the RC-09 design; no token for it
const none = () => {};

function Page({ tab, children }: { tab: number; children: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[s.page, { paddingTop: insets.top }]}>
      <ScrollView contentContainerStyle={s.content}>{children}</ScrollView>
      <TabBar
        state={{ index: tab, routes: TABS.map((x) => ({ name: x.name, key: x.name })) }}
        navigateToTab={none}
      />
    </View>
  );
}

function Header({ title, right }: { title: string; right?: string }) {
  const t = useT();
  return (
    <View style={s.header}>
      <Pressable accessibilityRole="button" accessibilityLabel={t('back')} style={s.backBox}>
        <Icon name="back" />
      </Pressable>
      <Text style={s.headerTitle}>{title}</Text>
      {right ? <Text style={s.headerRight}>{right}</Text> : null}
    </View>
  );
}

export type Address = {
  name: string;
  tag?: string;
  address: string;
  art: ReactNode;
  artTop: number;
  height: number;
  walk: ReactNode;
  walkText: string;
  byBike?: boolean;
};

export function Addresses(p: {
  title: string;
  count: string;
  heading: string;
  rows: Address[];
  add: string;
}) {
  const t = useT();
  return (
    <Page tab={3}>
      <Header title={p.title} right={p.count} />
      <Text accessibilityRole="header" style={s.h1}>
        {p.heading}
      </Text>
      <View style={s.list}>
        {p.rows.map((row) => (
          <View key={row.name} style={[s.address, { minHeight: row.height }]}>
            <View style={[s.addressArt, { top: row.artTop }]}>{row.art}</View>
            <View style={s.nameRow}>
              <Text style={s.name}>{row.name}</Text>
              {row.tag ? <Text style={s.tag}>{row.tag}</Text> : null}
            </View>
            <Text style={s.addressText}>{row.address}</Text>
            <View style={s.grow} />
            {row.walk}
            <Text style={[s.walkText, row.byBike && s.byBike]}>{row.walkText}</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${t('edit')} ${row.name}`}
              style={s.edit}
            >
              <Icon name="edit" />
            </Pressable>
          </View>
        ))}
      </View>
      <View style={s.grow} />
      <View style={s.add}>
        <Cta label={p.add} onPress={none} />
      </View>
    </Page>
  );
}

export function Privacy(p: {
  title: string;
  heading: string;
  rows: { name: string; why: string; keep: string; tone?: 'choice' | 'never'; bar: ReactNode }[];
  download: string;
  remove: string;
  ask: string;
}) {
  return (
    <Page tab={3}>
      <Header title={p.title} />
      <Text accessibilityRole="header" style={s.h1Privacy}>
        {p.heading}
      </Text>
      <View style={s.kept}>
        {p.rows.map((row) => (
          <View key={row.name} style={s.keptRow}>
            <Text style={s.keptName}>{row.name}</Text>
            <Text style={s.keptWhy}>{row.why}</Text>
            <Text
              style={[
                s.keep,
                row.tone === 'choice' && { color: c.primary },
                row.tone === 'never' && { color: c.success },
              ]}
            >
              {row.keep}
            </Text>
            <View style={s.bar}>{row.bar}</View>
          </View>
        ))}
      </View>
      <Pressable accessibilityRole="button" style={s.download}>
        <Icon name="download" />
        <Text style={s.downloadText}>{p.download}</Text>
      </Pressable>
      <View style={s.links}>
        <Pressable accessibilityRole="button" style={s.link}>
          <Text style={[s.linkText, { color: c.error }]}>{p.remove}</Text>
        </Pressable>
        <Pressable accessibilityRole="link" style={s.link}>
          <Text style={[s.linkText, { color: c.primary }]}>{p.ask}</Text>
        </Pressable>
      </View>
    </Page>
  );
}

export function Offline(p: {
  art: ReactNode;
  title: string;
  body: string;
  still: string;
  rows: { icon: IconName; name: string; sub: string; code?: string; action?: string }[];
  last: string;
  retry: string;
  auto: string;
}) {
  return (
    <Page tab={0}>
      {p.art}
      <Text accessibilityRole="header" style={s.h1Offline}>
        {p.title}
      </Text>
      <Text style={s.body}>{p.body}</Text>
      <Text style={s.still}>{p.still}</Text>
      <View style={s.works}>
        {p.rows.map((row) => (
          <View key={row.name} style={s.work}>
            <Icon name={row.icon} />
            <View style={s.workText}>
              <Text style={s.workName}>{row.name}</Text>
              <Text style={s.workSub}>{row.sub}</Text>
            </View>
            {row.code ? <Text style={s.code}>{row.code}</Text> : null}
            {row.action ? (
              <Pressable accessibilityRole="button" style={s.call}>
                <Text style={[s.linkText, { color: c.primary }]}>{row.action}</Text>
              </Pressable>
            ) : null}
          </View>
        ))}
      </View>
      <Text style={s.last}>{p.last}</Text>
      <View style={s.retry}>
        <Cta label={p.retry} onPress={none} />
      </View>
      <Text style={s.auto}>{p.auto}</Text>
    </Page>
  );
}

const text = { includeFontPadding: false, color: c.ink, fontFamily: f.regular } as const;
const nums = { ...text, fontVariant: ['tabular-nums' as const] };
const display = { ...nums, fontFamily: f.heading };

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: c.background },
  content: { flexGrow: 1 },
  grow: { flexGrow: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 48,
    marginTop: 10,
    paddingLeft: 12,
    paddingRight: 20,
    gap: 4,
  },
  backBox: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { ...text, flex: 1, fontFamily: f.semibold, fontSize: 16 },
  headerRight: { ...nums, color: c.muted, fontSize: 16 },
  h1: { ...display, fontSize: 28, lineHeight: 34, marginTop: 5, marginHorizontal: 20 },
  list: { marginTop: 17, borderBottomWidth: 1, borderBottomColor: line },
  address: {
    borderTopWidth: 1,
    borderTopColor: line,
    paddingTop: 13,
    paddingLeft: 136,
    paddingRight: 14,
    paddingBottom: 14,
  },
  addressArt: { position: 'absolute', left: 16 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  name: { ...display, fontSize: 20, lineHeight: 26 },
  tag: { ...text, color: c.success, fontFamily: f.semibold, fontSize: 15, lineHeight: 22 },
  addressText: { ...text, fontSize: 16, lineHeight: 23, marginTop: 4, width: 216 },
  walkText: { ...nums, fontFamily: f.semibold, fontSize: 15, lineHeight: 22, marginTop: 2 },
  byBike: { color: c.warningText },
  edit: {
    position: 'absolute',
    right: 10,
    top: 6,
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  add: { marginTop: 24, marginBottom: 20 },
  h1Privacy: { ...display, fontSize: 32, lineHeight: 38, marginTop: 4, marginHorizontal: 20 },
  kept: {
    marginTop: 17,
    marginHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: line,
  },
  keptRow: { minHeight: 80 },
  keptName: { ...text, fontFamily: f.bold, fontSize: 17, lineHeight: 23 },
  keptWhy: { ...text, color: c.muted, fontSize: 15, lineHeight: 21 },
  keep: {
    ...nums,
    position: 'absolute',
    right: 0,
    top: 8,
    fontFamily: f.bold,
    fontSize: 17,
    lineHeight: 24,
  },
  bar: { marginTop: 7 },
  download: {
    flexDirection: 'row',
    gap: 16,
    height: 52,
    marginTop: 16,
    marginHorizontal: 20,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: c.ink,
    backgroundColor: c.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  downloadText: { ...text, fontFamily: f.bold, fontSize: 17 },
  links: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6,
    marginHorizontal: 20,
    marginBottom: 8,
  },
  link: { minHeight: 48, justifyContent: 'center' },
  linkText: { ...text, fontFamily: f.semibold, fontSize: 16 },
  h1Offline: { ...display, fontSize: 40, lineHeight: 46, marginTop: 13, marginHorizontal: 20 },
  body: { ...nums, fontSize: 17, lineHeight: 25, marginTop: 2, marginHorizontal: 20 },
  still: {
    ...text,
    fontFamily: f.semibold,
    fontSize: 16,
    lineHeight: 22,
    marginTop: 13,
    marginHorizontal: 20,
  },
  works: { marginTop: 5, marginHorizontal: 20, borderBottomWidth: 1, borderBottomColor: line },
  work: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 64,
    borderTopWidth: 1,
    borderTopColor: line,
  },
  workText: { flex: 1, marginLeft: 16 },
  workName: { ...nums, fontFamily: f.bold, fontSize: 16, lineHeight: 22 },
  workSub: { ...nums, color: c.muted, fontSize: 15, lineHeight: 21 },
  code: { ...display, fontSize: 30, lineHeight: 44 },
  call: { minWidth: 48, minHeight: 48, alignItems: 'flex-end', justifyContent: 'center' },
  last: {
    ...nums,
    color: c.muted,
    fontSize: 15,
    lineHeight: 22,
    marginTop: 10,
    marginHorizontal: 20,
  },
  retry: { marginTop: 14 },
  auto: {
    ...text,
    color: c.muted,
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
    marginTop: 10,
    marginHorizontal: 20,
    marginBottom: 8,
  },
});
