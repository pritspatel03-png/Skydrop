import { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { ClipboardList, FileText, ChevronRight, RotateCcw, type LucideIcon } from 'lucide-react-native';
import { Screen, H1, Button, theme } from '@skydrop/ui-native';
import { useAppStore } from '../../lib/store';
import { logout } from '../../lib/auth';

function initials(name: string | null): string {
  if (!name) return 'SD';
  return name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]!.toUpperCase()).join('');
}

function Row({ Icon, label, onPress }: { Icon: LucideIcon; label: string; onPress: () => void }) {
  return (
    <Pressable style={styles.row} onPress={onPress} hitSlop={6}>
      <Icon size={20} color={theme.colors.ink} strokeWidth={2} />
      <Text style={styles.rowLabel}>{label}</Text>
      <ChevronRight size={18} color={theme.colors.muted} strokeWidth={2} />
    </Pressable>
  );
}

export default function Profile() {
  const router = useRouter();
  const user = useAppStore((s) => s.user);
  const [busy, setBusy] = useState(false);

  const signOut = async () => {
    setBusy(true);
    await logout();
    router.replace('/login');
  };

  return (
    <Screen>
      <H1>Profile</H1>

      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initials(user?.name ?? null)}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.name}>{user?.name ?? 'SkyDrop customer'}</Text>
          {user?.phone ? <Text style={styles.phone}>{user.phone}</Text> : null}
        </View>
      </View>

      <View style={styles.rows}>
        <Row Icon={ClipboardList} label="My orders" onPress={() => router.push('/(tabs)/orders')} />
        <View style={styles.divider} />
        <Row Icon={FileText} label="Prescriptions" onPress={() => router.push('/(tabs)/prescriptions')} />
        <View style={styles.divider} />
        <Row Icon={RotateCcw} label="Refill reminders" onPress={() => router.push('/refill-reminders')} />
      </View>

      <View style={{ flex: 1 }} />
      <Button label="Log out" variant="secondary" loading={busy} disabled={busy} onPress={signOut} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 16 },
  avatar: { width: 60, height: 60, borderRadius: 30, backgroundColor: theme.colors.accent, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontFamily: theme.fonts.bold, fontSize: 22, color: theme.colors.ink },
  name: { fontFamily: theme.fonts.heading, fontSize: 20, color: theme.colors.ink },
  phone: { fontFamily: theme.fonts.regular, fontSize: 14, color: theme.colors.muted, marginTop: 2 },
  rows: { marginTop: 24, backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.border, borderRadius: 20, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 16, paddingVertical: 16, minHeight: 48 },
  rowLabel: { flex: 1, fontFamily: theme.fonts.semibold, fontSize: 15, color: theme.colors.ink },
  divider: { height: 1, backgroundColor: theme.colors.border, marginLeft: 50 },
});
