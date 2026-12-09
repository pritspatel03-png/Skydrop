import { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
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

  if (q.isLoading) return <Screen><ActivityIndicator /></Screen>;
  if (q.isError || !q.data) return <Screen><Text style={styles.err}>Could not load this order.</Text></Screen>;

  const etaMin = etaS != null ? Math.max(0, Math.ceil(etaS / 60)) : null;

  return (
    <Screen>
      <Text style={styles.title}>Your delivery</Text>
      <Text style={styles.sub}>
        {connected ? 'Live' : 'Reconnecting…'} · {q.data.drop_point.name}
      </Text>

      {/* shortcut: full MapLibre route view needs @maplibre/maplibre-react-native in a dev build;
          this progress track is the Expo-Go-safe stand-in. */}
      <View style={styles.trackLine}>
        <View style={[styles.trackFill, { width: `${progress * 100}%` }]} />
        <Text style={[styles.drone, { left: `${progress * 100}%` }]}>🚁</Text>
      </View>

      <View style={styles.etaBox}>
        {step >= 4 ? (
          <Text style={styles.etaBig}>Delivered 🎉</Text>
        ) : etaMin != null ? (
          <>
            <Text style={styles.etaBig}>{etaMin} min</Text>
            <Text style={styles.sub}>estimated arrival{phase ? ` · ${phase.replace(/_/g, ' ')}` : ''}</Text>
          </>
        ) : (
          <Text style={styles.sub}>Preparing your order…</Text>
        )}
      </View>

      <View style={styles.stepper}>
        {STEPS.map((label, i) => (
          <View key={label} style={styles.stepRow}>
            <View style={[styles.dot, i <= step && styles.dotOn]} />
            <Text style={[styles.stepText, i <= step && styles.stepOn]}>{label}</Text>
          </View>
        ))}
      </View>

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
  title: { fontSize: 24, fontWeight: '700', color: theme.colors.text },
  sub: { color: theme.colors.text, opacity: 0.6, marginTop: 2 },
  err: { color: theme.colors.error },
  trackLine: { height: 6, backgroundColor: '#e3e8ef', borderRadius: 999, marginTop: 28, marginBottom: 28 },
  trackFill: { height: 6, backgroundColor: theme.colors.primary, borderRadius: 999 },
  drone: { position: 'absolute', top: -18, marginLeft: -12, fontSize: 22 },
  etaBox: { alignItems: 'center', marginBottom: 24 },
  etaBig: { fontSize: 40, fontWeight: '800', color: theme.colors.primary },
  stepper: { gap: 14, marginBottom: 24 },
  stepRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  dot: { width: 14, height: 14, borderRadius: 999, backgroundColor: '#cbd5e1' },
  dotOn: { backgroundColor: theme.colors.success },
  stepText: { color: theme.colors.text, opacity: 0.5 },
  stepOn: { opacity: 1, fontWeight: '600' },
  simNote: { textAlign: 'center', color: theme.colors.text, opacity: 0.4, marginTop: 'auto', fontSize: 12 },
});
