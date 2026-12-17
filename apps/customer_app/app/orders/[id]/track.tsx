import { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import Animated, {
  useSharedValue, useAnimatedStyle, withTiming, Easing, SlideInDown, FadeIn, useReducedMotion,
} from 'react-native-reanimated';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Screen, Button, theme } from '@skydrop/ui-native';
import { getOrder } from '../../../lib/orders';
import { useOrderSocket, type OrderMsg } from '../../../lib/useOrderSocket';

const STEPS = ['Placed', 'Packed', 'In flight', 'Arriving', 'Delivered'] as const;
function stepFor(status: string): number {
  if (['placed', 'paid'].includes(status)) return 0;
  if (['accepted', 'packing', 'ready'].includes(status)) return 1;
  if (status === 'in_flight') return 2;
  if (status === 'arrived') return 3;
  if (status === 'delivered') return 4;
  return 0;
}

export default function Track() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const q = useQuery({ queryKey: ['order', id], queryFn: () => getOrder(id!), enabled: !!id });

  const [status, setStatus] = useState<string | null>(null);
  const [etaS, setEtaS] = useState<number | null>(null);
  const [phase, setPhase] = useState<string | null>(null);
  const initialEta = useRef<number | null>(null);

  // Seed from the fetched order.
  useEffect(() => {
    if (q.data) {
      setStatus((s) => s ?? q.data.status);
      setPhase((p) => p ?? q.data.flight?.phase ?? null);
    }
  }, [q.data]);

  const onMessage = (m: OrderMsg) => {
    if (m.type === 'order_status' && m.status) setStatus(m.status);
    if (m.type === 'telemetry') {
      if (typeof m.eta_s === 'number') {
        setEtaS(m.eta_s);
        if (initialEta.current == null || m.eta_s > initialEta.current) initialEta.current = m.eta_s;
      }
      if (m.phase) setPhase(m.phase);
    }
  };
  const { connected } = useOrderSocket(id!, onMessage, () => q.refetch());

  // Local ETA countdown between telemetry frames.
  useEffect(() => {
    if (etaS == null) return;
    const t = setInterval(() => setEtaS((e) => (e != null && e > 0 ? e - 1 : e)), 1000);
    return () => clearInterval(t);
  }, [etaS != null]);

  const current = status ?? q.data?.status ?? 'placed';
  const step = stepFor(current);
  const progress = useMemo(() => {
    if (step >= 3) return 1;
    if (step < 2 || etaS == null || !initialEta.current) return step / 4;
    return Math.min(0.95, 0.5 + 0.45 * (1 - etaS / initialEta.current));
  }, [step, etaS]);

  // Motion: drone puck glides to its position (S2-M3), step bar fills on advance (S2-M2).
  const reduced = useReducedMotion();
  const x = useSharedValue(0);
  const fill = useSharedValue(0);
  useEffect(() => {
    x.value = withTiming(progress, { duration: reduced ? 0 : 1000, easing: Easing.linear });
  }, [progress, reduced]);
  useEffect(() => {
    fill.value = 0;
    fill.value = withTiming(1, { duration: reduced ? 0 : 250 });
  }, [step, reduced]);
  const puckStyle = useAnimatedStyle(() => ({ left: `${8 + x.value * 84}%` }));
  const fillStyle = useAnimatedStyle(() => ({ width: `${fill.value * 100}%` }));

  if (q.isLoading) return <Screen><ActivityIndicator color={theme.colors.primary} /></Screen>;
  if (q.isError || !q.data) return <Screen><Text style={styles.err}>Could not load this order.</Text></Screen>;

  const etaMin = etaS != null ? Math.max(0, Math.ceil(etaS / 60)) : null;

  return (
    <Screen>
      {/* map stand-in (full MapLibre route needs a dev build) */}
      <View style={styles.map}>
        <Animated.View style={[styles.dronePuck, puckStyle]}>
          <View style={styles.diamond} />
        </Animated.View>
      </View>

      <View style={styles.modeRow}>
        <View style={styles.diamondSm} />
        <Text style={styles.modeText}>Drone</Text>
        <Text style={styles.autonomous}> · autonomous</Text>
        <Text style={styles.live}>{connected ? ' · Live' : ' · Reconnecting…'}</Text>
      </View>

      {step >= 4 ? (
        <Animated.Text key="done" entering={reduced ? FadeIn : SlideInDown.duration(150)} style={styles.etaBig}>Delivered</Animated.Text>
      ) : etaMin != null ? (
        <Animated.Text key={etaMin} entering={reduced ? FadeIn : SlideInDown.duration(150)} style={styles.etaBig}>~{etaMin} min</Animated.Text>
      ) : (
        <Text style={styles.sub}>Preparing your order…</Text>
      )}
      <Text style={styles.sub}>to {q.data.drop_point.name}{phase ? ` · ${phase.replace(/_/g, ' ')}` : ''}</Text>

      {/* 5-step status stepper */}
      <View style={styles.stepper}>
        {STEPS.map((label, i) => (
          <View key={label} style={{ flex: 1, gap: 6 }}>
            <View style={styles.barTrack}>
              {i < step ? (
                <View style={[styles.barFill, styles.barDone, { width: '100%' }]} />
              ) : i === step ? (
                <Animated.View style={[styles.barFill, styles.barNow, fillStyle]} />
              ) : null}
            </View>
            <Text style={[styles.stepText, i <= step && styles.stepOn]} numberOfLines={1}>{i < step ? '✓ ' : ''}{label}</Text>
          </View>
        ))}
      </View>

      <View style={{ flex: 1 }} />
      {current === 'arrived' && (
        <Button label="Show collection code" onPress={() => router.push(`/orders/${id}/collect`)} />
      )}
      {current === 'delivered' && (
        <Button label="Rate this delivery" onPress={() => router.push(`/orders/${id}/collect`)} />
      )}
      <Text style={styles.simNote}>Simulated data</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  map: { height: 260, borderRadius: 20, backgroundColor: theme.colors.surfaceAlt, marginBottom: 18, justifyContent: 'center' },
  dronePuck: { position: 'absolute', top: '45%' },
  diamond: { width: 22, height: 22, borderRadius: 6, backgroundColor: theme.modes.drone, transform: [{ rotate: '45deg' }] },
  diamondSm: { width: 14, height: 14, borderRadius: 4, backgroundColor: theme.modes.drone, transform: [{ rotate: '45deg' }] },
  modeRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  modeText: { fontFamily: theme.fonts.bold, fontSize: 15, color: theme.modes.drone },
  autonomous: { fontFamily: theme.fonts.regular, fontSize: 14, color: theme.modes.drone },
  live: { fontFamily: theme.fonts.regular, fontSize: 14, color: theme.colors.muted },
  sub: { fontFamily: theme.fonts.regular, color: theme.colors.muted, marginTop: 2 },
  err: { color: theme.colors.error },
  etaBig: { fontFamily: theme.fonts.headingX, fontSize: 34, color: theme.colors.ink, marginTop: 10 },
  stepper: { flexDirection: 'row', gap: 5, marginTop: 24 },
  barTrack: { height: 6, borderRadius: 3, backgroundColor: '#EFEAE1', overflow: 'hidden' },
  barFill: { height: 6, borderRadius: 3 },
  barDone: { backgroundColor: theme.colors.success },
  barNow: { backgroundColor: theme.modes.drone },
  stepText: { fontFamily: theme.fonts.semibold, fontSize: 11, color: theme.colors.muted },
  stepOn: { color: theme.colors.ink },
  simNote: { textAlign: 'center', color: theme.colors.muted, marginTop: 16, fontSize: 12 },
});
