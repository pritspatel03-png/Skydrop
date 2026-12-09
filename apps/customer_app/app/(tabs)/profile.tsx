import { useState } from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen, H1, H2, Body, Caption, Card, Button, theme } from '@skydrop/ui-native';
import { useAppStore, type Lang } from '../../lib/store';
import { logout, patchMe } from '../../lib/auth';

const LANGS: { code: Lang; label: string }[] = [
  { code: 'en', label: 'English' },
  { code: 'gu', label: 'ગુજરાતી' },
  { code: 'hi', label: 'हिन्दी' },
];

export default function Profile() {
  const router = useRouter();
  const user = useAppStore((s) => s.user);
  const lang = useAppStore((s) => s.lang);
  const setLang = useAppStore((s) => s.setLang);
  const [busy, setBusy] = useState(false);

  const changeLang = async (code: Lang) => {
    setLang(code);
    try {
      await patchMe({ language: code });
    } catch {
      // keep local choice even if the save fails
    }
  };

  const signOut = async () => {
    setBusy(true);
    await logout();
    router.replace('/welcome');
  };

  return (
    <Screen>
      <H1>Profile</H1>
      {user ? (
        <Card style={{ gap: 4, marginTop: 12 }}>
          <Body style={{ fontWeight: '700', fontSize: 18 }}>{user.name ?? 'SkyDrop customer'}</Body>
          <Caption>{user.phone}</Caption>
        </Card>
      ) : null}

      <H2 style={{ fontSize: 16, marginTop: 20 }}>Language</H2>
      <View style={styles.langRow}>
        {LANGS.map((l) => {
          const on = lang === l.code;
          return (
            <Pressable key={l.code} onPress={() => changeLang(l.code)} style={[styles.chip, on && styles.chipOn]}>
              <Caption style={[{ fontWeight: '600', color: theme.colors.ink }, on && { color: theme.colors.primary }]}>{l.label}</Caption>
            </Pressable>
          );
        })}
      </View>

      <View style={{ flex: 1 }} />
      <Button label="Log out" variant="secondary" loading={busy} disabled={busy} onPress={signOut} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  langRow: { flexDirection: 'row', gap: 8, marginTop: 10 },
  chip: { height: 40, paddingHorizontal: 16, borderRadius: 20, backgroundColor: '#EFEAE1', justifyContent: 'center' },
  chipOn: { backgroundColor: theme.colors.surfaceAlt, borderWidth: 1.5, borderColor: theme.colors.primary },
});
