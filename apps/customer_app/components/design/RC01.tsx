// RC-01 welcome, phone and code. Sizes and colours are the ones in the RC-01 design.
import { useState, type ReactNode } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { theme } from '@skydrop/ui-native';
import { Icon, Scene } from '@skydrop/ui-native/src/art';
import type { IconName } from '@skydrop/shared/art';
import { useT } from '../../lib/i18n';
import { scenes } from './scenes-rc01';

const c = theme.colors;
const f = theme.fonts;

function Page({ children, art }: { children: ReactNode; art?: (height: number) => ReactNode }) {
  const insets = useSafeAreaInsets();
  const window = useWindowDimensions();
  const height = window.height - insets.top - insets.bottom;
  return (
    <View style={[s.page, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <ScrollView contentContainerStyle={s.grow} keyboardShouldPersistTaps="handled">
        {art && <View style={StyleSheet.absoluteFill}>{art(height)}</View>}
        {children}
      </ScrollView>
    </View>
  );
}

export function Cta({
  label,
  onPress,
  disabled,
  icon,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  icon?: IconName;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [s.cta, disabled && s.off, pressed && s.pressed]}
    >
      {icon && <Icon name={icon} />}
      <Text style={s.ctaText}>{label}</Text>
    </Pressable>
  );
}

export function Back({ onPress }: { onPress: () => void }) {
  const t = useT();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('back')}
      onPress={onPress}
      style={s.back}
    >
      <Icon name="back" />
    </Pressable>
  );
}

function Top({ scene, label, onBack }: { scene: string; label: string; onBack: () => void }) {
  const { width } = useWindowDimensions();
  return (
    <View>
      <Scene xml={scene} width={width} height={250} fit="slice" label={label} />
      <Back onPress={onBack} />
    </View>
  );
}

export function Welcome({ onStart }: { onStart: () => void }) {
  const t = useT();
  const { width, fontScale } = useWindowDimensions();
  return (
    <Page
      art={(height) => (
        <Scene
          xml={scenes.welcome}
          width={width}
          height={height}
          fit="slice"
          label={t('welcomeArt')}
        />
      )}
    >
      {/* Large text reaches into the drawing, so give it a plain backing. */}
      <View style={fontScale > 1.15 && s.backed}>
        <View style={s.logo}>
          <Scene xml={scenes.logo} width={149.2} height={38} label="SkyDrop" />
        </View>
        <Text accessibilityRole="header" style={s.hero}>
          {t('welcomeTitle')}
        </Text>
        <Text style={s.heroSub}>{t('welcomeSub')}</Text>
      </View>
      <View style={s.spacer} />
      <Cta label={t('welcomeStart')} onPress={onStart} />
      <Text style={[s.demo, fontScale > 1.15 && s.backed]}>{t('welcomeDemo')}</Text>
    </Page>
  );
}

export type PhoneProps = {
  countries: { cc: string; label: string }[];
  country: string;
  onCountry: (cc: string) => void;
  phone: string;
  onPhone: (value: string) => void;
  error?: string | null;
  canSend: boolean;
  busy?: boolean;
  onSend: () => void;
  onBack: () => void;
  onSos: () => void;
};

export function Phone(p: PhoneProps) {
  const t = useT();
  const [picking, setPicking] = useState(false);
  return (
    <Page>
      <Top scene={scenes.phoneTop} label={t('phoneArt')} onBack={p.onBack} />
      <Text accessibilityRole="header" style={s.title}>
        {t('phoneTitle')}
      </Text>
      <View style={s.field}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('countryCode', { cc: p.country })}
          accessibilityState={{ expanded: picking }}
          onPress={() => setPicking((open) => !open)}
          hitSlop={8}
          style={s.cc}
        >
          <Text numberOfLines={1} maxFontSizeMultiplier={1.3} style={s.ccText}>
            {p.country}
          </Text>
        </Pressable>
        <TextInput
          accessibilityLabel={t('mobileNumber')}
          value={p.phone}
          onChangeText={p.onPhone}
          keyboardType="phone-pad"
          autoComplete="tel-national"
          autoFocus
          maxLength={14}
          selectionColor={c.primary}
          style={s.number}
        />
      </View>
      {picking ? (
        <View style={s.countries}>
          {p.countries.map((x) => (
            <Pressable
              key={x.cc}
              accessibilityRole="radio"
              accessibilityState={{ selected: x.cc === p.country }}
              onPress={() => {
                setPicking(false);
                p.onCountry(x.cc);
              }}
              style={[s.chip, x.cc === p.country && s.chipOn]}
            >
              <Text style={s.body}>
                {x.label} {x.cc}
              </Text>
            </Pressable>
          ))}
        </View>
      ) : (
        <View style={s.help} accessibilityLiveRegion="polite">
          {p.error ? (
            <Text style={[s.body, s.rose]}>{p.error}</Text>
          ) : (
            <>
              <Text style={s.body}>{t('phoneHelp1')}</Text>
              <Text style={s.body}>{t('phoneHelp2')}</Text>
            </>
          )}
        </View>
      )}
      <Cta
        label={p.busy ? t('sending') : t('textMeCode')}
        disabled={!p.canSend}
        onPress={p.onSend}
      />
      {/* S9-FE-03: help must not wait for a sign-in. Not in the RC-01 design. */}
      <Pressable accessibilityRole="button" onPress={p.onSos} style={s.link}>
        <Text style={[s.linkText, s.rose]}>{t('loginSos')}</Text>
      </Pressable>
    </Page>
  );
}

export type CodeProps = {
  code: string;
  onCode: (value: string) => void;
  sentTo: string;
  devCode?: string;
  error?: string | null;
  seconds: number;
  busy?: boolean;
  cta: string;
  canSubmit: boolean;
  onSubmit: () => void;
  onResend: () => void;
  onChange: () => void;
  onHelp: () => void;
};

export function Code(p: CodeProps) {
  const t = useT();
  const time = `0:${String(p.seconds).padStart(2, '0')}`;
  return (
    <Page>
      <Top scene={scenes.codeTop} label={t('codeArt')} onBack={p.onChange} />
      <Text accessibilityRole="header" style={s.title}>
        {t('codeTitle')}
      </Text>
      <View style={s.digits}>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <View
            key={i}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            style={[s.digit, i === 3 && s.digitGap, !!p.error && s.digitError]}
          >
            <Text maxFontSizeMultiplier={1.2} style={s.digitText}>
              {p.code[i] ?? ''}
            </Text>
          </View>
        ))}
        {/* One real input over the six lines, so SMS autofill and paste work. */}
        <TextInput
          accessibilityLabel={t('sixDigit')}
          value={p.code}
          onChangeText={(v) => p.onCode(v.replace(/\D/g, '').slice(0, 6))}
          keyboardType="number-pad"
          textContentType="oneTimeCode"
          autoComplete="sms-otp"
          autoFocus
          caretHidden
          style={s.hidden}
        />
      </View>
      <View style={s.sent}>
        <Text accessibilityLiveRegion="polite" style={[s.body, s.sentText, !!p.error && s.rose]}>
          {p.error ?? t('sentTo', { phone: p.sentTo })}
        </Text>
        <Pressable accessibilityRole="button" onPress={p.onChange} style={s.change}>
          <Text style={s.changeText}>{t('change')}</Text>
        </Pressable>
      </View>
      {p.devCode ? (
        <Text style={s.dev}>
          {t('testCode')} <Text style={s.devCode}>{p.devCode}</Text>
        </Text>
      ) : (
        <View style={s.noDev} />
      )}
      <Cta label={p.cta} disabled={!p.canSubmit} onPress={p.onSubmit} />
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: p.seconds > 0 }}
        disabled={p.seconds > 0 || p.busy}
        onPress={p.onResend}
        style={s.resend}
      >
        <Text style={s.resendText}>
          {p.seconds > 0 ? t('sendAgainIn', { time }) : t('resendCode')}
        </Text>
      </Pressable>
      <Pressable accessibilityRole="button" onPress={p.onHelp} style={s.link}>
        <Text style={s.linkText}>{t('otpHelp')}</Text>
      </Pressable>
    </Page>
  );
}

const text = { includeFontPadding: false, color: c.ink } as const;

const s = StyleSheet.create({
  backed: { backgroundColor: c.background, paddingBottom: 8 },
  page: { flex: 1, backgroundColor: c.background },
  grow: { flexGrow: 1 },
  spacer: { flex: 1, minHeight: 16 },
  logo: { marginLeft: 16, marginTop: 20, alignSelf: 'flex-start' },
  hero: {
    ...text,
    fontFamily: f.heading,
    fontSize: 44,
    lineHeight: 48,
    letterSpacing: -0.88,
    marginTop: 2,
    marginHorizontal: 20,
  },
  heroSub: {
    ...text,
    fontFamily: f.medium,
    fontSize: 16,
    lineHeight: 22,
    marginTop: 2,
    marginHorizontal: 20,
  },
  demo: {
    ...text,
    fontFamily: f.medium,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    marginTop: 5,
    marginBottom: 9,
    marginHorizontal: 20,
  },
  cta: {
    minHeight: 56,
    marginHorizontal: 20,
    borderRadius: 16,
    backgroundColor: c.accent,
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaText: { ...text, fontFamily: f.bold, fontSize: 17, lineHeight: 24 },
  off: { opacity: 0.5 },
  pressed: { transform: [{ scale: 0.98 }] },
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
  title: {
    ...text,
    fontFamily: f.heading,
    fontSize: 34,
    lineHeight: 40,
    letterSpacing: -0.68,
    marginTop: 15,
    marginHorizontal: 20,
  },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 60,
    marginTop: 13,
    marginHorizontal: 20,
    borderBottomWidth: 3,
    borderBottomColor: c.ink,
  },
  cc: { minWidth: 56, justifyContent: 'center', paddingTop: 2 },
  ccText: { ...text, color: c.muted, fontFamily: f.semibold, fontSize: 22, lineHeight: 32 },
  number: {
    ...text,
    flex: 1,
    padding: 0,
    fontFamily: f.heading,
    fontSize: 36,
    fontVariant: ['tabular-nums'],
  },
  help: { marginTop: 12, marginHorizontal: 20, minHeight: 108 },
  body: { ...text, color: c.muted, fontFamily: f.regular, fontSize: 16, lineHeight: 24 },
  rose: { color: c.error },
  countries: { marginTop: 12, marginHorizontal: 20, minHeight: 108, gap: 8 },
  chip: {
    minHeight: 48,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: c.borderStrong,
    backgroundColor: c.surface,
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  chipOn: { borderWidth: 2, borderColor: c.primary },
  link: { minHeight: 48, alignItems: 'center', justifyContent: 'center', marginHorizontal: 20 },
  linkText: { ...text, color: c.primary, fontFamily: f.semibold, fontSize: 16 },
  digits: { flexDirection: 'row', height: 62, marginTop: 9, marginHorizontal: 20, gap: 8 },
  digit: {
    width: 46,
    height: 58,
    borderBottomWidth: 3,
    borderBottomColor: c.ink,
    alignItems: 'center',
  },
  digitGap: { marginLeft: 18 },
  digitError: { borderBottomColor: c.error },
  digitText: {
    ...text,
    fontFamily: f.heading,
    fontSize: 40,
    lineHeight: 54,
    fontVariant: ['tabular-nums'],
  },
  hidden: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, opacity: 0 },
  sent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 44,
    marginTop: 2,
    marginHorizontal: 20,
  },
  sentText: { flex: 1, marginTop: 0 },
  change: { minWidth: 48, minHeight: 44, alignItems: 'flex-end', justifyContent: 'center' },
  changeText: { ...text, color: c.primary, fontFamily: f.semibold, fontSize: 16 },
  dev: {
    ...text,
    color: c.muted,
    fontFamily: f.regular,
    fontSize: 16,
    lineHeight: 24,
    marginHorizontal: 20,
    marginBottom: 26,
    marginTop: -2,
  },
  devCode: { color: c.ink, fontFamily: f.bold },
  noDev: { height: 48 },
  resend: { minHeight: 48, marginTop: 3, alignItems: 'center', justifyContent: 'center' },
  resendText: { ...text, color: c.muted, fontFamily: f.regular, fontSize: 16, lineHeight: 22 },
});
