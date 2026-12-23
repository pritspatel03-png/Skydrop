// S9-FE-02 · S9x-07: the person, what they have now, then the rows.
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { ChevronRight, ClipboardList, FileText, MapPin, RotateCcw, type LucideIcon } from 'lucide-react-native';
import { Button, Screen, theme } from '@skydrop/ui-native';
import { useAppStore } from '../../lib/store';
import { logout } from '../../lib/auth';
import { useT } from '../../lib/i18n';
import { getActivity } from '../../lib/activity';
import { ActivityRow } from '../../components/ActivityRow';
import { Art } from '../../components/Art';

const OVER = ['Delivered', 'Cancelled', 'Failed', 'Closed', 'Settled', 'Cannot deliver'];

function Row({ Icon, label, onPress }: { Icon: LucideIcon; label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" style={s.row} onPress={onPress}>
      <Icon size={20} color={theme.colors.ink} strokeWidth={2} />
      <Text style={s.rowLabel}>{label}</Text>
      <ChevronRight size={18} color={theme.colors.muted} strokeWidth={2} />
    </Pressable>
  );
}

export default function Profile() {
  const t = useT();
  const router = useRouter();
  const user = useAppStore((x) => x.user);
  const [busy, setBusy] = useState(false);
  const recent = useQuery({ queryKey: ['activity', 'now'], queryFn: () => getActivity(undefined, undefined, 10), enabled: !!user });
  const now = recent.data?.items.filter((a) => !OVER.includes(a.status_label)).slice(0, 3) ?? [];

  const signOut = async () => {
    setBusy(true);
    await logout();
    router.replace('/login');
  };

  return (
    <Screen padded={false}>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }}>
        <View style={s.head}>
          <View style={{ flex: 1 }}>
            <Text style={s.name} accessibilityRole="header">{user?.name ?? t('profileCustomer')}</Text>
            {user?.phone ? <Text style={s.phone}>{user.phone}</Text> : null}
          </View>
          <Art name="customer-portrait" size={110} />
        </View>
        <Text style={s.h2}>{t('profileNow')}</Text>
        {recent.isError && <Text style={s.phone}>{(recent.error as Error).message}</Text>}
        {!now.length && !recent.isLoading && !recent.isError && <Text style={s.phone}>{t('profileNothing')}</Text>}
        {now.map((a) => <ActivityRow key={a.kind + a.id} a={a} />)}
        <View>
          <Row Icon={ClipboardList} label={t('profileAll')} onPress={() => router.push('/activity')} />
          <Row Icon={FileText} label={t('profilePrescriptions')} onPress={() => router.push('/(tabs)/prescriptions')} />
          <Row Icon={RotateCcw} label={t('profileRefill')} onPress={() => router.push('/refill-reminders')} />
          <Row Icon={MapPin} label={t('profileAddress')} onPress={() => router.push('/drop-point')} />
        </View>
        <Button label={t('profileLogout')} variant="secondary" loading={busy} disabled={busy} onPress={signOut} />
      </ScrollView>
    </Screen>
  );
}

const s = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: theme.hub.leafTint, borderRadius: theme.radius.card, padding: 20 },
  name: { fontFamily: theme.fonts.headingX, fontSize: 34, lineHeight: 40, color: theme.colors.ink },
  phone: { fontFamily: theme.fonts.regular, fontSize: 15, color: theme.colors.muted },
  h2: { fontFamily: theme.fonts.heading, fontSize: 20, color: theme.colors.ink },
  row: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 14, borderBottomWidth: 1, borderColor: theme.colors.border },
  rowLabel: { flex: 1, fontFamily: theme.fonts.semibold, fontSize: 16, color: theme.colors.ink },
});
