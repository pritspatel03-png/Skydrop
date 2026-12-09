import { useState } from 'react';
import { View, StyleSheet, Pressable, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { Screen, H2, Body, Caption, Button, Card, Sheet, ModeBadge, theme } from '@skydrop/ui-native';
import { ApiError } from '@skydrop/shared';
import { useAppStore } from '../lib/store';
import { nearbyDropPoints, type DropPoint as DP } from '../lib/catalog';
import { patchMe } from '../lib/auth';

// C05 Choose drop point. MapLibre + live location need a dev build (Sprint 1+);
// here we query a fixed Ahmedabad centre (the permission-denied path).
const CENTER = { lat: 23.0338, lng: 72.585 };

export default function DropPoint() {
  const router = useRouter();
  const setDefaultDropPoint = useAppStore((s) => s.setDefaultDropPoint);
  const [selected, setSelected] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveErr, setSaveErr] = useState<string | null>(null);

  const { data, isLoading, error } = useQuery({
    queryKey: ['drop-points', CENTER.lat, CENTER.lng],
    queryFn: () => nearbyDropPoints(CENTER.lat, CENTER.lng, 3),
  });
  const items = data?.items ?? [];
  const chosen = items.find((o) => o.id === (selected ?? items[0]?.id));

  const outside = error instanceof ApiError && error.code === 'OUTSIDE_SERVICE_AREA';

  const confirm = async () => {
    if (!chosen) return;
    setSaving(true);
    setSaveErr(null);
    try {
      await patchMe({ default_drop_point_id: chosen.id });
      setDefaultDropPoint({ id: chosen.id, name: chosen.name, hub_id: chosen.hub_id });
      router.replace('/home');
    } catch (e) {
      setSaveErr(e instanceof ApiError ? e.message : 'Could not save your drop point.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen padded={false}>
      <View style={styles.map}>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={20} color={theme.colors.muted} />
          <Caption style={{ fontSize: 16, color: theme.colors.ink }}>Navrangpura, Ahmedabad</Caption>
        </View>
        <View style={styles.pin}>
          <Ionicons name="location" size={40} color={theme.colors.primary} />
        </View>
      </View>

      <Sheet style={styles.sheet}>
        <H2>Drop point</H2>
        {isLoading ? (
          <ActivityIndicator color={theme.colors.primary} style={{ marginTop: 24 }} />
        ) : outside ? (
          <Caption style={styles.msg}>We only deliver inside Ahmedabad for now.</Caption>
        ) : error ? (
          <Caption style={styles.msg}>Could not load drop points. Pull to retry.</Caption>
        ) : items.length === 0 ? (
          <Caption style={styles.msg}>No drop points near here yet.</Caption>
        ) : (
          items.map((o) => <DropOption key={o.id} o={o} on={o.id === (selected ?? items[0]?.id)} onPress={() => setSelected(o.id)} />)
        )}
        <View style={{ flex: 1 }} />
        {saveErr ? <Caption style={{ color: theme.colors.error }}>{saveErr}</Caption> : null}
        <Button label="Confirm drop point" disabled={!chosen || saving} loading={saving} onPress={confirm} />
      </Sheet>
    </Screen>
  );
}

function DropOption({ o, on, onPress }: { o: DP; on: boolean; onPress: () => void }) {
  const km = o.walking_distance_m != null ? `${(o.walking_distance_m / 1000).toFixed(1)} km walk` : null;
  return (
    <Pressable onPress={onPress}>
      <Card tint={on ? theme.colors.surfaceAlt : undefined} style={on ? styles.cardOn : undefined}>
        <Body style={{ fontWeight: '600' }}>{o.name}</Body>
        <Caption style={{ marginTop: 4 }}>
          {[km, o.locker.has_locker ? `${o.locker.slots_free} lockers free` : null].filter(Boolean).join(' · ') || o.type}
        </Caption>
        {o.serviceable ? (
          <View style={{ marginTop: 8 }}>
            <ModeBadge mode="drone" note="can land here" />
          </View>
        ) : (
          <Caption style={{ marginTop: 6, color: theme.colors.muted }}>{o.unserviceable_reason ?? 'Not serviceable yet'}</Caption>
        )}
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  map: { flex: 1, backgroundColor: '#F3EFE7' },
  searchBar: {
    position: 'absolute',
    top: 20,
    left: 20,
    right: 20,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderWidth: 1,
    borderColor: theme.colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
  },
  pin: { position: 'absolute', top: '42%', left: '46%' },
  sheet: { height: 380 },
  cardOn: { borderWidth: 2, borderColor: theme.colors.primary },
  msg: { marginTop: 20, color: theme.colors.muted },
});
