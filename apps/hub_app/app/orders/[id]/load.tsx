import { useState } from 'react';
import { ScrollView, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { theme, haptics, sound, DroneLoader } from '@skydrop/ui-native';
import { ApiError } from '@skydrop/shared';
import {
  HubHeader, HubButton, HubAlert, DroneCard, CameraScanner, StepList, ResultPanel,
} from '../../../components/hub';
import { listHubOrders, loadHubDrone, type LoadResult } from '../../../lib/hubOrders';

const h = theme.hub;

const STEPS = ['Confirm drone', 'Scan box QR', 'Launch'];

function etaMinutes(iso: string | null): number | null {
  if (!iso) return null;
  const min = Math.round((new Date(iso).getTime() - Date.now()) / 60000);
  return min > 0 ? min : 1;
}

// S3-FE-03: confirm the assigned drone, scan (or type) the box QR, launch.
export default function Load() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const orderId = id ?? '';
  const router = useRouter();
  const qc = useQueryClient();
  const { width } = useWindowDimensions();
  const twoCols = width >= 820;

  // The assigned drone comes from the live board (assigned at accept, S3-BE-02).
  const ready = useQuery({ queryKey: ['hub-orders', 'ready'], queryFn: () => listHubOrders('ready'), enabled: !!orderId });
  const order = ready.data?.items.find((o) => o.id === orderId) ?? null;
  const drone = order?.assigned_drone ?? null;

  const [manual, setManual] = useState(false);
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<LoadResult | null>(null);

  const bay = drone ? `Bay ${(drone.id.match(/\d+/)?.[0] ?? '1').replace(/^0+/, '') || '1'}` : 'Bay —';

  const load = useMutation({
    mutationFn: (boxQr: string) => loadHubDrone(orderId, drone!.id, boxQr),
    onSuccess: async (r) => {
      sound.play('newOrder');
      haptics.success();
      setError(null);
      setResult(r);
      await qc.invalidateQueries({ queryKey: ['hub-orders'] });
    },
    onError: (e) => {
      if (!(e instanceof ApiError)) return setError('Could not launch — try again.');
      const map: Record<string, string> = {
        BOX_QR_MISMATCH: 'Wrong box — this QR does not match this order. Nothing launched.',
        DRONE_NOT_READY: 'Drone is not ready (battery, health or not at the hub). Nothing launched.',
        SERVICE_ON_HOLD: 'Deliveries are on hold right now. Try again once the hold clears.',
        INVALID_STATUS: 'This order is not ready to load.',
      };
      setError(map[e.code] ?? e.message);
    },
  });

  function submit(boxQr: string) {
    if (!drone) return setError('No drone assigned yet — accept the order first.');
    setError(null);
    load.mutate(boxQr.trim());
  }

  const currentStep = result ? 3 : 1; // 0 = drone done, 1 = scanning

  if (result) {
    const eta = etaMinutes(result.flight?.eta_at ?? null);
    return (
      <View style={{ flex: 1, backgroundColor: h.bgScreen, padding: 20, gap: 16 }}>
        <HubHeader title={`Load #${orderId.replace(/^ord_/, '')}`} open clock="" />
        <ResultPanel
          kind="success"
          title="Drone launched"
          body={eta ? `Arrives in about ${eta} min — now in the In-flight tab.` : 'Now in the In-flight tab.'}
        />
        <HubButton label="Back to board" variant="primary" xl onPress={() => router.replace('/orders')} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: h.bgScreen }}>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 16, paddingBottom: 120 }}>
        <HubHeader title={`Load #${orderId.replace(/^ord_/, '')}`} open clock="" />

        {ready.isLoading ? (
          <View style={{ paddingVertical: 40 }}><DroneLoader label="Loading…" /></View>
        ) : !drone ? (
          <HubAlert kind="warning">
            No drone is assigned to this order yet. Go back and accept it, then try again.
          </HubAlert>
        ) : (
          <View style={{ flexDirection: twoCols ? 'row' : 'column', gap: 20 }}>
            <View style={{ flex: 1, gap: 16 }}>
              <DroneCard name={drone.name} bay={bay} batteryPct={drone.battery_pct} state="Ready" />
              <StepList steps={STEPS} current={currentStep} />
            </View>

            <View style={{ flex: 1, gap: 12 }}>
              {error ? <HubAlert kind="error">{error}</HubAlert> : null}

              {manual ? (
                <View style={{ gap: 12 }}>
                  <Text style={{ fontSize: 16, color: h.slate }}>Type the code printed under the box QR.</Text>
                  <TextInput
                    value={code}
                    onChangeText={setCode}
                    placeholder="box:ord_000123"
                    placeholderTextColor={h.slate}
                    autoCapitalize="none"
                    autoCorrect={false}
                    style={{
                      height: 64, borderRadius: 16, paddingHorizontal: 16, fontSize: 22, color: h.ink,
                      borderWidth: 2, borderColor: h.lineStrong, backgroundColor: h.bgCard,
                    }}
                  />
                  <HubButton
                    label={load.isPending ? 'Launching…' : 'Confirm loaded'}
                    variant={code.trim() && !load.isPending ? 'primary' : 'disabled'}
                    xl
                    onPress={() => code.trim() && !load.isPending && submit(code)}
                  />
                  <HubButton label="Use camera" variant="outline" onPress={() => setManual(false)} />
                </View>
              ) : (
                <View style={{ gap: 12 }}>
                  <CameraScanner hint="Scan the QR on the box" onTypeInstead={() => setManual(true)} />
                  <Text style={{ fontSize: 13, color: h.slate, textAlign: 'center' }}>
                    Live camera scanning needs the dev build; use “Type code instead” in Expo Go.
                  </Text>
                </View>
              )}
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
}
