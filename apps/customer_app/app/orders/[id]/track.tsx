import { preview } from '../../../visual/seed';
import { useEffect, useMemo, useRef, useState } from 'react';
import Svg, { Polyline } from 'react-native-svg';
import {
  Modal,
  Pressable,
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  useWindowDimensions,
} from 'react-native';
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
import { Screen, theme, ModeBadge, RollingNumber, useMotion } from '@skydrop/ui-native';
import { Art } from '@skydrop/ui-native/src/art';
import { useT } from '../../../lib/i18n';
import { TrackView, WhySheet, trackText } from '../../../components/design/RC07';
import { getOrder } from '../../../lib/orders';
import { BatteryWaitView } from '../../../components/BatteryWaitView';
import { useOrderSocket, type OrderMsg } from '../../../lib/useOrderSocket';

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
  const t = useT();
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
        setModeChange(t('modeSwitched', { mode: q.data.mode }));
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

  const reduced = useReducedMotion();
  const { width } = useWindowDimensions();
  const mode = q.data?.mode ?? 'drone';
  const route = useMemo(
    () => (mode === 'drone' ? q.data?.flight?.route : q.data?.road_route)?.coordinates ?? [],
    [mode, q.data],
  );
  const points = useMemo(() => fit(route, width, 392), [route, width]);
  // S2-M3: the vehicle glides along the drawn route.
  const travelled = step >= 3 ? 1 : step < 2 ? 0 : Math.max(0, (progress - 0.5) / 0.45);
  const at = along(points, travelled);
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  useEffect(() => {
    if (!at) return;
    const options = { duration: reduced ? 0 : 1000, easing: Easing.linear };
    x.value = withTiming(at[0], options);
    y.value = withTiming(at[1], options);
  }, [at?.[0], at?.[1], reduced]);
  const vehicleStyle = useAnimatedStyle(() => ({ left: x.value - 24, top: y.value - 24 }));
  const back = () => router.back();

  if (q.isLoading)
    return (
      <Screen>
        <ActivityIndicator color={theme.colors.primary} />
      </Screen>
    );
  if (q.isError || !q.data)
    return (
      <Screen>
        <Text style={styles.err}>{t('loadOrderError')}</Text>
      </Screen>
    );

  if (q.data.battery_wait && ['ready', 'packing'].includes(current))
    return <BatteryWaitView id={q.data.id} wait={q.data.battery_wait} onBack={back} />;

  const vehicle = mode === 'drone' ? q.data.flight?.drone_name : q.data.rider_name;
  const range = liveRange ?? q.data.estimate?.eta_range_min;
  const etaMin = etaS != null ? Math.max(0, Math.ceil(etaS / 60)) : null;
  const low = etaMin == null ? range?.[0] : Math.max(0, etaMin - 1);
  const high = etaMin == null ? range?.[1] : etaMin + 1;
  const done = step >= 4;

  const heading = done
    ? t('trackDelivered')
    : step === 3
      ? t('trackArrived')
      : step === 2
        ? vehicle
          ? t(mode === 'drone' ? 'trackFlying' : 'trackBringing', { name: vehicle })
          : t('trackOnWay')
        : t('trackPreparing');

  const timeOf = (statuses: string[]) => {
    const event = q.data.timeline?.find((e) => statuses.includes(e.status));
    return event
      ? new Date(event.at).toLocaleTimeString('en-GB', {
          timeZone: 'Asia/Kolkata',
          hour: '2-digit',
          minute: '2-digit',
        })
      : '';
  };
  const steps = (
    [
      ['stepPlaced', ['placed', 'paid']],
      ['stepPacked', ['ready']],
      [mode === 'drone' ? 'stepInFlight' : 'stepArriving', ['in_flight']],
      ['stepArriving', ['arrived']],
      ['stepDelivered', ['delivered']],
    ] as const
  )
    .filter((_, i) => mode === 'drone' || i !== 2)
    .map(([key, statuses], i) => {
      const index = mode === 'drone' || i < 2 ? i : i + 1;
      return {
        label: t(key),
        at: timeOf([...statuses]),
        done: index < step || done,
        now: index === step && !done,
      };
    });

  const last = points[points.length - 1];
  const map = (
    <Animated.View entering={reduced ? undefined : FadeIn.duration(400)} style={styles.map}>
      {points.length > 0 && (
        <>
          <Svg width={width} height={392}>
            <Polyline
              points={points.map((p) => p.join(',')).join(' ')}
              stroke={mode === 'drone' ? theme.modes.drone : theme.modes[mode]}
              strokeWidth={5}
              strokeLinecap="round"
              fill="none"
            />
          </Svg>
          <View style={[styles.marker, { left: points[0]![0] - 32, top: points[0]![1] - 32 }]}>
            <Art name="hub-roof" width={64} />
          </View>
          <View style={[styles.marker, { left: last![0] - 24, top: last![1] - 26 }]}>
            <Art name="locker-front" width={48} />
          </View>
          <Animated.View style={[styles.marker, vehicleStyle]}>
            <Art name={mode === 'drone' ? 'drone-top' : 'bike-rider'} width={48} />
          </Animated.View>
        </>
      )}
    </Animated.View>
  );

  return (
    <>
      <TrackView
        map={map}
        onBack={back}
        time={
          done ? (
            <Animated.Text
              entering={reduced ? FadeIn : SlideInDown.duration(150)}
              style={trackText.time}
            >
              {t('trackDelivered')}
            </Animated.Text>
          ) : low != null && high != null ? (
            <RollingNumber style={trackText.time} value={t('minsRange', { low, high })} />
          ) : (
            <Text style={trackText.time}>—</Text>
          )
        }
        updated={<Updated value={etaMin ?? (range ? (range[0]! + range[1]!) / 2 : 0)} />}
        onWhy={step < 3 ? () => setWhy(true) : undefined}
        vehicleArt={
          mode === 'bike' && vehicle && step === 2 ? (
            <Art name="rider-portrait" width={72} />
          ) : undefined
        }
        heading={heading}
        mode={
          <View style={styles.modeRow}>
            <ModeBadge
              mode={mode}
              note={q.data.mode_reason ?? (mode === 'drone' ? t('autonomous') : undefined)}
            />
          </View>
        }
        sub={[
          modeChange,
          etaMin != null && !done ? t('minsLeft', { n: etaMin }) : '',
          phase?.replace(/_/g, ' ') ?? '',
          t(connected ? 'trackLive' : 'trackReconnecting'),
        ]
          .filter(Boolean)
          .join(' · ')}
        muted
        steps={steps}
        place={{
          art: <Art name="locker-front" width={50} />,
          name: q.data.drop_point.name,
        }}
        primary={
          current === 'arrived' || current === 'delivered'
            ? {
                label: t(current === 'arrived' ? 'seeCode' : 'rateDelivery'),
                onPress: () => router.push(`/orders/${id}/collect`),
              }
            : undefined
        }
        footnote={t('simulated')}
      />
      <Modal
        transparent
        visible={why}
        animationType={reduced ? 'fade' : 'slide'}
        onRequestClose={() => setWhy(false)}
      >
        <View style={styles.scrim}>
          <Pressable
            accessibilityLabel={t('close')}
            style={styles.fill}
            onPress={() => setWhy(false)}
          />
          <WhySheet
            title={t('aboutEstimate')}
            body={q.data.mode_reason || t(etaMin != null ? 'estimateLive' : 'estimatePlan')}
            primary={{ label: t('gotIt'), onPress: () => setWhy(false) }}
          />
        </View>
      </Modal>
    </>
  );
}

// "Updated" shows for 4 s when the estimate moves by 2 minutes or more.
function Updated({ value }: { value: number }) {
  const t = useT();
  const { reduced } = useMotion();
  const previous = useRef(value);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    if (previous.current && Math.abs(previous.current - value) >= 2) setShown(true);
    previous.current = value;
  }, [value]);
  useEffect(() => {
    if (!shown) return;
    const timer = setTimeout(() => setShown(false), 4000);
    return () => clearTimeout(timer);
  }, [shown]);
  return shown ? (
    <Animated.Text entering={reduced ? undefined : FadeIn.duration(250)} style={styles.updated}>
      {t('trackUpdated')}
    </Animated.Text>
  ) : null;
}

// Route coordinates to screen points, keeping the shape, with room for the markers.
function fit(route: number[][], width: number, height: number): [number, number][] {
  if (!route.length) return [];
  const xs = route.map((p) => p[0]!);
  const ys = route.map((p) => p[1]!);
  const midX = (Math.min(...xs) + Math.max(...xs)) / 2;
  const midY = (Math.min(...ys) + Math.max(...ys)) / 2;
  const scale = Math.min(
    (width - 100) / Math.max(0.00001, Math.max(...xs) - Math.min(...xs)),
    (height - 160) / Math.max(0.00001, Math.max(...ys) - Math.min(...ys)),
  );
  return route.map(([lon, lat]) => [
    width / 2 + (lon! - midX) * scale,
    height / 2 - (lat! - midY) * scale,
  ]);
}

/** The point a fraction of the way along the drawn line. */
function along(points: [number, number][], fraction: number): [number, number] | undefined {
  const lengths = points
    .slice(1)
    .map((p, i) => Math.hypot(p[0] - points[i]![0], p[1] - points[i]![1]));
  let left = lengths.reduce((a, b) => a + b, 0) * Math.min(1, fraction);
  for (let i = 0; i < lengths.length; i++) {
    const length = lengths[i]!;
    if (left <= length && length > 0) {
      const [a, b] = [points[i]!, points[i + 1]!];
      return [a[0] + ((b[0] - a[0]) * left) / length, a[1] + ((b[1] - a[1]) * left) / length];
    }
    left -= length;
  }
  return points[points.length - 1];
}

const styles = StyleSheet.create({
  map: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  marker: { position: 'absolute' },
  modeRow: { alignSelf: 'flex-start', marginTop: 4 },
  updated: {
    color: theme.colors.success,
    backgroundColor: theme.hub.leafTint,
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
    overflow: 'hidden',
  },
  scrim: { flex: 1, backgroundColor: 'rgba(14,27,44,0.42)', justifyContent: 'flex-end' },
  fill: { flex: 1 },
  err: { color: theme.colors.error },
});
