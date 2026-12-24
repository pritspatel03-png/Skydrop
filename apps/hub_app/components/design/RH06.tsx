// RH-06 load the drone and RH-07 launched (tablet). Sizes and colours are the design's.
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { theme } from '@skydrop/ui-native';
import { Scene } from '@skydrop/ui-native/src/art';
import { scenes } from './scenes-rh06';
import { scenes as launched } from './scenes-rh07';

const c = theme.colors;
const f = theme.fonts;
// Grounds and inks of the design; no tokens for them.
const bad = { ground: '#F9E6E2', ink: '#A3222D' };
const drone = { ground: '#EEECFC', ink: '#5B4BD6' };
const sky = '#DCE9FC';
const rule = '#D9D0BF';

interface Press { label: string; onPress: () => void }
interface Code { label: string; code: string; note: string }

function BigCode({ code, color }: { code: string; color: string }) {
  return (
    <View accessible accessibilityLabel={code} style={s.code}>
      <Text style={s.codeText}>{code.slice(0, -2)}</Text>
      <View>
        <Text style={[s.codeText, { color }]}>{code.slice(-2)}</Text>
        <View style={[s.underline, { backgroundColor: color }]} />
      </View>
    </View>
  );
}

export function HubLoad(p: {
  headline: string;
  sub: string;
  wrong: boolean;
  /** The camera, the number entry or a picture of the box. */
  frame: ReactNode;
  scanned?: Code;
  primary?: Press;
  title: string;
  titleSub: string;
  leave?: { value: string; note: string };
  art: ReactNode;
  needs: Code;
  secondary?: Press;
  after: string;
}) {
  return (
    <View style={s.page}>
      <View style={[s.left, { backgroundColor: p.wrong ? bad.ground : c.background }]}>
        <Text accessibilityRole="header" numberOfLines={1} adjustsFontSizeToFit style={[s.headline, p.wrong && { color: bad.ink }]}>{p.headline}</Text>
        <Text accessibilityRole={p.wrong ? 'alert' : undefined} numberOfLines={2} style={s.sub}>{p.sub}</Text>
        <View style={s.frame}>{p.frame}</View>
        {p.scanned && (
          <View style={s.codes}>
            <View style={s.codeBox}>
              <Text style={s.label}>{p.scanned.label}</Text>
              <BigCode code={p.scanned.code} color={bad.ink} />
            </View>
            <Text style={s.codeNote}>{p.scanned.note}</Text>
          </View>
        )}
        {p.primary && (
          <Pressable accessibilityRole="button" onPress={p.primary.onPress} style={s.primary}>
            <Svg width={28} height={28} viewBox="0 0 24 24" fill="none" stroke={c.ink} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
              <Path d="M3 7V4h4M17 4h4v3M21 17v3h-4M7 20H3v-3M8 8v8M12 8v8M16 8v8" />
            </Svg>
            <Text style={s.primaryText}>{p.primary.label}</Text>
          </Pressable>
        )}
      </View>
      <View style={s.right}>
        <Text accessibilityRole="header" numberOfLines={1} style={s.title}>{p.title}</Text>
        <Text style={s.titleSub}>{p.titleSub}</Text>
        {p.leave && (
          <View style={s.leave}>
            <Text style={s.leaveValue}>{p.leave.value}</Text>
            <Text style={s.leaveNote}>{p.leave.note}</Text>
          </View>
        )}
        <View style={s.padArt}>{p.art}</View>
        <View style={s.codes}>
          <View style={s.codeBox}>
            <Text style={s.label}>{p.needs.label}</Text>
            <BigCode code={p.needs.code} color={drone.ink} />
          </View>
          <Text style={s.codeNote}>{p.needs.note}</Text>
        </View>
        <View style={s.rightFoot}>
          {p.secondary && (
            <Pressable accessibilityRole="button" onPress={p.secondary.onPress} style={s.secondary}>
              <Text style={s.secondaryText}>{p.secondary.label}</Text>
            </Pressable>
          )}
          <Text style={s.after}>{p.after}</Text>
        </View>
      </View>
      {p.wrong && <View style={s.cross}><Scene xml={scenes.cross} width={80} height={80} label="These do not match" /></View>}
    </View>
  );
}

export const BoxArt = () => <Scene xml={scenes.box} width={526} height={456} />;
export const PadArt = () => <Scene xml={scenes.pad} width={564} height={456} />;
export const LaunchArt = () => <Scene xml={launched.launch} width={1090} height={834} />;

export function HubLaunched(p: {
  title: string;
  sub: string;
  eta?: { label: string; value: string };
  art: ReactNode;
  checks: { label: string; time: string }[];
  next?: { label: string; code: string; note: string };
  button: Press;
}) {
  return (
    <View style={s.launched}>
      <View pointerEvents="none" style={s.launchArt}>{p.art}</View>
      <Text accessibilityRole="header" numberOfLines={1} style={s.gone}>{p.title}</Text>
      <Text style={s.goneSub}>{p.sub}</Text>
      {p.eta && (
        <View style={s.eta}>
          <Text style={s.etaLabel}>{p.eta.label}</Text>
          <Text style={s.etaValue}>{p.eta.value}</Text>
        </View>
      )}
      <View style={s.grow} />
      <View style={s.footer}>
        <View style={s.checks}>
          {p.checks.map((x) => (
            <View key={x.label} style={s.check}>
              <Svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke={c.success} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round"><Path d="M5 12.5l4.5 4.5L19 7.5" /></Svg>
              <View>
                <Text style={s.checkLabel}>{x.label}</Text>
                <Text style={s.checkTime}>{x.time}</Text>
              </View>
            </View>
          ))}
        </View>
        <View style={s.next}>
          {p.next && (
            <>
              <Text style={s.nextLabel}>{p.next.label}</Text>
              <Text style={s.nextCode}>{p.next.code}</Text>
              <Text style={s.nextNote}>{p.next.note}</Text>
            </>
          )}
        </View>
        <Pressable accessibilityRole="button" onPress={p.button.onPress} style={s.go}>
          <Text style={s.goText}>{p.button.label}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const text = { includeFontPadding: false, color: c.ink, fontFamily: f.regular } as const;
const nums = { ...text, fontVariant: ['tabular-nums' as const] };
const head = { ...text, fontFamily: f.heading };
const headNums = { ...nums, fontFamily: f.heading };
const bold = { ...text, fontFamily: f.bold };

const s = StyleSheet.create({
  grow: { flex: 1 },
  page: { flex: 1, flexDirection: 'row' },
  left: { flex: 526, paddingTop: 20, paddingBottom: 32, overflow: 'hidden' },
  right: { flex: 564, paddingTop: 28, paddingBottom: 32, backgroundColor: drone.ground, overflow: 'hidden' },
  headline: { ...head, marginHorizontal: 32, fontSize: 60, lineHeight: 68, letterSpacing: -1.2 },
  sub: { ...text, fontFamily: f.semibold, marginHorizontal: 32, marginTop: 4, height: 30, fontSize: 20, lineHeight: 28 },
  frame: { flex: 1 },
  codes: { flexDirection: 'row', height: 142, paddingHorizontal: 32 },
  codeBox: { width: 244 },
  label: { ...text, fontSize: 18, lineHeight: 26 },
  code: { flexDirection: 'row', marginLeft: -4, marginTop: -6 },
  codeText: { ...headNums, fontSize: 72, lineHeight: 84, letterSpacing: -1.44 },
  underline: { position: 'absolute', left: 0, right: 0, bottom: -5, height: 7 },
  codeNote: { ...nums, flex: 1, marginTop: 26, fontSize: 18, lineHeight: 26 },
  primary: { flexDirection: 'row', gap: 14, height: 86, marginHorizontal: 32, borderRadius: 22, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center' },
  primaryText: { ...bold, fontSize: 26, lineHeight: 32 },
  title: { ...head, marginLeft: 32, width: 300, fontSize: 34, lineHeight: 44, letterSpacing: -0.68 },
  titleSub: { ...nums, marginLeft: 32, marginTop: 4, height: 30, fontSize: 20, lineHeight: 28 },
  leave: { position: 'absolute', right: 24, top: 26, alignItems: 'flex-end' },
  leaveValue: { ...headNums, fontSize: 44, lineHeight: 50, letterSpacing: -0.88 },
  leaveNote: { ...text, color: c.muted, fontSize: 18, lineHeight: 28 },
  padArt: { flex: 1, marginTop: 18, marginBottom: -18 },
  rightFoot: { flexDirection: 'row', height: 86, paddingHorizontal: 32, gap: 28 },
  secondary: { width: 216, height: 86, borderRadius: 22, borderWidth: 2, borderColor: c.ink, alignItems: 'center', justifyContent: 'center' },
  secondaryText: { ...bold, fontSize: 19, lineHeight: 24 },
  after: { ...text, flex: 1, marginTop: 6, fontSize: 18, lineHeight: 26 },
  cross: { position: 'absolute', left: 486, top: 310 },

  launched: { flex: 1, backgroundColor: sky, overflow: 'hidden' },
  launchArt: { position: 'absolute', left: 0, top: 0 },
  gone: { ...head, marginTop: 28, marginLeft: 32, width: 700, fontSize: 64, lineHeight: 72, letterSpacing: -1.28 },
  goneSub: { ...nums, marginTop: 6, marginLeft: 32, fontSize: 22, lineHeight: 32 },
  eta: { position: 'absolute', right: 32, top: 32, alignItems: 'flex-end' },
  etaLabel: { ...text, fontSize: 18, lineHeight: 26, marginBottom: -2 },
  etaValue: { ...headNums, fontSize: 46, lineHeight: 54, letterSpacing: -0.92 },
  footer: { height: 148, flexDirection: 'row', alignItems: 'center', paddingLeft: 32, paddingRight: 24, backgroundColor: c.background },
  checks: { width: 424, flexDirection: 'row', flexWrap: 'wrap' },
  check: { width: 204, flexDirection: 'row', alignItems: 'center', gap: 10, height: 52 },
  checkLabel: { ...nums, fontFamily: f.semibold, fontSize: 18, lineHeight: 26 },
  checkTime: { ...nums, color: c.muted, fontSize: 16, lineHeight: 20 },
  next: { flex: 1, height: 104, justifyContent: 'center', borderLeftWidth: 1, borderColor: rule, paddingLeft: 27 },
  nextLabel: { ...text, color: c.muted, fontSize: 17, lineHeight: 24 },
  nextCode: { ...bold, fontSize: 26, lineHeight: 34 },
  nextNote: { ...nums, fontSize: 18, lineHeight: 26, marginTop: 2 },
  go: { minWidth: 346, height: 88, paddingHorizontal: 24, borderRadius: 22, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center' },
  goText: { ...bold, fontSize: 24, lineHeight: 30 },
});
