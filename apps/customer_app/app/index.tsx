import { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen, H1, Body, Caption, theme } from '@skydrop/ui-native';
import { bootstrap } from '../lib/auth';

// C01 Splash. Patang kite-diamond mark, then restore any session and route.
export default function Splash() {
  const router = useRouter();
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const user = await bootstrap().catch(() => null);
      if (cancelled) return;
      if (user) router.replace(user.default_drop_point_id ? '/home' : '/drop-point');
      else router.replace('/welcome');
    })();
    return () => {
      cancelled = true;
    };
  }, [router]);

  return (
    <Screen padded={false}>
      <View style={styles.center}>
        <View style={styles.mark}>
          <View style={styles.diamondOuter} />
          <View style={styles.diamondInner} />
        </View>
        <H1 style={styles.wordmark}>SkyDrop</H1>
        <Body style={styles.tagline}>Medicines and daily needs, delivered with care</Body>
      </View>
      <View style={styles.track}>
        <View style={styles.fill} />
      </View>
      <Caption style={styles.footer}>Ahmedabad · By bike today, by drone where allowed</Caption>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 18 },
  mark: { width: 96, height: 96, alignItems: 'center', justifyContent: 'center' },
  diamondOuter: {
    position: 'absolute',
    width: 68,
    height: 68,
    borderRadius: 12,
    backgroundColor: '#7C6CF2',
    transform: [{ rotate: '45deg' }],
  },
  diamondInner: {
    position: 'absolute',
    width: 34,
    height: 34,
    borderRadius: 8,
    backgroundColor: theme.colors.primary,
    transform: [{ rotate: '45deg' }, { translateX: -8 }, { translateY: -8 }],
  },
  wordmark: { fontSize: 40, fontWeight: '800' },
  tagline: { color: theme.colors.muted, textAlign: 'center', maxWidth: 260 },
  track: {
    width: 120,
    height: 4,
    borderRadius: 4,
    backgroundColor: '#EFEAE1',
    alignSelf: 'center',
    marginBottom: 24,
    overflow: 'hidden',
  },
  fill: { width: '48%', height: 4, borderRadius: 4, backgroundColor: theme.colors.primary },
  footer: { textAlign: 'center', marginBottom: 40 },
});
