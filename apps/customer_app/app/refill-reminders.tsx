// S8x-03 settings: Profile → Refill reminders.
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Animated, { useAnimatedStyle, withSpring, withTiming } from 'react-native-reanimated';
import { BackButton, Button, H1, Screen, Shimmer, theme, useMotion } from '@skydrop/ui-native';
import { ApiError } from '@skydrop/shared';
import { getRefillSettings, saveRefill, shortDate, NO_ADVICE, type RefillItem, type RefillSettings } from '../lib/refill';

function Toggle({ label, on, disabled, onPress }: { label: string; on: boolean; disabled?: boolean; onPress: () => void }) {
  const { reduced } = useMotion();
  const thumb = useAnimatedStyle(() => ({
    transform: [{ translateX: reduced ? withTiming(on ? 20 : 0, { duration: 150 }) : withSpring(on ? 20 : 0) }],
  }), [on, reduced]);
  return (
    <Pressable accessibilityRole="switch" accessibilityLabel={label} accessibilityState={{ checked: on, disabled }}
      disabled={disabled} onPress={onPress} hitSlop={12}
      style={[styles.track, { backgroundColor: on ? theme.colors.success : theme.colors.borderStrong }]}>
      <Animated.View style={[styles.thumb, thumb]} />
    </Pressable>
  );
}

const about = (i: RefillItem) =>
  i.regular && i.next_date ? `Every ~${i.cadence_days} days · next around ${shortDate(i.next_date)}` : 'Not regular enough to predict';

function Form({ settings, saving, error, onSave }: {
  settings: RefillSettings; saving: boolean; error?: string;
  onSave: (changes: { days: 3 | 5; toggled: RefillItem[] }) => void;
}) {
  const [days, setDays] = useState<3 | 5>(settings.days_before);
  const [on, setOn] = useState<Record<string, boolean>>({});
  const value = (i: RefillItem) => on[i.product_id] ?? i.enabled;
  return (
    <>
      <ScrollView contentContainerStyle={{ gap: 14, paddingBottom: 16 }}>
        {settings.items.length === 0 ? (
          <View style={styles.card}>
            <Text style={[styles.name, { paddingVertical: 16 }]}>No regular medicines yet</Text>
            <Text style={[styles.sub, { paddingBottom: 16 }]}>Order a medicine at least twice and it shows up here.</Text>
          </View>
        ) : (
          <View style={styles.card}>
            {settings.items.map((item, index) => (
              <View key={item.product_id} style={[styles.row, index > 0 && styles.divider]}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.name}>{item.name}</Text>
                  <Text style={styles.sub}>{about(item)}</Text>
                </View>
                <Toggle label={`Remind me about ${item.name}`} on={value(item)} disabled={!item.regular && !value(item)}
                  onPress={() => setOn({ ...on, [item.product_id]: !value(item) })} />
              </View>
            ))}
          </View>
        )}
        <View style={[styles.card, { paddingVertical: 14, gap: 12 }]}>
          <Text style={styles.heading}>Remind me</Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {([3, 5] as const).map((n) => (
              <Pressable key={n} accessibilityRole="radio" accessibilityState={{ checked: days === n }} hitSlop={4}
                onPress={() => setDays(n)} style={[styles.choice, days === n && styles.chosen]}>
                <Text style={[styles.choiceText, days === n && { color: theme.colors.primary }]}>{n} days before</Text>
              </Pressable>
            ))}
          </View>
        </View>
        <Text style={styles.privacy}>
          We only use your own order dates. Nothing is shared. Turn off any time; we delete the reminder history within 30 days.
        </Text>
        <Text style={styles.advice}>{NO_ADVICE}</Text>
        {error ? <Text accessibilityRole="alert" style={[styles.sub, { color: theme.colors.error }]}>{error}</Text> : null}
      </ScrollView>
      <Button label="Save" loading={saving} disabled={saving} style={{ height: 56 }}
        onPress={() => onSave({ days, toggled: settings.items.filter((i) => value(i) !== i.enabled).map((i) => ({ ...i, enabled: value(i) })) })} />
    </>
  );
}

export default function RefillReminders() {
  const router = useRouter();
  const client = useQueryClient();
  const query = useQuery({ queryKey: ['refill-settings'], queryFn: getRefillSettings });
  const save = useMutation({
    mutationFn: async ({ days, toggled }: { days: 3 | 5; toggled: RefillItem[] }) => {
      for (const item of toggled) await saveRefill({ product_id: item.product_id, enabled: item.enabled, days_before: days });
      return saveRefill({ days_before: days });
    },
    onSuccess: (data) => {
      client.setQueryData(['refill-settings'], data);
      void client.invalidateQueries({ queryKey: ['refill-suggestions'] });
      router.back();
    },
  });
  const message = (e: unknown) => (e instanceof ApiError ? e.friendly() : e ? 'Check your connection and try again.' : undefined);

  return (
    <Screen>
      <View style={styles.header}>
        <BackButton onPress={() => router.back()} />
        <H1 style={{ fontSize: 24, lineHeight: 30 }}>Refill reminders</H1>
      </View>
      <Text style={styles.intro}>
        We remind you a few days before a regular medicine may run out. Off by default; you choose which ones.
      </Text>
      {query.data ? (
        <Form settings={query.data} saving={save.isPending} error={message(save.error)} onSave={(c) => save.mutate(c)} />
      ) : query.error || query.isPaused ? (
        <View style={{ flex: 1, justifyContent: 'center', gap: 12 }}>
          <Text style={[styles.sub, { textAlign: 'center' }]}>{query.isPaused ? 'You are offline.' : message(query.error)}</Text>
          <Button label="Try again" variant="secondary" onPress={() => void query.refetch()} />
        </View>
      ) : (
        <View testID="refill-loading" style={{ gap: 14 }}>
          <Shimmer style={{ height: 200, borderRadius: 20 }} />
          <Shimmer style={{ height: 96, borderRadius: 20 }} />
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  intro: { fontFamily: theme.fonts.regular, fontSize: 15, lineHeight: 22, color: theme.colors.ink, marginTop: 16, marginBottom: 14 },
  card: { backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.radius.card, paddingHorizontal: 14 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, height: 68 },
  divider: { borderTopWidth: 1, borderTopColor: theme.colors.borderSoft },
  name: { fontFamily: theme.fonts.bold, fontSize: 16, color: theme.colors.ink },
  sub: { fontFamily: theme.fonts.regular, fontSize: 13, color: theme.colors.muted, marginTop: 2 },
  track: { width: 48, height: 28, borderRadius: 14, padding: 3 },
  thumb: { width: 22, height: 22, borderRadius: 11, backgroundColor: theme.colors.surface },
  heading: { fontFamily: theme.fonts.bold, fontSize: 15, color: theme.colors.ink },
  choice: { height: 40, paddingHorizontal: 16, borderRadius: 20, borderWidth: 1, borderColor: theme.colors.borderStrong, justifyContent: 'center' },
  chosen: { borderWidth: 2, borderColor: theme.colors.primary, backgroundColor: theme.colors.surfaceAlt },
  choiceText: { fontFamily: theme.fonts.semibold, fontSize: 15, color: theme.colors.ink },
  privacy: { fontFamily: theme.fonts.regular, fontSize: 13, lineHeight: 19, color: theme.colors.ink, backgroundColor: theme.colors.sand, borderRadius: 16, paddingHorizontal: 14, paddingVertical: 12, overflow: 'hidden' },
  advice: { fontFamily: theme.fonts.regular, fontSize: 12, lineHeight: 18, color: theme.colors.muted },
});
