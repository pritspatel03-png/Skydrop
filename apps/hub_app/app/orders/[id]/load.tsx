import { preview } from '../../../visual/seed';
import { useState } from 'react';
import { ScrollView, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { theme, haptics, sound, DroneLoader } from '@skydrop/ui-native';
import { ApiError } from '@skydrop/shared';
import {
  HubButton, HubAlert, DroneCard, CameraScanner, StepList, ResultPanel,
  HubScreenTopBar, HubTabBar, useHubLayout, type HubTab,
} from '../../../components/hub';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Art } from '@skydrop/ui-native/src/art';
import { HubLaunched, HubLoad } from '../../../components/design/RH06';
import { listHubOrders, loadHubDrone, shortOrderId, type LoadResult } from '../../../lib/hubOrders';
import { useHubStore } from '../../../lib/store';

const h = theme.hub;

const STEPS = ['Box packed and weighed', 'Scan the box QR', 'Put box in drone, close latch', 'Launch'];

function etaMinutes(iso: string | null): number | null {
  if (!iso) return null;
  const min = Math.round((new Date(iso).getTime() - Date.now()) / 60000);
  return min > 0 ? min : 1;
}

// S3-FE-03: confirm the assigned drone, scan (or type) the box QR, launch.
export default function Load() {
  const layout = useHubLayout();
  const { id } = useLocalSearchParams<{ id: string }>();
  const orderId = preview() ? 'ord_2417' : (id ?? '');
  const router = useRouter();
  const qc = useQueryClient();
  const isPharmacist = useHubStore((s) => s.user?.is_pharmacist ?? false);
  const onTab = (k: HubTab) => {
    if (k === 'load') return;
    router.replace(k === 'stock' ? '/inventory' : k === 'rx' ? '/prescriptions' : '/orders');
  };

  // The assigned drone comes from the live board (assigned at accept, S3-BE-02).
  const ready = useQuery({ queryKey: ['hub-orders', 'ready'], queryFn: () => listHubOrders('ready'), enabled: !!orderId });
  const order = ready.data?.items.find((o) => o.id === orderId) ?? null;
  const drone = order?.assigned_drone ?? null;

  const [manual, setManual] = useState(false);
  const [code, setCode] = useState('');
  const [scanned, setScanned] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(preview('HM-05--wrong-box','S3x-08') ? 'Wrong box. Scan the box for this order.' : null);
  const [result, setResult] = useState<LoadResult | null>(preview('HM-05--launched','S3x-07') ? {id:orderId,status:'in_flight',flight:{id:'test',eta_at:new Date(Date.now()+720000).toISOString()}} : null);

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
    setScanned(boxQr.trim());
    load.mutate(boxQr.trim());
  }

  const currentStep = 1; // step 0 (packed) done; now scanning the box QR

  const shortId = shortOrderId(orderId);
  const tail = (id: string) => shortOrderId(id).slice(3);
  const wide = layout.wide && !!(result || drone);

  if (wide && result) {
    const now = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' });
    const next = ready.data?.items.find((o) => o.id !== orderId);
    return (
      <View style={layout.page}>
        <SafeAreaView style={{ flex: 1 }} edges={['top']}>
          <HubLaunched
            title={drone ? `${drone.name} has left` : 'The drone has left'}
            sub={`${shortId} is off your hands. It flies itself.`}
            eta={result.flight?.eta_at ? { label: 'Arrives about', value: new Date(result.flight.eta_at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' }) } : undefined}
            art={<View style={{ paddingLeft: 260, paddingTop: 170 }}><Art name="drone-leaving" width={560} /></View>}
            checks={[{ label: 'Right box', time: now }, ...(drone ? [{ label: `${drone.battery_pct}% charged`, time: now }] : [])]}
            next={next ? { label: 'Next to leave', code: shortOrderId(next.id), note: `${next.items_count} items, packed` } : undefined}
            button={next ? { label: `Load ${shortOrderId(next.id)}`, onPress: () => router.replace(`/orders/${next.id}/load`) } : { label: 'Back to orders', onPress: () => router.replace('/orders') }}
          />
        </SafeAreaView>
        <HubTabBar active="load" onPress={onTab} isPharmacist={isPharmacist} />
      </View>
    );
  }

  if (wide && drone) {
    const wrong = !!error;
    const otherBox = scanned?.startsWith('box:ord_') && scanned !== `box:${orderId}` ? scanned.slice(4) : null;
    return (
      <View style={layout.page}>
        <SafeAreaView style={{ flex: 1 }} edges={['top']}>
          <HubLoad
            headline={wrong ? (otherBox ? 'Wrong box' : 'Not launched') : `Scan ${shortId}`}
            sub={error ?? `Point the camera at the label on the box. ${drone.name} is waiting.`}
            wrong={wrong}
            frame={
              <View style={{ flex: 1, justifyContent: 'center', paddingHorizontal: 32, gap: 12 }}>
                {manual ? (
                  <>
                    <Text style={{ fontSize: 16, color: h.slate }}>Type the code printed under the box QR.</Text>
                    <TextInput
                      accessibilityLabel="Box code"
                      value={code}
                      onChangeText={setCode}
                      placeholder="box:ord_000123"
                      placeholderTextColor={h.slate}
                      autoCapitalize="none"
                      autoCorrect={false}
                      style={{ height: 64, borderRadius: 16, paddingHorizontal: 16, fontSize: 22, color: h.ink, borderWidth: 2, borderColor: h.ink, backgroundColor: h.bgCard }}
                    />
                    <HubButton
                      label={load.isPending ? 'Launching\u2026' : 'Confirm loaded'}
                      variant={code.trim() && !load.isPending ? 'primary' : 'disabled'}
                      xl
                      onPress={() => code.trim() && !load.isPending && submit(code)}
                    />
                  </>
                ) : wrong ? null : (
                  <CameraScanner hint="Point at the QR on the box" onTypeInstead={() => setManual(true)} onScanned={(data) => { if (!load.isPending) submit(data); }} />
                )}
              </View>
            }
            scanned={otherBox ? { label: 'You scanned', code: tail(otherBox), note: 'Not this order.\nPut it back on the rack.' } : undefined}
            primary={wrong ? { label: 'Scan again', onPress: () => { setError(null); setScanned(null); setManual(false); } } : undefined}
            title={`Load ${drone.name}`}
            titleSub={`${drone.battery_pct}% charged`}
            art={<View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><Art name="drone-side" width={420} /></View>}
            needs={{ label: `${drone.name} needs`, code: tail(orderId), note: `Look on the rack for the label that ends in ${tail(orderId).slice(-2)}.` }}
            secondary={{ label: manual ? 'Use camera' : 'Type the code', onPress: () => { setError(null); setManual(!manual); } }}
            after="After the right box, close the latch. It checks itself and takes off."
          />
        </SafeAreaView>
        <HubTabBar active="load" onPress={onTab} isPharmacist={isPharmacist} />
      </View>
    );
  }

  if (result) {
    const eta = etaMinutes(result.flight?.eta_at ?? null);
    return (
      <View style={layout.page}>
        <HubScreenTopBar title={`Load ${shortId}`} sub={bay} onBack={() => router.replace('/orders')} />
        <View style={{ flex: 1, paddingHorizontal: 16, paddingTop: 4, gap: 16 }}>
          <ResultPanel
            kind="success"
            title="Drone launched"
            body={eta ? `Flying itself to the drop — arrives in about ${eta} min. Order moved to In flight.` : 'Order moved to In flight.'}
          />
          {drone ? <DroneCard name={drone.name} bay={bay} batteryPct={drone.battery_pct} state="autonomous" /> : null}
          <StepList steps={STEPS} current={STEPS.length} />
        </View>
        <View style={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: 8, borderTopWidth: 1, borderColor: h.lineStrong }}>
          <HubButton label="Next order" variant="primary" xl onPress={() => router.replace('/orders')} />
        </View>
        <HubTabBar active="load" onPress={onTab} isPharmacist={isPharmacist} />
      </View>
    );
  }

  return (
    <View style={layout.page}>
      <HubScreenTopBar title={`Load ${shortId}`} sub={bay} onBack={() => router.back()} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 4, gap: 16, paddingBottom: 24 }} style={{ flex: 1 }}>
        {ready.isLoading ? (
          <View style={{ paddingVertical: 40 }}><DroneLoader label="Loading…" /></View>
        ) : !drone ? (
          <HubAlert kind="warning">
            No drone is assigned to this order yet. Go back and accept it, then try again.
          </HubAlert>
        ) : (
          <View style={{ gap: 16 }}>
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
                <CameraScanner
                  hint="Point at the QR on the box"
                  onTypeInstead={() => setManual(true)}
                  onScanned={(data) => { if (!load.isPending) submit(data); }}
                />
                <Text style={{ fontSize: 13, color: h.slate, textAlign: 'center' }}>
                  Can’t scan? Tap “Type code instead”.
                </Text>
              </View>
            )}

            <DroneCard name={drone.name} bay={bay} batteryPct={drone.battery_pct} state="autonomous" />
            <StepList steps={STEPS} current={currentStep} />
          </View>
        )}
      </ScrollView>
      <HubTabBar active="load" onPress={onTab} isPharmacist={isPharmacist} />
    </View>
  );
}
