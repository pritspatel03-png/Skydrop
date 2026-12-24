import { preview } from '../../../visual/seed';
import { useState } from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { theme, haptics, DroneLoader } from '@skydrop/ui-native';
import { ApiError, parseKg, kgToG, weightStatus } from '@skydrop/shared';
import {
  HubButton, HubAlert, HubEmptyState,
  WeightField, NumPad, CenterDialog, HubTabBar, useHubLayout, HubScreenTopBar, type HubTab,
} from '../../../components/hub';
import { apiBaseUrl } from '../../../lib/api';
import { getPickList, packHubOrder, rejectHubOrder, shortOrderId } from '../../../lib/hubOrders';
import { useHubStore } from '../../../lib/store';
import { SafeAreaView } from 'react-native-safe-area-context';
import { HubPack } from '../../../components/design/RH05';
import { PhonePack } from '../../../components/design/RH13';
import { HubColdPack } from '../../../components/design/S8x05';
import { ProductArt } from '../../../components/design/ProductArt';
import { ColdBoxCard } from '../../../components/hub/coldbox';
import { getColdBox, confirmColdBox, ICE_PACKS } from '../../../lib/coldbox';

const h = theme.hub;

// S3-FE-02: pick the items, confirm weight within tolerance, mark packed.
export default function Pack() {
  const layout = useHubLayout();
  const { id } = useLocalSearchParams<{ id: string }>();
  const orderId = preview() ? 'ord_2417' : (id ?? '');
  const router = useRouter();
  const qc = useQueryClient();
  const isPharmacist = useHubStore((s) => s.user?.is_pharmacist ?? false);

  const query = useQuery({ queryKey: ['pick-list', orderId], queryFn: () => getPickList(orderId), enabled: !!orderId });
  const data = query.data;

  const cold = useQuery({ queryKey: ['cold-box', orderId], queryFn: () => getColdBox(orderId), enabled: !!orderId && !preview() });
  const coldData = cold.data?.required ? cold.data : null;
  const [picked, setPicked] = useState<Set<string>>(new Set(preview('HM-04--too-heavy','S3x-05') ? ['para','ors'] : preview() ? ['para'] : []));
  const [weight, setWeight] = useState(preview('HM-04--too-heavy','S3x-05') ? '1.80' : '');
  const [viewRx, setViewRx] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const expectedG = data?.expected_weight_g ?? 0;
  const toleranceG = data?.tolerance_g ?? 50;
  const measuredG = weight === '' ? null : kgToG(parseKg(weight));
  const status = weightStatus(expectedG, measuredG, toleranceG);
  const diffG = measuredG === null ? 0 : measuredG - expectedG;

  const allPicked = !!data && data.items.every((it) => picked.has(it.product_id));
  // Unknown counts as blocked: hand-over waits until we know whether a cold box is needed.
  const coldDone = cold.data ? !cold.data.required || !!cold.data.confirmed : preview();
  const canSubmit = allPicked && status === 'ok' && coldDone;

  const confirmBox = useMutation({
    mutationFn: () => confirmColdBox(orderId, coldData!.recommended),
    onSuccess: async () => {
      haptics.success();
      await qc.invalidateQueries({ queryKey: ['cold-box', orderId] });
    },
  });

  const pack = useMutation({
    mutationFn: () => packHubOrder(orderId, measuredG ?? 0, [...picked]),
    onSuccess: async () => {
      haptics.success();
      await qc.invalidateQueries({ queryKey: ['hub-orders'] });
      router.replace(`/orders/${orderId}/load`);
    },
    onError: (e) => {
      if (e instanceof ApiError && e.code === 'WEIGHT_MISMATCH') {
        const d = e.details as { expected_g?: number; measured_g?: number };
        const over = (d.measured_g ?? 0) - (d.expected_g ?? 0);
        setError(`${Math.abs(over)} g too ${over > 0 ? 'heavy' : 'light'} — check the items in the box.`);
      } else if (e instanceof ApiError && e.code === 'ITEMS_NOT_PICKED') {
        setError('Some items are not ticked yet.');
      } else {
        setError(e instanceof ApiError ? e.message : 'Could not mark packed — try again.');
      }
    },
  });

  const reject = useMutation({
    mutationFn: () => rejectHubOrder(orderId, 'prescription_invalid'),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['hub-orders'] });
      router.replace('/orders');
    },
    onError: (e) => setError(e instanceof ApiError ? e.message : 'Could not reject — try again.'),
  });

  function toggle(productId: string) {
    haptics.light();
    setPicked((s) => {
      const n = new Set(s);
      if (n.has(productId)) n.delete(productId);
      else n.add(productId);
      return n;
    });
  }

  const shortId = shortOrderId(orderId);
  const coldColumn = coldData ? (
    <ColdBoxCard
      data={coldData}
      saving={confirmBox.isPending}
      error={confirmBox.error ? 'Could not save the box. Try again.' : null}
      onConfirm={() => confirmBox.mutate()}
    />
  ) : cold.isError ? (
    <HubAlert kind="error">
      Could not check for cold items.{' '}
      <Text onPress={() => void cold.refetch()} style={{ fontWeight: '800' }}>Retry</Text>
    </HubAlert>
  ) : null;

  const onTab = (k: HubTab) => {
    if (k === 'pack') return;
    router.replace(k === 'stock' ? '/inventory' : k === 'rx' ? '/prescriptions' : '/orders');
  };

  const rxDialog = (
    <CenterDialog visible={viewRx} title="Prescription" onClose={() => setViewRx(false)}>
      {data?.prescription_url ? (
        <Pressable onPress={() => setViewRx(false)}>
          <Image
            source={{ uri: `${apiBaseUrl}${data.prescription_url}` }}
            style={{ width: '100%', height: 420, borderRadius: 12, backgroundColor: h.bgSand }}
            resizeMode="contain"
          />
        </Pressable>
      ) : null}
      <Text style={{ fontSize: 14, color: h.slate }}>
        A pharmacist must approve prescription items before packing. AI never approves.
      </Text>
      <HubButton label="Close" variant="outline" onPress={() => setViewRx(false)} />
    </CenterDialog>
  );

  if (data?.items.length) {
    // One of an item weighs what the box is off by: point at it.
    const off = status === 'ok' || measuredG === null ? undefined : data.items.find((it) => Math.abs(it.weight_g - Math.abs(diffG)) <= toleranceG);
    const headline = measuredG === null ? 'Weigh the box' : status === 'ok' ? `${measuredG.toLocaleString('en-IN')} g, that is right` : `${Math.abs(diffG).toLocaleString('en-IN')} g too ${diffG > 0 ? 'heavy' : 'light'}`;
    const clear = () => { setWeight(''); setError(null); };
    const tone = measuredG === null ? 'idle' as const : status === 'ok' ? 'good' as const : 'bad' as const;
    const hint = off ? `That is the weight of one ${off.name}. Count them again.` : measuredG === null ? 'Put it on the scale and type what it reads.' : undefined;
    const next = error ?? (!allPicked ? 'Tap each item as it goes in the box.' : status !== 'ok' ? 'Items are in. The weight is not right yet.' : !coldDone ? 'Confirm the cold box first.' : 'Ready to hand over.');
    const packed = { label: pack.isPending ? 'Saving\u2026' : 'Packed, load it', ready: canSubmit && !pack.isPending, onPress: () => pack.mutate() };
    const extra = (
      <View style={{ paddingHorizontal: layout.wide ? 24 : 16, paddingVertical: 16, gap: 12 }}>
        {data.prescription_url ? (
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <View style={{ flex: 1 }}><HubButton label="View prescription" variant="outline" onPress={() => setViewRx(true)} /></View>
            <View style={{ flex: 1 }}><HubButton label="Reject, invalid" variant="destructive" onPress={() => reject.mutate()} /></View>
          </View>
        ) : null}
        {coldColumn}
      </View>
    );
    const pad = (
      <>
        <WeightField label="Measured weight" value={weight} expectedG={expectedG} />
        <NumPad value={weight} onChange={(v) => { setWeight(v); setError(null); }} />
      </>
    );
    if (!layout.wide) {
      return (
        <View style={layout.page}>
          <SafeAreaView style={{ flex: 1 }} edges={['top', 'bottom']}>
            <PhonePack
              title={`Pack ${shortId}`}
              onBack={() => router.back()}
              scale={{ tone, headline, hint, body: <View style={{ paddingHorizontal: 16, paddingVertical: 8, gap: 8 }}>{pad}</View>, measuredG, expectedG, toleranceG }}
              items={data.items.map((it) => ({
                key: it.product_id, art: <ProductArt name={it.name} size={54} />, count: it.qty, label: it.name, shelf: it.shelf,
                ticked: picked.has(it.product_id), onToggle: () => toggle(it.product_id),
              }))}
              extra={extra}
              status={next}
              primary={{ label: packed.label, disabled: !packed.ready, onPress: packed.onPress }}
              link={{ label: 'Something is wrong', onPress: () => router.back() }}
            />
          </SafeAreaView>
          {rxDialog}
        </View>
      );
    }
    if (coldData && !coldData.confirmed) {
      // The cold box comes first: the order is weighed in the box it travels in.
      const n = ICE_PACKS[coldData.recommended];
      const chance = (box: string) => coldData.options.find((o) => o.box === box)?.p_excursion;
      const normal = chance('normal');
      const chosen = chance(coldData.recommended);
      const packsText = `${n} ice pack${n === 1 ? '' : 's'}`;
      const left = data.items.filter((it) => !picked.has(it.product_id)).length;
      const rx = data.prescription_url ? (
        <View style={{ flexDirection: 'row', gap: 10, paddingVertical: 12 }}>
          <View style={{ flex: 1 }}><HubButton label="View prescription" variant="outline" onPress={() => setViewRx(true)} /></View>
          <View style={{ flex: 1 }}><HubButton label="Reject, invalid" variant="destructive" onPress={() => reject.mutate()} /></View>
        </View>
      ) : null;
      return (
        <View style={layout.page}>
          <SafeAreaView style={{ flex: 1 }} edges={['top']}>
            <HubColdPack
              title={`Pack ${shortId}`}
              rows={data.items.map((it) => ({
                key: it.product_id, label: `${it.name}, ${it.qty}`, name: it.name, detail: `${it.qty} \u00d7 ${it.weight_g} g`, shelf: it.shelf,
                art: <ProductArt name={it.name} size={80} />, ticked: picked.has(it.product_id), onToggle: () => toggle(it.product_id),
              }))}
              extra={rx}
              trip={{
                mode: coldData.mode,
                value: `${Math.round(coldData.route_min)} min`,
                note: `by ${coldData.mode}, ${Math.round(coldData.outside_c)} \u00b0C outside${coldData.weather_assumed ? ' (assumed)' : ''}`,
                warning: coldData.drone_paused ? 'Not by drone today. It is too hot to fly cold items (team rule).' : undefined,
              }}
              status={error ?? `Still to do: ${left ? `${left} ${left === 1 ? 'item' : 'items'}, ` : ''}cold box, weight`}
              handOver="Hand over"
              problem={() => router.back()}
              headline={n === 0 ? 'A normal bag is enough' : `Use the insulated box\nwith ${packsText}`}
              icePacks={n}
              risks={coldData.model_available && normal !== undefined && chosen !== undefined ? [
                { label: 'Normal bag', n: Math.round(normal * 100), good: n === 0 },
                ...(n ? [{ label: 'This box', n: Math.round(chosen * 100), good: true }] : []),
              ] : []}
              note={`${coldData.model_available ? 'Estimate from simulated runs, not a certification.' : 'Risk numbers are unavailable. Pack for the hottest case.'} Pharmacist rules come first.`}
              error={confirmBox.error ? 'Could not save the box. Try again.' : null}
              confirm={{ label: confirmBox.isPending ? 'Saving\u2026' : n ? `Box packed with ${packsText}` : 'Bag packed', disabled: confirmBox.isPending, onPress: () => confirmBox.mutate() }}
            />
          </SafeAreaView>
          <HubTabBar active="pack" onPress={onTab} isPharmacist={isPharmacist} />
          {rxDialog}
        </View>
      );
    }
    return (
      <View style={layout.page}>
        <SafeAreaView style={{ flex: 1 }} edges={['top']}>
          <HubPack
            title={`Pack ${shortId}`}
            rows={data.items.map((it) => ({
              key: it.product_id,
              art: <ProductArt name={it.name} size={56} />,
              name: it.name,
              detail: `${it.qty} \u00d7 ${it.weight_g} g`,
              shelf: it.shelf,
              ticked: picked.has(it.product_id),
              onToggle: () => toggle(it.product_id),
              recount: off?.product_id === it.product_id && picked.has(it.product_id) ? { bigArt: <ProductArt name={it.name} size={120} />, count: it.qty } : undefined,
            }))}
            extra={extra}
            status={next}
            packed={packed}
            problem={() => router.back()}
            scale={{
              tone,
              headline,
              hint,
              body: <View style={{ flex: 1, justifyContent: 'center', paddingHorizontal: 96, gap: 8 }}>{pad}</View>,
              measuredG,
              expectedG,
              toleranceG,
            }}
            actions={{ primary: { label: 'Weigh again', onPress: clear } }}
          />
        </SafeAreaView>
        <HubTabBar active="pack" onPress={onTab} isPharmacist={isPharmacist} />
        {rxDialog}
      </View>
    );
  }

  return (
    <View style={layout.page}>
      <HubScreenTopBar
        title={`Pack ${shortId}`}
        sub={data ? `Target ${(expectedG / 1000).toFixed(2)} kg · ±${toleranceG} g` : 'Pick, weigh, hand over'}
        onBack={() => router.back()}
      />

      <View style={{ flex: 1, paddingHorizontal: 16 }}>
        {query.isLoading ? (
          <View style={{ paddingVertical: 40 }}><DroneLoader label="Loading pick list…" /></View>
        ) : query.isError ? (
          <HubAlert kind="error">
            Could not load the pick list.{' '}
            <Text onPress={() => void query.refetch()} style={{ fontWeight: '800' }}>Retry</Text>
          </HubAlert>
        ) : (
          <HubEmptyState scene="carry-bag" title="No items" body="This order has no items to pick." />
        )}
      </View>

      <HubTabBar active="pack" onPress={onTab} isPharmacist={isPharmacist} />
    </View>
  );
}
