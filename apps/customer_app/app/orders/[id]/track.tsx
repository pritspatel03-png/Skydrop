import { preview } from '../../../visual/seed';
import { useEffect, useMemo, useRef, useState } from 'react';
import Svg, { Polyline } from 'react-native-svg';
import { Modal, Pressable, View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
  SlideInDown,
  FadeIn,
  useReducedMotion,
} from 'react-native-reanimated';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Screen, Button, theme, RollingNumber, useMotion } from '@skydrop/ui-native';
import { getOrder } from '../../../lib/orders';
import { BatteryWaitView } from '../../../components/BatteryWaitView';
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
  const { id: routeId } = useLocalSearchParams<{ id: string }>();
  const id = preview() ? 'ord_2417' : routeId;
  const router = useRouter();
  const q = useQuery({
    queryKey: ['order', id],
    queryFn: () => getOrder(id!),
    enabled: !!id,
    // Poll faster while the drone charges, so take-off shows up quickly.
    refetchInterval: (query) => (query.state.data?.battery_wait ? 5000 : 30000),
  });

  const [status, setStatus] = useState<string | null>(null);
  const lastMode = useRef<string | undefined>(undefined);
  const [modeChange, setModeChange] = useState('');
  const [liveRange, setLiveRange] = useState<number[] | null>(null);
  const [why, setWhy] = useState(preview('S5x-05--why'));
  const [etaS, setEtaS] = useState<number | null>(null);
  const [phase, setPhase] = useState<string | null>(null);
  const initialEta = useRef<number | null>(null);

  // Seed from the fetched order.
  useEffect(() => {
    if (q.data) {
      if (lastMode.current && q.data.mode && lastMode.current !== q.data.mode) {
        setModeChange('Delivery switched to ' + q.data.mode + '. Your estimate has been updated.');
        setEtaS(null);
        setLiveRange(null);
      }
      lastMode.current = q.data.mode;
      setStatus(q.data.status);
      setPhase((p) => p ?? q.data.flight?.phase ?? null);
    }
  }, [q.data]);

  const onMessage = (m: OrderMsg) => {
    if (m.type === 'order_status' && m.status) setStatus(m.status);
    if (m.type === 'eta_update' && Array.isArray(m.eta_range_min)) setLiveRange(m.eta_range_min);
    if (m.type === 'mode_changed') {
      setEtaS(null);
      setLiveRange(null);
      void q.refetch();
    }
    if (m.type === 'telemetry') {
      if (typeof m.eta_s === 'number') {
        setEtaS(m.eta_s);
        if (initialEta.current == null || m.eta_s > initialEta.current)
          initialEta.current = m.eta_s;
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

  if (q.isLoading)
    return (
      <Screen>
        <ActivityIndicator color={theme.colors.primary} />
      </Screen>
    );
  if (q.isError || !q.data)
    return (
      <Screen>
        <Text style={styles.err}>Could not load this order.</Text>
      </Screen>
    );

  if (q.data.battery_wait && ['ready', 'packing'].includes(current))
    return <BatteryWaitView id={q.data.id} wait={q.data.battery_wait} onBack={() => router.back()} />;

  const mode = q.data?.mode ?? 'drone';
  const route = (mode === 'drone' ? q.data.flight?.route : q.data.road_route)?.coordinates ?? [];
  const xs = route.map((p) => p[0]);
  const ys = route.map((p) => p[1]);
  const scale = Math.max(
    0.00001,
    Math.max(...xs) - Math.min(...xs),
    Math.max(...ys) - Math.min(...ys),
  );
  const points = route.map(([lon, lat]) => [
    150 + ((lon - (Math.min(...xs) + Math.max(...xs)) / 2) * 180) / scale,
    110 - ((lat - (Math.min(...ys) + Math.max(...ys)) / 2) * 180) / scale,
  ]);
  const vehicle = mode === 'drone' ? q.data.flight?.drone_name : q.data.rider_name;
  const range = liveRange ?? q.data?.estimate?.eta_range_min;
  const etaMin = etaS != null ? Math.max(0, Math.ceil(etaS / 60)) : null;

  return (
    <Screen>
      {!!modeChange && <Text style={styles.sub}>{modeChange}</Text>}
      <Animated.View entering={reduced ? undefined : FadeIn.duration(400)} style={styles.map}>
        {!!points.length && (
          <Svg width="100%" height="100%" viewBox="0 0 300 220">
            <Polyline
              points={points.map((p) => p.join(',')).join(' ')}
              stroke={theme.colors.primary}
              strokeWidth={4}
              fill="none"
            />
          </Svg>
        )}
        <Animated.View style={[styles.dronePuck, puckStyle]}>
          {mode === 'drone' ? (
            <View style={styles.diamond} />
          ) : (
            <Text style={{ fontSize: 25 }}>{mode === 'bike' ? '🚲' : '🚶'}</Text>
          )}
        </Animated.View>
      </Animated.View>

      <View style={styles.modeRow}>
        {mode === 'drone' && <View style={styles.diamondSm} />}
        <Text style={styles.modeText}>
          {mode === 'bike' ? '🚲 Bike' : mode === 'walk' ? '🚶 Walk' : 'Drone'}
        </Text>
        <Text style={styles.autonomous}>
          {q.data.mode_reason ?? (mode === 'drone' ? ' · autonomous' : '')}
        </Text>
        <Text style={styles.live}>{connected ? ' · Live' : ' · Reconnecting…'}</Text>
      </View>

      {step >= 4 ? (
        <Animated.Text
          key="done"
          entering={reduced ? FadeIn : SlideInDown.duration(150)}
          style={styles.etaBig}
        >
          Delivered
        </Animated.Text>
      ) : etaMin != null || range ? (
        <TimeBand
          low={etaMin == null ? range![0] : Math.max(0, etaMin - 1)}
          high={etaMin == null ? range![1] : etaMin + 1}
          likely={etaMin}
        />
      ) : (
        <Text style={styles.sub}>Preparing your order…</Text>
      )}
      {step < 3 && (
        <Pressable
          accessibilityRole="button"
          onPress={() => setWhy(true)}
          style={{ minHeight: 44, justifyContent: 'center' }}
        >
          <Text style={styles.sub}>{etaMin != null ? etaMin + ' min remaining · ' : ''}Why?</Text>
        </Pressable>
      )}
      <Modal
        transparent
        visible={why}
        animationType={reduced ? 'fade' : 'slide'}
        onRequestClose={() => setWhy(false)}
      >
        <View style={{ flex: 1, backgroundColor: '#071D394D', justifyContent: 'flex-end' }}>
          <Pressable accessibilityLabel="Close" style={{ flex: 1 }} onPress={() => setWhy(false)} />
          <View
            style={{
              backgroundColor: theme.colors.surface,
              padding: 24,
              paddingBottom: 40,
              borderTopLeftRadius: 28,
              borderTopRightRadius: 28,
              gap: 16,
            }}
          >
            <Text style={styles.modeText}>About this estimate</Text>
            <Text style={styles.sub}>
              {q.data.mode_reason ||
                (etaMin != null
                  ? 'Updated from the latest position and speed.'
                  : 'Includes preparation and travel from your hub to the drop point.')}
            </Text>
            <Button label="Got it" onPress={() => setWhy(false)} />
          </View>
        </View>
      </Modal>
      {!!vehicle && step === 2 && <Text style={styles.sub}>{vehicle} is on the way</Text>}
      <Text style={styles.sub}>
        to {q.data.drop_point.name}
        {phase ? ` · ${phase.replace(/_/g, ' ')}` : ''}
      </Text>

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
            <Text style={[styles.stepText, i <= step && styles.stepOn]} numberOfLines={1}>
              {i < step ? '✓ ' : ''}
              {label}
            </Text>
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
  map: {
    height: 260,
    borderRadius: 20,
    backgroundColor: theme.colors.surfaceAlt,
    marginBottom: 18,
    justifyContent: 'center',
  },
  dronePuck: { position: 'absolute', top: '45%' },
  diamond: {
    width: 22,
    height: 22,
    borderRadius: 6,
    backgroundColor: theme.modes.drone,
    transform: [{ rotate: '45deg' }],
  },
  diamondSm: {
    width: 14,
    height: 14,
    borderRadius: 4,
    backgroundColor: theme.modes.drone,
    transform: [{ rotate: '45deg' }],
  },
  modeRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  modeText: { fontFamily: theme.fonts.bold, fontSize: 15, color: theme.modes.drone },
  autonomous: { fontFamily: theme.fonts.regular, fontSize: 14, color: theme.modes.drone },
  live: { fontFamily: theme.fonts.regular, fontSize: 14, color: theme.colors.muted },
  sub: { fontFamily: theme.fonts.regular, color: theme.colors.muted, marginTop: 2 },
  err: { color: theme.colors.error },
  etaBig: {
    fontFamily: theme.fonts.headingX,
    fontSize: 34,
    color: theme.colors.ink,
    marginTop: 10,
  },
  stepper: { flexDirection: 'row', gap: 5, marginTop: 24 },
  barTrack: { height: 6, borderRadius: 3, backgroundColor: '#EFEAE1', overflow: 'hidden' },
  barFill: { height: 6, borderRadius: 3 },
  barDone: { backgroundColor: theme.colors.success },
  barNow: { backgroundColor: theme.modes.drone },
  stepText: { fontFamily: theme.fonts.semibold, fontSize: 11, color: theme.colors.muted },
  stepOn: { color: theme.colors.ink },
  simNote: { textAlign: 'center', color: theme.colors.muted, marginTop: 16, fontSize: 12 },
});

function TimeBand({ low, high, likely }: { low: number; high: number; likely: number | null }) {
  const { reduced, easing } = useMotion();
  const mid = likely ?? (low + high) / 2;
  const previous = useRef(mid);
  const [updated, setUpdated] = useState(false);
  const [revision, setRevision] = useState(0);
  const [width, setWidth] = useState(0);
  const scale = width / Math.max(30, Math.ceil(high / 10) * 10);
  const start = useSharedValue(0),
    end = useSharedValue(0),
    marker = useSharedValue(0);
  const curve = easing();
  useEffect(() => {
    const options = { duration: reduced ? 0 : 400, easing: curve };
    start.value = withTiming(low * scale, options);
    end.value = withTiming(high * scale, options);
    marker.value = withTiming(mid * scale, options);
    if (Math.abs(previous.current - mid) >= 2) {
      setUpdated(true);
      setRevision((n) => n + 1);
    }
    previous.current = mid;
  }, [start, end, marker, curve, reduced, low, high, mid, scale]);
  useEffect(() => {
    if (!revision) return;
    const timer = setTimeout(() => setUpdated(false), 4000);
    return () => clearTimeout(timer);
  }, [revision]);
  const band = useAnimatedStyle(() => ({
    left: start.value,
    width: Math.max(2, end.value - start.value),
  }));
  const dot = useAnimatedStyle(() => ({ transform: [{ translateX: marker.value }] }));
  return (
    <View style={{ alignSelf: 'stretch', gap: 10 }}>
      <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
        <RollingNumber style={styles.etaBig} value={low + '–' + high + ' min'} />
        {updated && (
          <Animated.Text
            key={revision}
            entering={reduced ? undefined : FadeIn.duration(250)}
            style={{
              color: theme.colors.success,
              backgroundColor: theme.hub.leafTint,
              borderRadius: 12,
              padding: 6,
              overflow: 'hidden',
            }}
          >
            Updated
          </Animated.Text>
        )}
      </View>
      <View
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
        style={{ height: 8, borderRadius: 4, backgroundColor: theme.colors.sand }}
      >
        <Animated.View style={[{ height: 8, borderRadius: 4, backgroundColor: '#91BEFF' }, band]} />
        <Animated.View
          style={[
            {
              position: 'absolute',
              top: -4,
              left: -8,
              width: 16,
              height: 16,
              borderRadius: 8,
              borderWidth: 2,
              borderColor: 'white',
              backgroundColor: theme.colors.primary,
            },
            dot,
          ]}
        />
      </View>
    </View>
  );
}
