import { useEffect } from 'react';
import Svg, { Path, G, Rect } from 'react-native-svg';
import { View, StyleSheet, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, H1, Body, Caption, Card, Button, ModeBadge, theme, Pop, haptics } from '@skydrop/ui-native';

// C14 Order placed.
export default function OrderPlaced() {
  const router = useRouter();
  const { height } = useWindowDimensions();
  useEffect(() => { haptics.success(); }, []); // M7
  return (
    <Screen padded={false} scroll>
      <View style={[styles.hero, {height: Math.min(300, height * 0.33)}]}>
        <Svg width="100%" height="100%" viewBox="0 0 390 300" preserveAspectRatio="none" style={StyleSheet.absoluteFill} accessible={false}>
          <Path d="M0 250H70V215H130V235H200V205H260V232H330V215H390V300H0Z" fill="#F3EFE7" />
          <Path d="M40 120C70 100 80 80 92 62" fill="none" stroke="#5B4BD6" strokeWidth={1.5} strokeDasharray="4 5" />
          <G transform="translate(98 52) rotate(45)">
            <Rect x={-14} y={-14} width={28} height={28} rx={4} fill="#FF9F1C" />
            <Rect x={-14} y={-14} width={14} height={14} rx={3} fill="#FFC53D" />
          </G>
          <G transform="translate(290 90)">
            <Rect x={-22} y={-4} width={44} height={8} rx={4} fill="#7C6CF2" />
            <Rect x={-30} y={-9} width={16} height={3} rx={1.5} fill="#5B4BD6" />
            <Rect x={14} y={-9} width={16} height={3} rx={1.5} fill="#5B4BD6" />
            <Rect x={-9} y={4} width={18} height={14} rx={3} fill="#fff" stroke="#0B7A5A" strokeWidth={1.5} />
          </G>
        </Svg>
        <Pop style={styles.checkWrap} testID="order-placed-check">
          <View style={styles.checkRing} />
          <View style={styles.check}>
            <Ionicons name="checkmark" size={38} color="#fff" />
          </View>
        </Pop>
      </View>

      <View style={styles.body}>
        <H1 style={{ fontSize: 32, textAlign: 'center' }}>Order placed</H1>
        <Body style={{ color: theme.colors.muted }}>Order #SD-2417</Body>
        <View><ModeBadge mode="drone" note="17–26 min" /></View>
        <Card style={styles.statusCard}>
          <View style={styles.statusIcon}>
            <Ionicons name="cube-outline" size={20} color="#8A5300" />
          </View>
          <View style={{ flex: 1 }}>
            <Body style={{ fontWeight: '700' }}>Packing now</Body>
            <Caption>A pharmacist is checking your prescription.</Caption>
          </View>
        </Card>
      </View>

      <View style={styles.footer}>
        <Button label="Track order" onPress={() => router.replace('/orders/sd-2417/track')} />
        <Button label="Back to home" variant="secondary" onPress={() => router.replace('/home')} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { backgroundColor: theme.colors.surfaceAlt, alignItems: 'center', justifyContent: 'center' },
  checkWrap: { width: 108, height: 108, alignItems: 'center', justifyContent: 'center' },
  checkRing: { position: 'absolute', width: 108, height: 108, borderRadius: 54, backgroundColor: '#E3F5EE' },
  check: { width: 76, height: 76, borderRadius: 38, backgroundColor: theme.colors.success, alignItems: 'center', justifyContent: 'center' },
  body: { flexGrow: 1, padding: 20, alignItems: 'center', gap: 14 },
  statusCard: { width: '100%', flexDirection: 'row', alignItems: 'center', gap: 12 },
  statusIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#FFF1D6', alignItems: 'center', justifyContent: 'center' },
  footer: { padding: 20, paddingTop: 12, gap: 10 },
});
