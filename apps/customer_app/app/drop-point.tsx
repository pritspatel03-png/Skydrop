import { useState } from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, H2, Body, Caption, Button, Card, Sheet, ModeBadge, theme } from '@skydrop/ui-native';
import { useAppStore } from '../lib/store';

// C05 Choose drop point. Map is a styled placeholder until MapLibre is added
// (needs a dev build) in Sprint 1 (S1-FE-02).
const OPTIONS = [
  { id: 'dp_swastik', name: 'Near Swastik Cross Roads, Navrangpura', drone: true },
  { id: 'dp_locker_cg', name: 'Locker – CG Road', sub: '400 m walk · 4 boxes free', drone: false },
];

export default function DropPoint() {
  const router = useRouter();
  const setDropPoint = useAppStore((s) => s.setDropPoint);
  const [selected, setSelected] = useState(OPTIONS[0].id);

  const confirm = () => {
    setDropPoint(OPTIONS.find((o) => o.id === selected)?.name ?? '');
    router.replace('/home');
  };

  return (
    <Screen padded={false}>
      <View style={styles.map}>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={20} color={theme.colors.muted} />
          <Caption style={{ fontSize: 16, color: theme.colors.ink }}>Search area or landmark</Caption>
        </View>
        <View style={styles.pin}>
          <Ionicons name="location" size={40} color={theme.colors.primary} />
        </View>
      </View>

      <Sheet style={styles.sheet}>
        <H2>Drop point</H2>
        {OPTIONS.map((o) => {
          const on = selected === o.id;
          return (
            <Pressable key={o.id} onPress={() => setSelected(o.id)}>
              <Card tint={on ? theme.colors.surfaceAlt : undefined} style={on ? styles.cardOn : undefined}>
                <Body style={{ fontWeight: '600' }}>{o.name}</Body>
                {o.sub ? <Caption style={{ marginTop: 4 }}>{o.sub}</Caption> : null}
                {o.drone ? (
                  <View style={{ marginTop: 8 }}>
                    <ModeBadge mode="drone" note="can land here" />
                  </View>
                ) : null}
              </Card>
            </Pressable>
          );
        })}
        <View style={{ flex: 1 }} />
        <Button label="Confirm drop point" onPress={confirm} />
      </Sheet>
    </Screen>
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
  sheet: { height: 360 },
  cardOn: { borderWidth: 2, borderColor: theme.colors.primary },
});
