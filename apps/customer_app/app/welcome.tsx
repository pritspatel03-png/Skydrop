import { View, StyleSheet, Pressable, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, H1, Body, Caption, Button, theme } from '@skydrop/ui-native';
import { useAppStore, type Lang } from '../lib/store';
import { useT } from '../lib/i18n';

// C02 Welcome and language.
const LANGS: { code: Lang; label: string }[] = [
  { code: 'gu', label: 'ગુજરાતી' },
  { code: 'hi', label: 'हिन्दी' },
  { code: 'en', label: 'English' },
];

export default function Welcome() {
  const router = useRouter();
  const { lang, setLang } = useAppStore();
  const t = useT();

  return (
    <Screen padded={false}>
      <View style={styles.hero}>
        <Text style={styles.kite}>🪁</Text>
        <Text style={styles.brand}>SkyDrop</Text>
        <Text style={styles.heroTagline}>{t('tagline')}</Text>
      </View>
      <View style={styles.body}>
        <H1>{t('chooseLanguage')}</H1>
        <View style={{ gap: 10 }}>
          {LANGS.map((l) => {
            const selected = lang === l.code;
            return (
              <Pressable
                key={l.code}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                onPress={() => setLang(l.code)}
                style={[styles.option, selected && styles.optionOn]}
              >
                <Body style={styles.optionLabel}>{l.label}</Body>
                <View style={[styles.radio, selected && styles.radioOn]}>
                  {selected ? <Ionicons name="checkmark" size={14} color="#fff" /> : null}
                </View>
              </Pressable>
            );
          })}
        </View>
        <Caption>{t('changeLater')}</Caption>
        <View style={{ flex: 1 }} />
        <Button label={t('continue')} onPress={() => router.push('/login')} />
        <Caption style={styles.terms}>{t('privacyTerms')}</Caption>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    height: 300,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  kite: { fontSize: 72 },
  brand: { fontSize: 36, fontWeight: '800', color: '#fff', letterSpacing: 0.5 },
  heroTagline: { fontSize: 15, color: '#EAF2FB', textAlign: 'center' },
  body: { flex: 1, padding: 20, gap: 14 },
  option: {
    height: 72,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#E3DED4',
    backgroundColor: theme.colors.surface,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
  },
  optionOn: { borderWidth: 2, borderColor: theme.colors.primary, backgroundColor: theme.colors.surfaceAlt },
  optionLabel: { fontSize: 20, fontWeight: '600' },
  radio: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    borderColor: '#C9C2B5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOn: { borderColor: theme.colors.primary, backgroundColor: theme.colors.primary },
  terms: { textAlign: 'center', color: theme.colors.primary },
});
