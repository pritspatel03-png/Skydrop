import { View, StyleSheet, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, H1, Body, Caption, Button, theme } from '@skydrop/ui-native';
import { useAppStore, type Lang } from '../lib/store';

// C02 Welcome and language.
const LANGS: { code: Lang; label: string }[] = [
  { code: 'gu', label: 'ગુજરાતી' },
  { code: 'hi', label: 'हिन्दी' },
  { code: 'en', label: 'English' },
];

export default function Welcome() {
  const router = useRouter();
  const { lang, setLang } = useAppStore();

  return (
    <Screen padded={false}>
      <View style={styles.hero} />
      <View style={styles.body}>
        <H1>Choose your language</H1>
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
        <Caption>You can change this later in Profile.</Caption>
        <View style={{ flex: 1 }} />
        <Button label="Continue" onPress={() => router.push('/login')} />
        <Caption style={styles.terms}>Privacy and terms</Caption>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { height: 300, backgroundColor: theme.colors.surfaceAlt },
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
