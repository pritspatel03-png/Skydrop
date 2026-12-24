import { preview } from '../../../visual/seed';
import { useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { theme, haptics, sound, DroneLoader } from '@skydrop/ui-native';
import { ApiError } from '@skydrop/shared';
import {
  HubButton, HubAlert, CameraScanner,
  HubScreenTopBar, HubTabBar, useHubLayout, type HubTab,
} from '../../../components/hub';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Art } from '@skydrop/ui-native/src/art';
import { HubLaunched, HubLoad } from '../../../components/design/RH06';
import { PhoneLaunched, PhoneLoad } from '../../../components/design/RH13';
import { listHubOrders, loadHubDrone, shortOrderId, type LoadResult } from '../../../lib/hubOrders';
import { useHubStore } from '../../../lib/store';

const h = theme.hub;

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

  const shortId = shortOrderId(orderId);
  const tail = (id: string) => shortOrderId(id).slice(3);
  if (result) {
    const now = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' });
    const next = ready.data?.items.find((o) => o.id !== orderId);
    const arrives = result.flight?.eta_at ? new Date(result.flight.eta_at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' }) : undefined;
    const title = drone ? `${drone.name} has left` : 'The drone has left';
    const home = { label: 'Back to orders', onPress: () => router.replace('/orders') };
    const loadNext = next && { label: `Load ${shortOrderId(next.id)}`, onPress: () => router.replace(`/orders/${next.id}/load`) };
    if (!layout.wide) {
      return (
        <View style={layout.page}>
          <SafeAreaView style={{ flex: 1 }} edges={['top', 'bottom']}>
            <PhoneLaunched
              title={title}
              code={shortId}
              arrives={arrives && `about ${arrives}`}
              note="It flies itself. You are done here."
              art={<View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 100 }}><Art name="drone-leaving" width={340} /></View>}
              next={next ? { label: 'Next to leave', code: shortOrderId(next.id), note: `${next.items_count} items, packed` } : undefined}
              primary={loadNext || home}
              link={loadNext ? home : undefined}
            />
          </SafeAreaView>
        </View>
      );
    }
    return (
      <View style={layout.page}>
        <SafeAreaView style={{ flex: 1 }} edges={['top']}>
          <HubLaunched
            title={title}
            sub={`${shortId} is off your hands. It flies itself.`}
            eta={arrives ? { label: 'Arrives about', value: arrives } : undefined}
            art={<View style={{ paddingLeft: 260, paddingTop: 170 }}><Art name="drone-leaving" width={560} /></View>}
            checks={[{ label: 'Right box', time: now }, ...(drone ? [{ label: `${drone.battery_pct}% charged`, time: now }] : [])]}
            next={next ? { label: 'Next to leave', code: shortOrderId(next.id), note: `${next.items_count} items, packed` } : undefined}
            button={loadNext || home}
          />
        </SafeAreaView>
        <HubTabBar active="load" onPress={onTab} isPharmacist={isPharmacist} />
      </View>
    );
  }

  if (drone) {
    const wrong = !!error;
    const otherBox = scanned?.startsWith('box:ord_') && scanned !== `box:${orderId}` ? scanned.slice(4) : null;
    const again = () => { setError(null); setScanned(null); setManual(false); };
    const frame = (
      <View style={{ flex: 1, justifyContent: 'center', paddingHorizontal: layout.wide ? 32 : 16, gap: 12 }}>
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
    );
    const typeCode = { label: manual ? 'Use camera' : 'Type the code', onPress: () => { setError(null); setManual(!manual); } };
    if (!layout.wide) {
      return (
        <View style={layout.page}>
          <SafeAreaView style={{ flex: 1 }} edges={['top', 'bottom']}>
            <PhoneLoad
              title={`Load ${drone.name}`}
              onBack={() => router.back()}
              frame={frame}
              label={otherBox ? `You scanned ${tail(otherBox)}. Find` : 'Point at label'}
              code={tail(orderId)}
              art={<Art name="drone-side" width={180} />}
              after="Then close the latch and step back. It takes off by itself."
              error={error}
              button={wrong && !manual ? { label: 'Scan again', onPress: again } : typeCode}
            />
          </SafeAreaView>
        </View>
      );
    }
    return (
      <View style={layout.page}>
        <SafeAreaView style={{ flex: 1 }} edges={['top']}>
          <HubLoad
            headline={wrong ? (otherBox ? 'Wrong box' : 'Not launched') : `Scan ${shortId}`}
            sub={error ?? `Point the camera at the label on the box. ${drone.name} is waiting.`}
            wrong={wrong}
            frame={frame}
            scanned={otherBox ? { label: 'You scanned', code: tail(otherBox), note: 'Not this order.\nPut it back on the rack.' } : undefined}
            primary={wrong ? { label: 'Scan again', onPress: again } : undefined}
            title={`Load ${drone.name}`}
            titleSub={`${drone.battery_pct}% charged`}
            art={<View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><Art name="drone-side" width={420} /></View>}
            needs={{ label: `${drone.name} needs`, code: tail(orderId), note: `Look on the rack for the label that ends in ${tail(orderId).slice(-2)}.` }}
            secondary={typeCode}
            after="After the right box, close the latch. It checks itself and takes off."
          />
        </SafeAreaView>
        <HubTabBar active="load" onPress={onTab} isPharmacist={isPharmacist} />
      </View>
    );
  }

  return (
    <View style={layout.page}>
      <HubScreenTopBar title={`Load ${shortId}`} onBack={() => router.back()} />
      <View style={{ flex: 1, paddingHorizontal: 16, paddingTop: 4 }}>
        {ready.isLoading ? (
          <View style={{ paddingVertical: 40 }}><DroneLoader label="Loading…" /></View>
        ) : ready.isError ? (
          <HubAlert kind="error">
            Could not load this order.{' '}
            <Text onPress={() => void ready.refetch()} style={{ fontWeight: '800' }}>Retry</Text>
          </HubAlert>
        ) : (
          <HubAlert kind="warning">
            No drone is assigned to this order yet. Go back and accept it, then try again.
          </HubAlert>
        )}
      </View>
      <HubTabBar active="load" onPress={onTab} isPharmacist={isPharmacist} />
    </View>
  );
}
