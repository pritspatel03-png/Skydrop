import { useState } from 'react';
import { View, StyleSheet, Pressable, ActivityIndicator, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { Screen, H2, Body, Caption, Button, Card, Sheet, ModeBadge, theme } from '@skydrop/ui-native';
import { ApiError } from '@skydrop/shared';
import { useAppStore } from '../lib/store';
import { nearbyDropPoints, type DropPoint as DP } from '../lib/catalog';
import { patchMe } from '../lib/auth';
import { MapPicker } from '../components/MapPicker';
import { EmptyScene } from '../components/EmptyScene';

// C05 Choose drop point. Drag the OSM map to set your location; drop points and
// their walking distances refresh from the map centre.
const CENTER = { lat: 23.0338, lng: 72.585 };

export default function DropPoint() {
  const router = useRouter();
  const setDefaultDropPoint = useAppStore((s) => s.setDefaultDropPoint);
  const [center, setCenter] = useState(CENTER);
  const [selected, setSelected] = useState<string | null>(null);
  const [focus, setFocus] = useState<{ lat: number; lng: number } | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveErr, setSaveErr] = useState<string | null>(null);

  // Round to ~110 m so panning doesn't fire a request on every pixel.
  const qLat = Math.round(center.lat * 1000) / 1000;
  const qLng = Math.round(center.lng * 1000) / 1000;

  const { data, isLoading, isFetching, error } = useQuery({
    queryKey: ['drop-points', qLat, qLng],
    queryFn: () => nearbyDropPoints(qLat, qLng, 5),
    placeholderData: keepPreviousData,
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
        <MapPicker
          lat={CENTER.lat}
          lng={CENTER.lng}
          onCenterChange={(lat, lng) => setCenter({ lat, lng })}
          points={items.map((o) => ({ id: o.id, lat: o.location.lat, lng: o.location.lng }))}
          focus={focus}
        />
        <View style={styles.searchBar} pointerEvents="none">
          <Ionicons name="navigate" size={18} color={theme.colors.muted} />
          <Caption style={{ fontSize: 15, color: theme.colors.ink }}>Drag the map to set your location</Caption>
        </View>
        {/* fixed centre pin: the map pans underneath it */}
        <View style={styles.pinWrap} pointerEvents="none">
          <View style={styles.dropChip}><Caption style={styles.dropChipText}>Drop here</Caption></View>
          <Ionicons name="location" size={44} color={theme.colors.primary} />
        </View>
        {isFetching ? (
          <View style={styles.fetching} pointerEvents="none">
            <ActivityIndicator size="small" color={theme.colors.primary} />
          </View>
        ) : null}
      </View>

      <Sheet style={styles.sheet}>
        <H2>Drop point</H2>
        {isLoading ? (
          <ActivityIndicator color={theme.colors.primary} style={{ marginTop: 24 }} />
        ) : outside ? (
          <Caption style={styles.msg}>We only deliver inside Ahmedabad for now.</Caption>
        ) : error ? (
          <Caption style={styles.msg}>Could not load drop points. Drag the map to retry.</Caption>
        ) : items.length === 0 ? (
          <EmptyScene scene="locker" title="No drop points near here" body="Move the map to look somewhere else." />
        ) : (
          <ScrollView style={{ flex: 1 }} contentContainerStyle={{ gap: 10, paddingVertical: 4 }} showsVerticalScrollIndicator={false}>
            {items.map((o) => (
              <DropOption
                key={o.id}
                o={o}
                on={o.id === (selected ?? items[0]?.id)}
                onPress={() => {
                  setSelected(o.id);
                  setFocus({ lat: o.location.lat, lng: o.location.lng });
                }}
              />
            ))}
          </ScrollView>
        )}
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
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderWidth: 1,
    borderColor: theme.colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
  },
  // Centre the pin over the map; nudge up so the tip marks the exact centre.
  pinWrap: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center', paddingBottom: 44 },
  dropChip: { backgroundColor: theme.colors.ink, borderRadius: 14, paddingHorizontal: 12, paddingVertical: 6, marginBottom: 4 },
  dropChipText: { color: '#FFFFFF', fontFamily: theme.fonts.semibold, fontSize: 13 },
  grabber: { alignSelf: 'center', width: 40, height: 5, borderRadius: 3, backgroundColor: '#E3DED4', marginBottom: 10 },
  fetching: { position: 'absolute', bottom: 16, right: 16, backgroundColor: 'rgba(255,255,255,0.9)', borderRadius: 16, padding: 8 },
  sheet: { height: 380 },
  cardOn: { borderWidth: 2, borderColor: theme.colors.primary },
  msg: { marginTop: 20, color: theme.colors.muted },
});
