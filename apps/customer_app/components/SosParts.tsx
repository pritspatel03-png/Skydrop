// Shared SOS pieces (COMPONENTS-SPRINT9.md): demo notice, call button, big choice buttons.
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Phone } from 'lucide-react-native';
import { theme } from '@skydrop/ui-native';
import { useT } from '../lib/i18n';

export function DemoNotice() {
  const t = useT();
  return <Text style={s.demo} accessibilityRole="alert">{t('sosDemo')}</Text>;
}

export function CallButton({ number, onPress, size = 'big' }: { number: string; onPress: () => void; size?: 'big' | 'small' | 'dock' }) {
  const t = useT();
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={[s.call, s[size]]}>
      <Phone size={size === 'big' ? 32 : 20} color={theme.colors.ink} />
      <Text style={[s.callText, size === 'big' && { fontSize: 32 }]}>{t('sosCall', { number })}</Text>
    </Pressable>
  );
}

export function Choice({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={s.choice}>
      <Text style={s.choiceText}>{label}</Text>
    </Pressable>
  );
}

export function Stay({ number }: { number: string }) {
  const t = useT();
  return (
    <View style={{ gap: 6 }}>
      <Text style={s.stay}>{t('sosStay', { number })}</Text>
      <Text style={s.alone}>{t('sosAlone')}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  demo: { includeFontPadding: false, backgroundColor: theme.colors.ink, color: theme.colors.surface, textAlign: 'center', lineHeight: 20, paddingVertical: 8, paddingHorizontal: 12, fontFamily: theme.fonts.semibold, fontSize: 15 },
  call: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, borderRadius: theme.radius.card },
  big: { minHeight: 104, backgroundColor: theme.colors.accent },
  dock: { minHeight: 76, flex: 2, backgroundColor: theme.colors.accent },
  small: { minHeight: 48, paddingHorizontal: 20, borderWidth: 2, borderColor: theme.colors.ink, alignSelf: 'flex-end' },
  callText: { fontFamily: theme.fonts.headingX, fontSize: 20, color: theme.colors.ink },
  choice: { minHeight: 72, borderRadius: theme.radius.card, borderWidth: 2, borderColor: theme.colors.ink, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12 },
  choiceText: { fontFamily: theme.fonts.bold, fontSize: 20, color: theme.colors.ink, textAlign: 'center' },
  stay: { fontFamily: theme.fonts.bold, fontSize: 22, lineHeight: 29, color: theme.colors.ink },
  alone: { fontFamily: theme.fonts.regular, fontSize: 20, lineHeight: 28, color: theme.colors.ink },
});
