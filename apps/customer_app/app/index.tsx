import { useEffect } from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { useRouter } from 'expo-router';
import Svg, { Path, Circle, Line } from 'react-native-svg';
import { Screen, Body, Caption, theme } from '@skydrop/ui-native';
import { bootstrap } from '../lib/auth';

// Patang kite-diamond mark with a dashed string tail (C01 design).
function KiteMark() {
  return (
    <Svg width={150} height={190} viewBox="0 0 200 240">
      {/* four panels of the diamond */}
      <Path d="M100 38 L100 90 L48 90 Z" fill="#8E7DF2" />
      <Path d="M100 38 L152 90 L100 90 Z" fill="#4C6EF5" />
      <Path d="M100 90 L152 90 L100 142 Z" fill="#3B55D9" />
      <Path d="M48 90 L100 90 L100 142 Z" fill="#6F5EE8" />
      {/* dashed string tail */}
      <Path d="M100 142 Q 92 184 56 208" stroke="#6C5CE7" strokeWidth={3} strokeDasharray="3 7" strokeLinecap="round" fill="none" />
      {/* centre hub with a plus */}
      <Circle cx={100} cy={90} r={12} fill="#FFFFFF" />
      <Line x1={100} y1={84} x2={100} y2={96} stroke="#4C6EF5" strokeWidth={2.5} strokeLinecap="round" />
      <Line x1={94} y1={90} x2={106} y2={90} stroke="#4C6EF5" strokeWidth={2.5} strokeLinecap="round" />
    </Svg>
  );
}

// C01 Splash. Restore any session, then route to home or the login flow.
export default function Splash() {
  const router = useRouter();
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const user = await bootstrap().catch(() => null);
      if (cancelled) return;
      if (user) router.replace(user.default_drop_point_id ? '/home' : '/drop-point');
      else router.replace('/login');
    })();
    return () => {
      cancelled = true;
    };
  }, [router]);

  return (
    <Screen padded={false} style={styles.bg}>
      <View style={styles.center}>
        <KiteMark />
        <Text style={styles.wordmark}>SkyDrop</Text>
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
  bg: { backgroundColor: '#F6F3EE' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10 },
  wordmark: { fontFamily: theme.fonts.headingX, fontSize: 42, color: theme.colors.ink, marginTop: 8 },
  tagline: { color: theme.colors.muted, textAlign: 'center', maxWidth: 260 },
  track: {
    width: 120,
    height: 4,
    borderRadius: 4,
    backgroundColor: '#E6E0D6',
    alignSelf: 'center',
    marginBottom: 24,
    overflow: 'hidden',
  },
  fill: { width: '45%', height: 4, borderRadius: 4, backgroundColor: theme.colors.primary },
  footer: { textAlign: 'center', marginBottom: 40, color: theme.colors.muted },
});
