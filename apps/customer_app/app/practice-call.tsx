import { Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Button, Screen, theme, H1, Body } from '@skydrop/ui-native';
import { useT } from '../lib/i18n';

/** Demo builds come here instead of the dialler. */
export default function PracticeCall() {
  const router = useRouter();
  const t = useT();
  const { number } = useLocalSearchParams<{ number: string }>();
  return (
    <Screen>
      <View style={{ flex: 1, justifyContent: 'center', gap: 16 }}>
        <H1>{t('practiceTitle')}</H1>
        <Body>{t('practiceBody', { number: number ?? '' })}</Body>
        <Text style={{ fontFamily: theme.fonts.semibold, color: theme.colors.ink }}>{t('sosDemo')}</Text>
      </View>
      <Button label={t('practiceDone')} variant="secondary" onPress={() => router.back()} />
    </Screen>
  );
}
