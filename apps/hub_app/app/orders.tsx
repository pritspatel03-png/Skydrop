import { preview } from '../visual/seed';
import { useEffect, useState } from 'react';
import { Modal, RefreshControl, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { theme, sound, haptics, DroneLoader } from '@skydrop/ui-native';
import { ApiError } from '@skydrop/shared';
import {
  HubButton, HubEmptyState, OfflineBanner,
  HubToast,
  HubTabBar, useHubLayout, type HubTab,
} from '../components/hub';
import { HubBoard, type BoardOrder } from '../components/design/RH02';
import { PhoneBoard, PhoneReject } from '../components/design/RH12';
import { HubQuiet } from '../components/design/RH04';
import { RejectView, WhatHappens } from '../components/design/RH03';
import { useHubStore } from '../lib/store';
import {
  listHubOrders, acceptHubOrder, rejectHubOrder, shortOrderId,
  type HubOrderSummary, type RejectReason,
} from '../lib/hubOrders';
import { useHubSocket, type HubMsg } from '../lib/useHubSocket';

const h = theme.hub;

const TABS = [
  { key: 'new', label: 'New' },
  { key: 'packing', label: 'Packing' },
  { key: 'ready', label: 'Ready' },
  { key: 'in_flight', label: 'In flight' },
] as const;
type TabKey = (typeof TABS)[number]['key'];

const REASONS: { key: RejectReason; label: string }[] = [
  { key: 'out_of_stock', label: 'Item out of stock' },
  { key: 'prescription_invalid', label: 'Prescription not valid' },
  { key: 'hub_closing', label: 'Hub closing' },
  { key: 'other', label: 'Other' },
];

// S3-FE-01 incoming orders board: live counts, new-order alert, accept/reject.
export default function Orders() {
  const layout = useHubLayout();
  const router = useRouter();
  const qc = useQueryClient();
  const hubId = useHubStore((s) => s.user?.hub_id ?? null);
    const isPharmacist = useHubStore((s) => s.user?.is_pharmacist ?? false);

  const [tab, setTab] = useState<TabKey>('new');
  const [toast, setToast] = useState<string | null>(null);
  const [rejecting, setRejecting] = useState<HubOrderSummary | null>(null);
  const [actingId, setActingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const query = useQuery({
    queryKey: ['hub-orders', tab],
    queryFn: () => listHubOrders(tab),
    refetchInterval: 30_000, // safety net if the socket drops
  });

  useEffect(() => {
    if (preview('HM-03--reject','S3x-04') && query.data?.items[0]) setRejecting(query.data.items[0]);
  }, [query.data]);

  // Live: a new paid order dings + pulses; any change refetches the board.
  const onMessage = (m: HubMsg) => {
    if (m.type !== 'hub_order') return;
    if (m.event === 'new' && m.order?.id) {
      sound.play('newOrder');
      haptics.success();
      setToast(m.order.priority ? 'New priority order' : 'New order');
      setTimeout(() => setToast(null), 4000);
    }
    void qc.invalidateQueries({ queryKey: ['hub-orders'] });
  };

  useHubSocket(hubId, onMessage, () => void query.refetch());

  const counts = query.data?.counts;
  const items = query.data?.items ?? [];
  const quiet = !!counts && !(counts.new + counts.packing + counts.ready + counts.in_flight);
  const seen = query.dataUpdatedAt ? new Date(query.dataUpdatedAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' }) : null;

  const act = async (fn: () => Promise<unknown>, id: string) => {
    setActingId(id);
    setActionError(null);
    try {
      await fn();
      await qc.invalidateQueries({ queryKey: ['hub-orders'] });
    } catch (e) {
      setActionError(e instanceof ApiError ? e.message : 'Action failed — try again.');
    } finally {
      setActingId(null);
    }
  };

  const section: HubTab = tab === 'packing' ? 'pack' : tab === 'ready' ? 'load' : 'orders';
  const onTab = (k: HubTab) => {
    if (k === 'orders') setTab('new');
    else if (k === 'pack') setTab('packing');
    else if (k === 'load') setTab('ready');
    else if (k === 'stock') router.push('/inventory');
    else router.push('/prescriptions');
  };

  const dialog = (
    <>
      {toast ? <HubToast title={toast} note="tap a card to pack" /> : null}
      <RejectDialog
        order={rejecting}
        busy={!!actingId}
        onClose={() => setRejecting(null)}
        onConfirm={(reason, note) => {
          const o = rejecting!;
          setRejecting(null);
          void act(() => rejectHubOrder(o.id, reason, note), o.id);
        }}
      />
    </>
  );

  const boardOrders: BoardOrder[] = items.map((o): BoardOrder => ({
    key: o.id,
    big: o.age_min,
    unit: 'min',
    code: shortOrderId(o.id),
    tag: o.priority ? { label: 'Priority', tone: 'urgent' as const } : tab === 'ready' ? { label: 'Packed', tone: 'done' as const } : { label: TABS.find((t) => t.key === tab)!.label, tone: 'plain' as const },
    lines: [
      `${o.items_count} items, ${o.total_weight_g.toLocaleString('en-IN')} g${o.needs_prescription ? ', Rx' : ''}`,
      o.assigned_drone ? `By drone, ${o.assigned_drone.name}` : o.drop_point_name ?? 'Drop point',
    ],
    ...(tab === 'new'
      ? { action: { label: 'Accept', disabled: !!actingId, onPress: () => void act(() => acceptHubOrder(o.id), o.id) }, reject: { label: 'Reject', disabled: !!actingId, onPress: () => setRejecting(o) } }
      : tab === 'packing'
        ? { action: { label: 'Pack it', onPress: () => router.push(`/orders/${o.id}/pack`) } }
        : tab === 'ready'
          ? { action: { label: 'Load it', onPress: () => router.push(`/orders/${o.id}/load`) } }
          : o.status === 'arrived'
            ? { action: { label: 'Delivery photo', onPress: () => router.push(`/orders/${o.id}/photo`) } }
            : {}),
  }));

  if (layout.wide) {
    return (
      <View style={layout.page}>
        <SafeAreaView edges={['top']} style={{ flex: 1 }}>
          {preview('HM-02--empty-offline','S3x-09') && <OfflineBanner />}
          {!query.isLoading && !items.length && (query.isError || quiet) ? (
            <HubQuiet
              offline={query.isError ? { message: `Could not reach the hub${seen ? ` since ${seen}` : ''}. New orders cannot reach this tablet.`, retrying: 'Trying again by itself' } : undefined}
              title={query.isError ? (seen ? `Last heard at ${seen}` : 'No connection') : 'Nothing waiting'}
              body={query.isError ? 'New orders may be waiting.' : 'New orders ring here. Keep this screen open.'}
              primary={query.isError ? { label: 'Try again', onPress: () => void query.refetch() } : undefined}
              secondary={{ label: 'Test the sound', onPress: () => sound.play('newOrder') }}
              side={query.isError
                ? [{ title: 'When it is back', text: 'Waiting orders ring here.' }, { title: 'Can\u2019t wait?', text: 'Open the hub app on a phone with mobile data.' }]
                : [{ title: 'Sound', text: 'Check you can hear new orders from across the counter.' }]}
            />
          ) : (
          <HubBoard
            tabs={TABS.map((t) => ({ key: t.key, label: t.label, count: counts?.[t.key] ?? 0, on: tab === t.key, onPress: () => setTab(t.key) }))}
            open={{ label: 'Hub open' }}
            error={query.isError ? 'Could not load orders. Pull down to try again.' : actionError}
            refreshControl={<RefreshControl refreshing={query.isRefetching} onRefresh={() => void query.refetch()} tintColor={h.marigold} />}
            empty={query.isLoading ? <DroneLoader label="Loading orders…" /> : query.isError ? <HubButton label="Retry" onPress={() => void query.refetch()} /> : (
              <HubEmptyState scene="carry-bag" title="No orders right now" body={tab === 'new' ? 'New orders pop in here with a sound. Keep this screen open.' : 'No orders in this state right now.'} />
            )}
            orders={boardOrders}
          />
          )}
        </SafeAreaView>
        <HubTabBar active={section} onPress={onTab} isPharmacist={isPharmacist} />
        {dialog}
      </View>
    );
  }

  return (
    <View style={layout.page}>
      <SafeAreaView edges={['top']} style={{ flex: 1 }}>
        {preview('HM-02--empty-offline','S3x-09') && <OfflineBanner />}
        <PhoneBoard
          tabs={TABS.map((t) => ({ key: t.key, label: t.key === 'in_flight' ? 'Way' : t.label, count: counts?.[t.key] ?? 0, on: tab === t.key, onPress: () => setTab(t.key) }))}
          open={{ label: 'Hub open' }}
          error={query.isError ? 'Could not load orders. Pull down to try again.' : actionError}
          refreshControl={<RefreshControl refreshing={query.isRefetching} onRefresh={() => void query.refetch()} tintColor={h.marigold} />}
          empty={query.isLoading ? <DroneLoader label="Loading orders\u2026" /> : query.isError ? <HubButton label="Retry" onPress={() => void query.refetch()} /> : (
            <HubEmptyState scene="carry-bag" title="No orders right now" body={tab === 'new' ? 'New orders pop in here with a sound. Keep this screen open.' : 'No orders in this state right now.'} />
          )}
          orders={boardOrders}
        />
      </SafeAreaView>

      <HubTabBar active={section} onPress={onTab} isPharmacist={isPharmacist} />

      {dialog}
    </View>
  );
}

function RejectDialog({ order, busy, onClose, onConfirm }: {
  order: HubOrderSummary | null;
  busy: boolean;
  onClose: () => void;
  onConfirm: (reason: RejectReason, note?: string) => void;
}) {
  const [reason, setReason] = useState<RejectReason | null>(null);
  const [note, setNote] = useState('');
  const { wide } = useHubLayout();
  useEffect(() => { setReason(null); setNote(''); }, [order?.id]);
  if (!order) return null;
  if (wide) {
    return (
      <Modal transparent statusBarTranslucent animationType="fade" onRequestClose={onClose}>
        <RejectView
          title={`Why can\u2019t you fill\n${shortOrderId(order.id)}?`}
          reasons={REASONS}
          selected={reason}
          onSelect={setReason}
          note={note}
          onNote={setNote}
          keep={onClose}
          confirm={{ label: 'Reject and refund', disabled: !reason || busy, onPress: () => reason && onConfirm(reason, note.trim() || undefined) }}
        >
          <WhatHappens />
        </RejectView>
      </Modal>
    );
  }
  return (
    <Modal transparent statusBarTranslucent animationType="slide" onRequestClose={onClose}>
      <PhoneReject
        title={`Why can\u2019t you fill\n${shortOrderId(order.id)}?`}
        reasons={REASONS}
        selected={reason}
        onSelect={setReason}
        keep={onClose}
        confirm={{ label: 'Reject and refund', disabled: !reason || busy, onPress: () => reason && onConfirm(reason) }}
        money={<Text style={{ fontSize: 17, color: h.ink, paddingTop: 10, borderTopWidth: 2, borderColor: h.ink }}>The customer is told and refunded in full. Stock goes back on the shelf.</Text>}
      />
    </Modal>
  );
}
