// RH-01 hub login: the counter on the left, the number pad on the right. Sizes and colours are the design's.
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { theme } from '@skydrop/ui-native';
import { Icon, Scene } from '@skydrop/ui-native/src/art';
import { scenes } from './scenes-rh01';

const c = theme.colors;
const f = theme.fonts;
// Key fill and the hairline in the design; no tokens for them.
const keyFill = '#F0E9DC';
const rule = '#D9D0BF';

export interface LoginProps {
  phase: 'phone' | 'code';
  phone: string;
  code: string;
  onKey: (digit: string) => void;
  onDelete: () => void;
  onChange: () => void;
  resendIn: number;
  onResend: () => void;
  canSubmit: boolean;
  busy: boolean;
  onSubmit: () => void;
  note?: string;
  error?: string | null;
}

const spaced = (phone: string) => phone.replace(/^(\d{5})(\d+)/, '$1 $2');

export function HubLogin(p: LoginProps) {
  const { width, height } = useWindowDimensions();
  const wide = width >= 900 && width > height;
  const pane = width * (600 / 1194);
  return (
    <View style={s.page}>
      {wide && (
        <View style={s.art}>
          <Scene xml={scenes.skyline} width={pane} height={height} fit="slice" />
          <View style={s.shop}><Scene xml={scenes.counter} width={pane * (560 / 600)} height={pane * (620 / 600)} /></View>
          <Text accessibilityRole="header" style={s.slogan}>{'Pack it right.\nIt flies itself.'}</Text>
        </View>
      )}
      <ScrollView style={s.page} contentContainerStyle={[s.form, !wide && s.narrow]} keyboardShouldPersistTaps="handled">
        <Text accessibilityRole="header" style={[s.title, !wide && s.titleNarrow]}>
          {p.phase === 'code' ? 'Start your shift' : 'Sign in to the hub'}
        </Text>
        {p.phase === 'code' ? (
          <View style={s.sent}>
            <View style={s.tick}><Icon name="check" color={c.success} /></View>
            <View style={s.sentText}>
              <Text style={s.sentLabel}>Code sent to</Text>
              <Text style={s.sentPhone}>+91 {spaced(p.phone)}</Text>
            </View>
            <Pressable accessibilityRole="button" onPress={p.onChange} style={s.change}>
              <Text style={s.changeText}>Change</Text>
            </Pressable>
          </View>
        ) : (
          <Text style={[s.sent, s.intro]}>We will send a 6-digit code by SMS.</Text>
        )}
        <Text style={s.heading}>{p.phase === 'code' ? 'Type the 6-digit code' : 'Staff mobile number'}</Text>
        {p.phase === 'code' ? (
          <View accessible accessibilityLabel={`Code, ${p.code.length} of 6 digits typed`} style={s.boxes}>
            {Array.from({ length: 6 }, (_, i) => (
              <View key={i} style={[s.box, i === 3 && s.boxGap]}><Text style={s.digit}>{p.code[i] ?? ''}</Text></View>
            ))}
          </View>
        ) : (
          <View accessible accessibilityLabel={`Mobile number +91 ${p.phone}`} style={[s.box, s.phoneBox]}>
            <Text style={s.code91}>+91</Text>
            <Text style={[s.phone, !p.phone && { color: c.muted }]}>{p.phone ? spaced(p.phone) : '98250 12345'}</Text>
          </View>
        )}
        <View style={s.under}>
          {p.error ? (
            <Text accessibilityRole="alert" style={s.error}>{p.error}</Text>
          ) : p.phase === 'code' ? (
            <>
              <Text style={s.noSms}>No SMS?</Text>
              {p.resendIn > 0 ? (
                <Text style={s.resend}>New code in 0:{String(p.resendIn).padStart(2, '0')}</Text>
              ) : (
                <Pressable accessibilityRole="button" hitSlop={16} onPress={p.onResend}>
                  <Text style={[s.resend, { color: c.primary }]}>Send a new code</Text>
                </Pressable>
              )}
              {p.note ? <Text style={s.noSms}>{p.note}</Text> : null}
            </>
          ) : null}
        </View>
        <View style={s.keys}>
          {[['1', '2', '3'], ['4', '5', '6'], ['7', '8', '9'], ['', '0', 'del']].map((row) => (
            <View key={row.join()} style={s.keyRow}>
              {row.map((k) =>
                k === '' ? (
                  <View key="gap" style={s.key} />
                ) : (
                  <Pressable
                    key={k}
                    accessibilityRole="button"
                    accessibilityLabel={k === 'del' ? 'Delete last digit' : k}
                    onPress={() => (k === 'del' ? p.onDelete() : p.onKey(k))}
                    style={({ pressed }) => [s.key, k !== 'del' && s.keyOn, pressed && { opacity: 0.6 }]}
                  >
                    {k === 'del' ? <Backspace /> : <Text style={s.keyText}>{k}</Text>}
                  </Pressable>
                ),
              )}
            </View>
          ))}
        </View>
        <View style={s.grow} />
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: !p.canSubmit, busy: p.busy }}
          disabled={!p.canSubmit}
          onPress={p.onSubmit}
          style={[s.cta, !p.canSubmit && { opacity: 0.5 }]}
        >
          <Text style={s.ctaText}>{p.phase === 'code' ? (p.busy ? 'Signing in…' : 'Sign in') : p.busy ? 'Sending…' : 'Send code'}</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const Backspace = () => (
  <Svg width={32} height={32} viewBox="0 0 24 24" fill="none" stroke={c.ink} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <Path d="M8 5h13v14H8l-6-7zM11 9l6 6M17 9l-6 6" />
  </Svg>
);

const text = { includeFontPadding: false, color: c.ink, fontFamily: f.regular } as const;
const nums = { ...text, fontVariant: ['tabular-nums' as const] };
const head = { ...nums, fontFamily: f.heading };
const bold = { ...text, fontFamily: f.bold };

const s = StyleSheet.create({
  page: { flex: 1, flexDirection: 'row', backgroundColor: c.background },
  art: { overflow: 'hidden' },
  slogan: { ...head, position: 'absolute', left: 40, top: 36, fontSize: 46, lineHeight: 54, letterSpacing: -0.92 },
  form: { flexGrow: 1, paddingLeft: 56, paddingRight: 32, paddingTop: 36, paddingBottom: 28 },
  narrow: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 20 },
  grow: { flexGrow: 1, minHeight: 12 },
  title: { ...head, fontSize: 46, lineHeight: 54, letterSpacing: -0.92, marginBottom: 22 },
  titleNarrow: { fontSize: 30, lineHeight: 38, letterSpacing: -0.6 },
  sent: { minHeight: 80, marginBottom: 20, flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderColor: rule },
  intro: { ...text, color: c.muted, fontSize: 17, lineHeight: 24, textAlignVertical: 'center' },
  tick: { width: 42 },
  sentText: { flex: 1 },
  sentLabel: { ...text, color: c.muted, fontSize: 17, lineHeight: 24 },
  sentPhone: { ...nums, fontFamily: f.bold, fontSize: 22, lineHeight: 30 },
  change: { width: 120, height: 56, alignItems: 'center', justifyContent: 'center' },
  changeText: { ...bold, color: c.primary, fontSize: 18, lineHeight: 22 },
  heading: { ...head, fontSize: 22, lineHeight: 30, letterSpacing: -0.44, marginBottom: 10 },
  boxes: { flexDirection: 'row', gap: 10 },
  box: { flex: 1, height: 92, borderRadius: 16, borderWidth: 2, borderColor: c.ink, backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center' },
  boxGap: { marginLeft: 12 },
  digit: { ...head, fontSize: 52, lineHeight: 66, letterSpacing: -1.04 },
  phoneBox: { flex: 0, flexDirection: 'row', gap: 16 },
  code91: { ...head, color: c.muted, fontSize: 32, lineHeight: 44 },
  phone: { ...head, fontSize: 40, lineHeight: 52 },
  under: { minHeight: 28, marginTop: 14, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 12 },
  noSms: { ...text, color: c.muted, fontSize: 17, lineHeight: 28 },
  resend: { ...nums, fontFamily: f.semibold, fontSize: 17, lineHeight: 28 },
  error: { ...text, flex: 1, fontFamily: f.semibold, color: c.error, fontSize: 17, lineHeight: 24 },
  keys: { gap: 8, marginTop: 22 },
  keyRow: { flexDirection: 'row', gap: 10 },
  shop: { position: 'absolute', left: '3.33%', bottom: 0 },
  key: { flex: 1, height: 68, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  keyOn: { backgroundColor: keyFill },
  keyText: { ...head, fontSize: 32, lineHeight: 40, letterSpacing: -0.64 },
  cta: { height: 76, borderRadius: 20, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center' },
  ctaText: { ...bold, fontSize: 22, lineHeight: 28 },
});
