// S9x-08 and S9x-09: an SOS rings on the hub tablet and phone. Sizes and colours are the design's.
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { theme } from '@skydrop/ui-native';
import { Scene } from '@skydrop/ui-native/src/art';
import { scenes } from './scenes-s9x08';
import type { Press } from './RH13';

const c = theme.colors;
const f = theme.fonts;
// Inks and grounds of the design; no tokens for them.
const pale = '#E8EEF7';
const dim = '#9FB0C7';
const rule = '#E6DFD3';

export interface SosView {
  demo: boolean;
  id: string;
  seconds: number;
  title: string;
  place: string;
  /** Who is calling 112. */
  call: string;
  aed: boolean;
  codes: string[];
  error?: string;
  take: Press & { who?: string };
  cannot?: Press;
}

const Badge = ({ size }: { size: number }) => (
  <Svg width={size} height={size} viewBox="0 0 52 52">
    <Rect width={52} height={52} rx={13} fill={c.success} />
    <Path d="M20.5 9.4h11v11.1h11.1v11h-11.1v11.1h-11v-11.1h-11.1v-11h11.1z" fill="#FFFFFF" />
  </Svg>
);

/** 30 seconds: every hub device sounds at 15, the supervisor is told at 30. */
function Track({ seconds, width, end }: { seconds: number; width: number; end: number }) {
  const at = (Math.min(seconds, 30) / 30) * end;
  return (
    <Svg width={width} height={24} accessibilityRole="image" accessibilityLabel={`${seconds} of 30 seconds have passed`}>
      <Path d={`M0 12H${at}`} stroke={pale} strokeWidth={5} strokeLinecap="round" />
      {at + 14 < end && <Path d={`M${at + 14} 12H${end}`} stroke={dim} strokeWidth={3} strokeDasharray="0 8" strokeLinecap="round" />}
      <Path d={`M${end / 2} 2v20M${end} 2v20`} stroke={dim} strokeWidth={2.5} />
      <Circle cx={at} cy={12} r={8} fill={pale} />
    </Svg>
  );
}

const Demo = ({ phone }: { phone?: boolean }) => (
  <Text accessibilityRole="alert" style={[s.demo, phone ? { height: 36, fontSize: 15, lineHeight: 35 } : { height: 44, fontSize: 18, lineHeight: 43 }]}>Demonstration. No help will be sent.</Text>
);
const Failed = ({ text }: { text?: string }) => (text ? <Text accessibilityRole="alert" style={s.error}>{text}</Text> : null);

export const DroneArt = () => <Scene xml={scenes.drone} width={112} height={78.4} />;
export const RiderArt = () => <Scene xml={scenes.rider} width={92} height={95} />;
export const SosMap = () => <Scene xml={scenes.map} width={262} height={790} label="Map from the hub south to the person asking" />;

export function HubSosAlert(p: SosView & {
  since: string;
  shelf?: string;
  carriers: { key: string; vehicle: 'drone' | 'rider'; name: string; detail?: string; ready: string }[];
  foot: string;
  map?: ReactNode;
}) {
  return (
    <View style={s.fill}>
      {p.demo && <Demo />}
      <View style={s.columns}>
        <ScrollView style={s.left} contentContainerStyle={s.leftBody}>
          <View style={s.idRow}><Badge size={52} /><Text style={s.id}>{p.id}</Text></View>
          <View style={s.clock}>
            <Text style={s.seconds}>{p.seconds} s</Text>
            <Text style={s.since}>since the request{'\n'}at {p.since}</Text>
          </View>
          <Text accessibilityRole="header" style={s.title}>{p.title}</Text>
          <Text numberOfLines={2} style={s.place}>{p.place}</Text>
          <Text style={s.call}>{p.call}</Text>
          <Pressable accessibilityRole="button" disabled={p.take.disabled} onPress={p.take.onPress} style={s.take}>
            <Text style={s.takeText}>{p.take.label}</Text>
            {!!p.take.who && <Text style={s.who}>{p.take.who}</Text>}
          </Pressable>
          <Failed text={p.error} />
          <View style={s.track}><Track seconds={p.seconds} width={496} end={480} /></View>
          <View style={s.marks}>
            <Text style={[s.mark, { left: 158, width: 180, textAlign: 'center' }]}>15 s, every device{'\n'}in this hub</Text>
            <Text style={[s.mark, { left: 346, width: 152, textAlign: 'right' }]}>30 s, supervisor{'\n'}and Satellite hub</Text>
          </View>
          {p.cannot ? (
            <Pressable accessibilityRole="button" onPress={p.cannot.onPress} style={[s.cannot, { marginTop: 16, height: 56 }]}><Text style={s.cannotText}>{p.cannot.label}</Text></Pressable>
          ) : <Text style={s.repeats}>The alarm repeats until someone taps.</Text>}
        </ScrollView>
        <ScrollView style={s.fill} contentContainerStyle={s.rightBody}>
          <Text accessibilityRole="header" style={s.h2}>{p.codes.length === 2 && p.aed ? 'Then take both AEDs' : `Then take ${p.codes.length > 1 ? 'these' : 'this'}`}</Text>
          <View style={s.kits}>
            {p.aed && <View style={s.aed}><Scene xml={scenes.aed} width={200} height={187.2} label="An AED in its carry case" /></View>}
            <View style={{ marginLeft: p.aed ? 208 : 0, marginTop: 18 }}>
              {p.codes.map((code) => <Text key={code} numberOfLines={1} adjustsFontSizeToFit style={s.code}>{code}</Text>)}
            </View>
          </View>
          {!!p.shelf && <Text style={s.shelf}>{p.shelf}</Text>}
          {p.carriers.map((k) => (
            <View key={k.key} style={s.carrier}>
              <View style={k.vehicle === 'drone' ? s.drone : s.rider}>{k.vehicle === 'drone' ? <DroneArt /> : <RiderArt />}</View>
              <Text numberOfLines={1} style={s.carrierName}>{k.name}</Text>
              {!!k.detail && <Text style={s.carrierDetail}>{k.detail}</Text>}
              <View style={s.ready}>
                <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={c.success} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round"><Path d="M5 12.5l4.5 4.5L19 7.5" /></Svg>
                <Text style={s.readyText}>{k.ready}</Text>
              </View>
            </View>
          ))}
          <Text style={s.foot}>{p.foot}</Text>
        </ScrollView>
        {p.map}
      </View>
    </View>
  );
}

export function PhoneSosAlert(p: SosView & { kits: string }) {
  return (
    <View style={[s.fill, { backgroundColor: c.ink }]}>
      {p.demo && <Demo phone />}
      <ScrollView style={{ flex: 1 }}>
        <View style={s.top}>
          {p.aed && <View style={s.phoneAed}><Scene xml={scenes.aed} width={212} height={198.5} label="An AED in its carry case" /></View>}
          <View style={s.phoneId}><Badge size={40} /><Text style={s.phoneIdText}>{p.id}</Text></View>
          <Text style={s.phoneSeconds}>{p.seconds} s</Text>
          <Text style={s.phoneSince}>since the{'\n'}request</Text>
        </View>
        <View style={s.phoneBody}>
          <Text accessibilityRole="header" style={s.phoneTitle}>{p.title}</Text>
          <Text numberOfLines={2} style={s.phonePlace}>{p.place}</Text>
          <Text style={s.phoneCall}>{p.call}</Text>
          <Text style={s.phoneKits}>{p.kits}</Text>
          <Failed text={p.error} />
          <Pressable accessibilityRole="button" disabled={p.take.disabled} onPress={p.take.onPress} style={s.phoneTake}>
            <Text style={s.phoneTakeText}>{p.take.label}</Text>
            {!!p.take.who && <Text style={s.phoneWho}>{p.take.who}</Text>}
          </Pressable>
          {p.cannot && <Pressable accessibilityRole="button" onPress={p.cannot.onPress} style={[s.cannot, { marginTop: 16, height: 64 }]}><Text style={s.cannotText}>{p.cannot.label}</Text></Pressable>}
          <View style={{ marginTop: 20 }}><Track seconds={p.seconds} width={358} end={340} /></View>
          <View style={s.marks}>
            <Text style={[s.phoneMark, { left: 94, width: 150, textAlign: 'center' }]}>15 s, all devices</Text>
            <Text style={[s.phoneMark, { left: 228, width: 130, textAlign: 'right' }]}>30 s,{'\n'}supervisor</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const text = { includeFontPadding: false, color: c.ink, fontFamily: f.regular } as const;
const head = { ...text, fontFamily: f.heading };
const bold = { ...text, fontFamily: f.bold };
const semi = { ...text, fontFamily: f.semibold };
const white = '#FFFFFF';

const s = StyleSheet.create({
  fill: { flex: 1, backgroundColor: c.background },
  demo: { ...semi, backgroundColor: pale, textAlign: 'center' },
  error: { ...bold, marginTop: 12, padding: 12, borderRadius: 12, backgroundColor: '#A3222D', color: white, fontSize: 18, lineHeight: 26 },
  columns: { flex: 1, flexDirection: 'row' },
  left: { flexGrow: 0, width: 560, backgroundColor: c.ink },
  leftBody: { paddingLeft: 32, paddingRight: 32, paddingTop: 24, paddingBottom: 24 },
  idRow: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  id: { ...bold, color: white, fontSize: 22, lineHeight: 28 },
  clock: { height: 176, marginTop: 2, marginLeft: -6 },
  seconds: { ...head, color: white, fontVariant: ['tabular-nums'], fontSize: 168, lineHeight: 176, letterSpacing: -8.4 },
  since: { ...text, position: 'absolute', left: 264, top: 84, color: pale, fontVariant: ['tabular-nums'], fontSize: 20, lineHeight: 28 },
  title: { ...head, marginTop: 16, color: white, fontSize: 44, lineHeight: 50, letterSpacing: -0.88 },
  place: { ...semi, marginTop: 10, color: white, fontSize: 26, lineHeight: 34 },
  call: { ...text, marginTop: 4, color: pale, fontSize: 19, lineHeight: 28 },
  take: { height: 180, marginTop: 32, borderRadius: 32, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center' },
  takeText: { ...head, fontSize: 46, lineHeight: 54, letterSpacing: -0.92 },
  who: { ...semi, marginTop: 4, fontSize: 20, lineHeight: 28 },
  track: { marginTop: 32 },
  marks: { height: 48, marginTop: 6 },
  mark: { ...text, position: 'absolute', color: pale, fontSize: 17, lineHeight: 24 },
  repeats: { ...text, marginTop: 24, color: dim, fontSize: 17, lineHeight: 24 },
  cannot: { borderRadius: 20, borderWidth: 2, borderColor: dim, alignItems: 'center', justifyContent: 'center' },
  cannotText: { ...bold, color: white, fontSize: 18, lineHeight: 24 },

  rightBody: { paddingLeft: 24, paddingRight: 22, paddingTop: 24, paddingBottom: 24 },
  h2: { ...head, fontSize: 28, lineHeight: 36, letterSpacing: -0.56 },
  kits: { minHeight: 198, marginTop: 6 },
  aed: { position: 'absolute', left: -6, top: 0 },
  code: { ...head, height: 78, fontSize: 76, lineHeight: 80, letterSpacing: -1.52 },
  shelf: { ...text, marginBottom: 16, fontSize: 18, lineHeight: 26 },
  carrier: { height: 172, borderTopWidth: 1, borderColor: rule },
  drone: { position: 'absolute', left: -6, top: 20 },
  rider: { position: 'absolute', left: 4, top: 18 },
  carrierName: { ...bold, position: 'absolute', left: 112, right: 0, top: 16, fontSize: 22, lineHeight: 28 },
  carrierDetail: { ...text, position: 'absolute', left: 112, right: 0, top: 46, fontVariant: ['tabular-nums'], fontSize: 17, lineHeight: 24 },
  ready: { position: 'absolute', left: 112, top: 122, flexDirection: 'row', alignItems: 'center', gap: 8 },
  readyText: { ...semi, color: c.success, fontSize: 17, lineHeight: 24 },
  foot: { ...text, borderTopWidth: 1, borderColor: rule, paddingTop: 13, fontSize: 18, lineHeight: 26 },

  top: { height: 250, backgroundColor: '#DDEBE3', overflow: 'hidden' },
  phoneAed: { position: 'absolute', left: 168, top: 22 },
  phoneId: { position: 'absolute', left: 16, top: 16, flexDirection: 'row', alignItems: 'center', gap: 10 },
  phoneIdText: { ...bold, fontSize: 18, lineHeight: 24 },
  phoneSeconds: { ...head, position: 'absolute', left: 14, top: 74, fontVariant: ['tabular-nums'], fontSize: 92, lineHeight: 96, letterSpacing: -4.6 },
  phoneSince: { ...text, position: 'absolute', left: 16, top: 176, fontSize: 18, lineHeight: 24 },
  phoneBody: { paddingHorizontal: 16, paddingTop: 22, paddingBottom: 16 },
  phoneTitle: { ...head, color: white, marginRight: -8, fontSize: 33, lineHeight: 42, letterSpacing: -0.66 },
  phonePlace: { ...semi, marginTop: 6, color: white, fontSize: 22, lineHeight: 30 },
  phoneCall: { ...text, marginTop: 4, color: pale, fontSize: 18, lineHeight: 26 },
  phoneKits: { ...text, marginTop: 16, paddingTop: 15, borderTopWidth: 1, borderColor: '#24344D', color: white, fontSize: 18, lineHeight: 26 },
  phoneTake: { height: 128, marginTop: 24, borderRadius: 28, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center' },
  phoneTakeText: { ...head, fontSize: 34, lineHeight: 40, letterSpacing: -0.68 },
  phoneWho: { ...semi, fontSize: 18, lineHeight: 26 },
  phoneMark: { ...text, position: 'absolute', top: -2, color: pale, fontSize: 16, lineHeight: 22 },
});
