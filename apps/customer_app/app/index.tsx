import { preview } from '../visual/seed';
import { useEffect } from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { useRouter } from 'expo-router';
import Svg, { Path, Circle, G, Rect } from 'react-native-svg';
import { Screen, Body, Caption, theme } from '@skydrop/ui-native';
import { bootstrap } from '../lib/auth';

// Patang kite-diamond mark with a dashed string tail (C01 design).
function KiteMark() {
  return (
    <Svg width={150} height={170} viewBox="0 0 150 170">
      <Path d="M18 160 C40 130,70 128,80 98" fill="none" stroke="#7C6CF2" strokeWidth={2} strokeDasharray="5 6" strokeLinecap="round" />
      <G transform="translate(92 52) rotate(45)">
        <Rect x={-34} y={-34} width={68} height={68} rx={10} fill="#7C6CF2" />
        <Rect x={-34} y={-34} width={34} height={34} rx={8} fill="#1E6BF0" />
        <Path d="M-34 -34L34 34" stroke="#FAF8F4" strokeWidth={3} />
      </G>
      <Circle cx={92} cy={52} r={9} fill="#FAF8F4" />
      <Path d="M88 52h8 M92 48v8" stroke="#0B7A5A" strokeWidth={2.4} strokeLinecap="round" />
    </Svg>
  );
}

// C01 Splash. Restore any session, then route to home or the login flow.
export default function Splash() {
  const router = useRouter();
  useEffect(() => {
    if (preview()) return;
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
  bg: { backgroundColor: '#FAF8F4' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10 },
  wordmark: { fontFamily: theme.fonts.headingX, fontSize: 40, letterSpacing:-0.5, lineHeight:50, color: theme.colors.ink, marginTop: 14 },
  tagline: { color: theme.colors.muted, textAlign: 'center', maxWidth: 260, fontSize:17,lineHeight:26 },
  track: {
    width: 120,
    height: 4,
    borderRadius: 4,
    backgroundColor: '#EFEAE1',
    alignSelf: 'center',
    position:'absolute', bottom:88,
    overflow: 'hidden',
  },
  fill: { width: '48%', height: 4, borderRadius: 4, backgroundColor: theme.colors.primary },
  footer: { position:'absolute',bottom:40,width:'100%',textAlign: 'center',fontSize:13,lineHeight:18, color: theme.colors.muted },
});
