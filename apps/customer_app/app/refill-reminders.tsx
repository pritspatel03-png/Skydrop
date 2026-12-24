// S8x-03 settings: Profile → Refill reminders.
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { BackButton, Button, H1, Screen, Shimmer, theme } from '@skydrop/ui-native';
import { ApiError } from '@skydrop/shared';
import { getRefillSettings, saveRefill, shortDate, NO_ADVICE, type RefillItem } from '../lib/refill';
import { RefillSettingsView } from '../components/design/S8x03';
import { useT } from '../lib/i18n';

export default function RefillReminders() {
  const router = useRouter();
  const t = useT();
  const client = useQueryClient();
  const query = useQuery({ queryKey: ['refill-settings'], queryFn: getRefillSettings });
  const save = useMutation({
    mutationFn: (body: Parameters<typeof saveRefill>[0]) => saveRefill(body),
    onSuccess: (data) => {
      client.setQueryData(['refill-settings'], data);
      void client.invalidateQueries({ queryKey: ['refill-suggestions'] });
    },
  });
  const message = (e: unknown) => (e instanceof ApiError ? e.friendly() : e ? t('refillOffline') : undefined);
  const about = (i: RefillItem) =>
    i.regular && i.next_date
      ? t('refillEvery', { n: i.cadence_days ?? 0, date: shortDate(i.next_date) })
      : t('refillIrregular');
  const settings = query.data;

  if (!settings) {
    return (
      <Screen>
        <View style={styles.header}>
          <BackButton onPress={() => router.back()} />
          <H1 style={{ fontSize: 24, lineHeight: 30 }}>{t('refillTitle')}</H1>
        </View>
        {query.error || query.isPaused ? (
          <View style={{ flex: 1, justifyContent: 'center', gap: 12 }}>
            <Text style={styles.message}>{query.isPaused ? t('refillOffline') : message(query.error)}</Text>
            <Button label={t('tryAgain')} variant="secondary" onPress={() => void query.refetch()} />
          </View>
        ) : (
          <View testID="refill-loading" style={{ gap: 14, marginTop: 16 }}>
            <Shimmer style={{ height: 200, borderRadius: 20 }} />
            <Shimmer style={{ height: 96, borderRadius: 20 }} />
          </View>
        )}
      </Screen>
    );
  }

  return (
    <RefillSettingsView
      onBack={() => router.back()}
      title={t('refillTitle')}
      saved={save.isSuccess ? t('saved') : undefined}
      heading={settings.items.length ? t('refillHeading') : t('refillNone')}
      sub={settings.items.length ? t('refillSub') : t('refillNoneBody')}
      rows={settings.items.map((item) => ({
        id: item.product_id,
        name: item.name,
        about: about(item),
        on: item.enabled,
        disabled: save.isPending || (!item.regular && !item.enabled),
        onToggle: () => save.mutate({ product_id: item.product_id, enabled: !item.enabled, days_before: settings.days_before }),
      }))}
      daysTitle={t('refillRemindMe')}
      days={([3, 5] as const).map((n) => ({
        label: t('refillDays', { n }),
        on: settings.days_before === n,
        onPress: () => save.mutate({ days_before: n }),
      }))}
      note={`${t('refillNote')} ${NO_ADVICE}`}
      switchLabel={(name) => t('refillSwitch', { name })}
      extra={save.error ? <Text accessibilityRole="alert" style={[styles.message, styles.error]}>{message(save.error)}</Text> : null}
    />
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  message: { fontFamily: theme.fonts.regular, fontSize: 14, color: theme.colors.muted, textAlign: 'center', marginHorizontal: 20, marginTop: 8 },
  error: { color: theme.colors.error },
});
