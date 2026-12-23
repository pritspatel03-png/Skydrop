import { useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '@skydrop/ui-native';
import { ApiError } from '@skydrop/shared';
import { useAppStore } from '../lib/store';
import { nearbyDropPoints } from '../lib/catalog';
import { patchMe } from '../lib/auth';
import { useT } from '../lib/i18n';
import { reasonText, toPlace } from '../lib/places';
import { MapPicker } from '../components/MapPicker';
import { EmptyScene } from '../components/EmptyScene';
import { DropPoints, Unavailable } from '../components/design/RC02';

// RC-02. Drag the OSM map to set your location; drop points and their walking
// distances refresh from the map centre.
const CENTER = { lat: 23.0338, lng: 72.585 };

export default function DropPoint() {
  const router = useRouter();
  const t = useT();
  const saved = useAppStore((s) => s.defaultDropPoint);
  const setDefaultDropPoint = useAppStore((s) => s.setDefaultDropPoint);
  const [center, setCenter] = useState(CENTER);
  const [selected, setSelected] = useState<string | null>(null);
  const [focus, setFocus] = useState<{ lat: number; lng: number } | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveErr, setSaveErr] = useState<string | null>(null);
  const [dismissed, setDismissed] = useState(false);

  // Round to ~110 m so panning doesn't fire a request on every pixel.
  const qLat = Math.round(center.lat * 1000) / 1000;
  const qLng = Math.round(center.lng * 1000) / 1000;

  const { data, isLoading, error } = useQuery({
    queryKey: ['drop-points', qLat, qLng],
    queryFn: () => nearbyDropPoints(qLat, qLng, 10),
    placeholderData: keepPreviousData,
  });
  const items = data?.items ?? [];
  const usable = items.filter((o) => o.serviceable);
  const chosen = usable.find((o) => o.id === selected) ?? usable[0];
  // The customer's current drop point can no longer be used: say why.
  const blocked = items.find((o) => o.id === saved?.id && !o.serviceable);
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
      setSaveErr(e instanceof ApiError ? e.message : t('couldNotSaveDrop'));
    } finally {
      setSaving(false);
    }
  };

  const select = (id: string) => {
    setSelected(id);
    const o = items.find((x) => x.id === id);
    if (o) setFocus(o.location);
  };

  const map = () => (
    <View style={styles.map}>
      <MapPicker
        lat={CENTER.lat}
        lng={CENTER.lng}
        onCenterChange={(lat, lng) => setCenter({ lat, lng })}
        points={items.map((o) => ({ id: o.id, lat: o.location.lat, lng: o.location.lng }))}
        focus={focus}
      />
      {/* Fixed pin: the map pans underneath it. */}
      <View style={styles.pin} pointerEvents="none" accessibilityLabel={t('dragMap')}>
        <Ionicons name="location" size={44} color={theme.colors.primary} />
        <Text style={styles.you}>{t('you')}</Text>
      </View>
    </View>
  );

  if (blocked && !dismissed) {
    const restricted = blocked.unserviceable_reason === 'DROP_POINT_RESTRICTED';
    const nearest = usable.slice(0, 2);
    return (
      <Unavailable
        map={map}
        name={blocked.name}
        reason={restricted ? t('restrictedWhy') : reasonText(t, blocked.unserviceable_reason)}
        places={nearest.map((o) => toPlace(t, o))}
        selected={chosen?.id}
        onSelect={select}
        cta={{
          label: chosen ? t('useThis', { name: chosen.name }) : t('noPlaceWorks'),
          disabled: !chosen || saving,
          onPress: confirm,
        }}
        note={saveErr ?? (restricted && nearest.length === 2 ? t('bothOutside') : undefined)}
        approximate={restricted}
        onBack={() => setDismissed(true)}
      />
    );
  }

  const message = isLoading ? (
    <ActivityIndicator color={theme.colors.primary} style={styles.msg} />
  ) : outside ? (
    <Text style={styles.msg}>{t('outsideArea')}</Text>
  ) : error ? (
    <Text style={styles.msg}>{t('dropLoadError')}</Text>
  ) : items.length === 0 ? (
    <EmptyScene scene="locker" title={t('noDropPoints')} body={t('noDropPointsHint')} />
  ) : undefined;

  return (
    <DropPoints
      map={map}
      places={items.map((o) => toPlace(t, o))}
      selected={chosen?.id}
      onSelect={select}
      message={message}
      cta={{
        label: chosen ? t('collectAt', { name: chosen.name }) : t('chooseDropPoint'),
        disabled: !chosen || saving,
        onPress: confirm,
      }}
      error={saveErr}
      onBack={router.canGoBack() ? () => router.back() : undefined}
    />
  );
}

const styles = StyleSheet.create({
  map: { flex: 1 },
  pin: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  you: { fontFamily: theme.fonts.semibold, fontSize: 15, color: theme.colors.ink },
  msg: { margin: 20, color: theme.colors.muted, fontFamily: theme.fonts.regular, fontSize: 16 },
});
