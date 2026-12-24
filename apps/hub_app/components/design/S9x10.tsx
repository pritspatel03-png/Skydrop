// S9x-10 check a rental back in (tablet) and S9x-09 the rider collects one (phone). Sizes and colours are the design's.
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { theme } from '@skydrop/ui-native';
import { Scene } from '@skydrop/ui-native/src/art';
import { scenes } from './scenes-s9x09';
import { Primary, type Press } from './RH13';

const c = theme.colors;
const f = theme.fonts;
// Inks of the design; no tokens for them.
const slate = '#4A5568';
const rule = '#E6DFD3';
const blue = '#1659D6';

const Check = ({ size, color = c.success, width = 3 }: { size: number; color?: string; width?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round"><Path d="M5 12.5l4.5 4.5L19 7.5" /></Svg>
);
const Icon = ({ d, size }: { d: string; size: number }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={c.ink} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><Path d={d} /></Svg>
);

export interface Part { label: string; on: boolean; onToggle: () => void }
export type Result = 'fine' | 'dirty' | 'missing' | 'damaged';
const RESULTS: [Result, string, string][] = [
  ['fine', 'Fine', 'Normal wear is fine'],
  ['dirty', 'Dirty', 'We clean it, no charge'],
  ['missing', 'Missing', 'A part is not here'],
  ['damaged', 'Damaged', 'A second person looks'],
];

export function HubCheckIn(p: {
  title: string;
  sub: string;
  corner: Press;
  /** Asked for before anything else; the rest waits for the right tag. */
  scan?: ReactNode;
  before: { label: string; view: ReactNode };
  now: { label: string; view: ReactNode };
  parts: Part[];
  change?: Press;
  result?: Result;
  blocked: (r: Result) => boolean;
  onResult: (r: Result) => void;
  note?: string;
  more?: string;
  error?: string;
  save: Press;
}) {
  const here = p.parts.every((x) => x.on);
  return (
    <ScrollView style={s.page} contentContainerStyle={s.body} keyboardShouldPersistTaps="handled">
      <View style={s.head}>
        <Text accessibilityRole="header" style={s.title}>{p.title}</Text>
        <Text numberOfLines={1} style={s.sub}>{p.sub}</Text>
        <Pressable accessibilityRole="button" onPress={p.corner.onPress} style={s.corner}>
          <Icon size={22} d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M8 8v8M12 8v8M16 8v8" />
          <Text style={s.cornerText}>{p.corner.label}</Text>
        </Pressable>
      </View>
      {p.scan ?? (
        <>
          <View style={s.photos}>
            {[p.before, p.now].map((x) => (
              <View key={x.label} style={s.photo}>
                {x.view}
                <Text style={[s.chip, { left: 14, top: 14 }]}>{x.label}</Text>
              </View>
            ))}
          </View>
          <View style={s.parts}>
            <Text style={s.partsTitle}>{here ? 'All parts are here' : 'Tick each part'}</Text>
            {p.parts.map((x) => (
              <Pressable key={x.label} accessibilityRole="checkbox" accessibilityState={{ checked: x.on }} onPress={x.onToggle} style={s.part}>
                {x.on ? <Check size={22} /> : <View style={s.box} />}
                <Text style={s.partText}>{x.label}</Text>
              </Pressable>
            ))}
            {p.change && <Pressable accessibilityRole="button" onPress={p.change.onPress} style={s.change}><Text style={s.link}>{p.change.label}</Text></Pressable>}
          </View>
          <Text accessibilityRole="header" style={s.h2}>How did it come back?</Text>
          <View accessibilityRole="radiogroup" style={s.results}>
            {RESULTS.map(([key, label, what]) => {
              const on = p.result === key;
              const off = p.blocked(key);
              return (
                <Pressable key={key} accessibilityRole="radio" accessibilityState={{ checked: on, disabled: off }} disabled={off} onPress={() => p.onResult(key)}
                  style={[s.result, on && { backgroundColor: c.ink }, off && { opacity: 0.4 }]}>
                  <Text style={[s.resultName, on && { color: '#FFFFFF' }]}>{label}</Text>
                  <Text style={[s.resultText, on && { color: '#E8EEF7' }]}>{what}</Text>
                </Pressable>
              );
            })}
          </View>
          <View style={s.foot}>
            <View style={s.notes}>
              <Text accessibilityRole={p.error ? 'alert' : undefined} style={[s.note, !!p.error && { color: '#A3222D' }]}>{p.error || p.note}</Text>
              {!!p.more && <Text style={s.more}>{p.more}</Text>}
            </View>
            <Pressable accessibilityRole="button" accessibilityState={{ disabled: p.save.disabled }} disabled={p.save.disabled} onPress={p.save.onPress} style={[s.save, p.save.disabled && { opacity: 0.5 }]}>
              <Text style={s.saveText}>{p.save.label}</Text>
            </Pressable>
          </View>
        </>
      )}
    </ScrollView>
  );
}

export function PhonePickup(p: {
  title: string;
  onBack: () => void;
  corner?: Press;
  note: string;
  tag: { value: string; onChange?: (v: string) => void; ok: boolean; error?: string };
  parts: Part[];
  photo: ReactNode;
  code: string;
  onCode?: (v: string) => void;
  error?: string;
  primary: Press & { camera?: boolean };
  extra?: ReactNode;
}) {
  const ticked = p.parts.filter((x) => x.on).length;
  return (
    <View style={s.page}>
      <View style={s.bar}>
        <Pressable accessibilityRole="button" accessibilityLabel="Back" hitSlop={4} onPress={p.onBack} style={s.back}><Icon size={24} d="M15 18l-6-6 6-6" /></Pressable>
        <Text style={s.barTitle}>{p.title}</Text>
        {p.corner && <Pressable accessibilityRole="button" onPress={p.corner.onPress} style={s.cornerLink}><Text style={s.cornerLinkText}>{p.corner.label}</Text></Pressable>}
      </View>
      <ScrollView contentContainerStyle={{ paddingBottom: 16 }} keyboardShouldPersistTaps="handled">
        <Text accessibilityRole="header" style={s.phoneTitle}>Take a photo{'\n'}at the door</Text>
        <Text style={s.phoneNote}>{p.note}</Text>
        {p.tag.ok ? (
          <View style={s.tag}><Check size={26} /><Text style={s.step}>Tag scanned</Text><Text style={s.tagText}>{p.tag.value}</Text></View>
        ) : (
          <View style={{ marginHorizontal: 16, paddingVertical: 12, gap: 8 }}>
            <Text style={s.step}>Scan or type the tag</Text>
            <TextInput accessibilityLabel="Asset tag" value={p.tag.value} onChangeText={p.tag.onChange} autoCapitalize="characters" placeholder="Tag on the item" placeholderTextColor={slate} style={s.input} />
          </View>
        )}
        {!!p.tag.error && <Text accessibilityRole="alert" style={s.error}>{p.tag.error}</Text>}
        {p.tag.ok && (
          <>
            <View style={s.phoneParts}>
              <View style={s.partsHead}>{ticked === p.parts.length ? <Check size={26} /> : <View style={[s.box, { margin: 3 }]} />}<Text style={s.step}>Parts, {ticked} of {p.parts.length}</Text></View>
              <View style={s.partsRow}>
                {p.parts.map((x) => (
                  <Pressable key={x.label} accessibilityRole="checkbox" accessibilityState={{ checked: x.on }} onPress={x.onToggle} style={s.phonePart}>
                    <View style={[s.tick, x.on && { backgroundColor: c.success, borderWidth: 0 }]}>{x.on && <Check size={16} color="#FFFFFF" width={3.4} />}</View>
                    <Text style={s.phonePartText}>{x.label}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
            <View style={s.camera}>
              {p.photo}
              <View pointerEvents="none" style={StyleSheet.absoluteFill}>
                <Svg width="100%" height="100%" viewBox="0 0 390 312"><Path d="M40 60V24H76M314 24H350V60M350 250V286H314M76 286H40V250" fill="none" stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" /></Svg>
              </View>
            </View>
            {!!p.error && <Text accessibilityRole="alert" style={s.error}>{p.error}</Text>}
            <View style={{ marginHorizontal: 16, marginTop: 14 }}>
              {p.primary.camera ? (
                <Pressable accessibilityRole="button" disabled={p.primary.disabled} onPress={p.primary.onPress} style={s.take}>
                  <Icon size={28} d="M4 7h4l2-3h4l2 3h4v12H4zM12 9.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7" />
                  <Text style={s.takeText}>{p.primary.label}</Text>
                </Pressable>
              ) : <Primary p={p.primary} size={20} />}
            </View>
            <View style={s.code}>
              <View style={{ flex: 1 }}>
                <Text style={[s.codeText, { fontFamily: f.bold }]}>Last: their code</Text>
                <Text style={[s.codeText, { color: slate }]}>Ask, then type it</Text>
              </View>
              {[0, 1, 2, 3].map((i) => <View key={i} style={s.digit}><Text style={s.digitText}>{p.code[i] ?? ''}</Text></View>)}
              <TextInput accessibilityLabel="Pickup code" value={p.code} onChangeText={(v) => p.onCode?.(v.replace(/\D/g, ''))} keyboardType="number-pad" maxLength={4} caretHidden style={s.codeInput} />
            </View>
            {p.extra}
          </>
        )}
      </ScrollView>
    </View>
  );
}

/** Stand-in for the camera, for the gallery. */
export const CameraPlaceholder = () => (
  <>
    <Scene xml={scenes.door} width={390} height={312} />
    <View style={{ position: 'absolute', left: 66, top: 8 }}><Scene xml={scenes.crutches} width={196} height={258.8} /></View>
    <Text style={s.placeholder}>Camera placeholder</Text>
  </>
);
export const WearMark = () => (
  <>
    <View style={StyleSheet.absoluteFill}>
      <Svg width={516} height={372}>
        <Path d="M226 280a74 44 0 1 0 148 0a74 44 0 1 0-148 0" fill="none" stroke="#FFFFFF" strokeWidth={4} />
        <Path d="M364 256L408 224" stroke="#FFFFFF" strokeWidth={3} />
      </Svg>
    </View>
    <Text style={s.wear}>Worn on{'\n'}one side</Text>
    <Text style={[s.chip, { left: 320, top: 328 }]}>Placeholder pictures</Text>
  </>
);

const text = { includeFontPadding: false, color: c.ink, fontFamily: f.regular } as const;
const nums = { ...text, fontVariant: ['tabular-nums' as const] };
const head = { ...text, fontFamily: f.heading };
const bold = { ...text, fontFamily: f.bold };
const semi = { ...text, fontFamily: f.semibold };

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: c.background },
  body: { paddingHorizontal: 24, paddingTop: 16, paddingBottom: 24 },
  head: { height: 56, flexDirection: 'row' },
  title: { ...head, marginTop: 4, fontSize: 34, lineHeight: 44, letterSpacing: -0.68 },
  sub: { ...text, flex: 1, marginLeft: 19, marginTop: 15, color: slate, fontSize: 18, lineHeight: 28 },
  corner: { width: 150, height: 56, borderRadius: 16, borderWidth: 2, borderColor: c.ink, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  cornerText: { ...bold, fontSize: 17, lineHeight: 22 },
  photos: { flexDirection: 'row', gap: 10, marginTop: 16 },
  photo: { flex: 1, height: 372, borderRadius: 8, overflow: 'hidden', backgroundColor: '#C9BCA6' },
  chip: { ...nums, fontFamily: f.semibold, position: 'absolute', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 6, overflow: 'hidden', backgroundColor: 'rgba(14,27,44,0.88)', color: '#FFFFFF', fontSize: 16, lineHeight: 22 },
  wear: { ...semi, position: 'absolute', left: 372, top: 172, width: 130, color: '#FFFFFF', fontSize: 17, lineHeight: 22, textShadowColor: '#000000', textShadowRadius: 6, textShadowOffset: { width: 0, height: 0 } },
  parts: { minHeight: 69, paddingTop: 8, paddingBottom: 4, marginTop: 4, borderBottomWidth: 1, borderColor: rule, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 26 },
  partsTitle: { ...head, fontSize: 22, lineHeight: 28, letterSpacing: -0.44 },
  part: { height: 56, flexDirection: 'row', alignItems: 'center', gap: 8 },
  partText: { ...nums, fontSize: 18, lineHeight: 24 },
  box: { width: 20, height: 20, borderRadius: 6, borderWidth: 2, borderColor: c.ink, backgroundColor: c.surface },
  change: { marginLeft: 'auto', height: 56, justifyContent: 'center' },
  link: { ...semi, color: blue, fontSize: 17, lineHeight: 24 },
  h2: { ...head, marginTop: 15, fontSize: 26, lineHeight: 34, letterSpacing: -0.52 },
  results: { flexDirection: 'row', gap: 11.33, marginTop: 18 },
  result: { flex: 1, height: 104, borderRadius: 18, borderWidth: 2, borderColor: c.ink, backgroundColor: c.surface, paddingHorizontal: 18, justifyContent: 'center' },
  resultName: { ...bold, fontSize: 22, lineHeight: 28 },
  resultText: { ...text, color: slate, fontSize: 16, lineHeight: 22 },
  foot: { flexDirection: 'row', marginTop: 18 },
  notes: { flex: 1, paddingRight: 30 },
  note: { ...semi, fontSize: 19, lineHeight: 28 },
  more: { ...text, fontSize: 17, lineHeight: 24 },
  save: { width: 452, height: 80, marginTop: 8, borderRadius: 22, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center' },
  saveText: { ...bold, fontSize: 21, lineHeight: 26 },

  bar: { height: 48, marginTop: 10, paddingLeft: 12, paddingRight: 20, flexDirection: 'row', alignItems: 'center', gap: 4 },
  back: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  barTitle: { ...semi, flex: 1, fontSize: 16, lineHeight: 22 },
  cornerLink: { height: 48, justifyContent: 'center' },
  cornerLinkText: { ...semi, color: blue, fontSize: 16, lineHeight: 22 },
  phoneTitle: { ...head, marginLeft: 16, marginTop: 2, fontSize: 36, lineHeight: 42, letterSpacing: -0.72 },
  phoneNote: { ...text, marginHorizontal: 16, marginTop: 6, color: slate, fontSize: 17, lineHeight: 24 },
  tag: { height: 52, marginHorizontal: 16, marginTop: 12, borderBottomWidth: 1, borderColor: rule, flexDirection: 'row', alignItems: 'center', gap: 12 },
  step: { ...bold, flex: 1, fontSize: 18, lineHeight: 26 },
  tagText: { ...text, color: slate, fontSize: 16, lineHeight: 22 },
  input: { ...text, height: 56, borderWidth: 2, borderColor: c.ink, borderRadius: 14, paddingHorizontal: 14, fontSize: 20, backgroundColor: c.surface },
  error: { ...semi, marginHorizontal: 16, marginTop: 10, color: '#A3222D', fontSize: 17, lineHeight: 24 },
  phoneParts: { minHeight: 92, marginHorizontal: 16, borderBottomWidth: 1, borderColor: rule },
  partsHead: { height: 26, marginTop: 8, flexDirection: 'row', alignItems: 'center', gap: 12 },
  partsRow: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 12, marginTop: 4 },
  phonePart: { height: 48, flexDirection: 'row', alignItems: 'center', gap: 8 },
  tick: { width: 24, height: 24, borderRadius: 6, borderWidth: 2, borderColor: c.ink, alignItems: 'center', justifyContent: 'center' },
  phonePartText: { ...text, fontSize: 16, lineHeight: 22 },
  camera: { height: 312, marginTop: 14, overflow: 'hidden', backgroundColor: '#C9BCA6' },
  take: { height: 72, borderRadius: 20, backgroundColor: c.accent, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12 },
  takeText: { ...bold, fontSize: 20, lineHeight: 25 },
  code: { height: 72, marginHorizontal: 16, marginTop: 14, flexDirection: 'row', alignItems: 'center', gap: 8 },
  codeText: { ...text, fontSize: 17, lineHeight: 24 },
  digit: { width: 38, height: 52, borderRadius: 10, borderWidth: 2, borderStyle: 'dashed', borderColor: '#8A93A1', alignItems: 'center', justifyContent: 'center' },
  digitText: { ...head, fontSize: 24, lineHeight: 30 },
  codeInput: { position: 'absolute', right: 0, top: 0, bottom: 0, width: 176, opacity: 0.02 },
  placeholder: { ...semi, position: 'absolute', left: 118, bottom: 8, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6, overflow: 'hidden', backgroundColor: c.ink, color: '#FFFFFF', fontSize: 15, lineHeight: 20 },
});
