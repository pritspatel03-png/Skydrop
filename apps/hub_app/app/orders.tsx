import { preview } from '../visual/seed';
import { useEffect, useMemo, useState } from 'react';
import { Modal, RefreshControl, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated from 'react-native-reanimated';
import { useRouter } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { theme, sound, haptics, DroneLoader, useDronePull, DronePullIndicator } from '@skydrop/ui-native';
import { ApiError } from '@skydrop/shared';
import {
  StatusCounter, OrderCard, HubButton, HubAlert, HubEmptyState, OfflineBanner,
  WaitingChip, ModeTag, ReasonRadio, HubToast,
  HubTabBar, HubActionSheet, useHubLayout, type HubTab,
} from '../components/hub';
import { HubBoard } from '../components/design/RH02';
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

function nowIST() {
  return new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' });
}

// S3-FE-01 incoming orders board: live counts, new-order alert, accept/reject.
export default function Orders() {
  const layout = useHubLayout();
  const router = useRouter();
  const qc = useQueryClient();
  const { width } = useWindowDimensions();
  const twoCols = width >= 700;
  const hubId = useHubStore((s) => s.user?.hub_id ?? null);
  const staffName = useHubStore((s) => s.user?.name) ?? 'Staff';
  const isPharmacist = useHubStore((s) => s.user?.is_pharmacist ?? false);

  const [tab, setTab] = useState<TabKey>('new');
  const [newIds, setNewIds] = useState<Set<string>>(new Set());
  const [toast, setToast] = useState<string | null>(null);
  const [clock, setClock] = useState(nowIST());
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
  const pull = useDronePull(() => query.refetch()); // B-M3 pull-to-refresh drone

  useEffect(() => {
    const id = setInterval(() => setClock(nowIST()), 60_000);
    return () => clearInterval(id);
  }, []);

  // Live: a new paid order dings + pulses; any change refetches the board.
  const onMessage = (m: HubMsg) => {
    if (m.type !== 'hub_order') return;
    if (m.event === 'new' && m.order?.id) {
      sound.play('newOrder');
      haptics.success();
      setNewIds((s) => new Set(s).add(m.order!.id as string));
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
      setNewIds((s) => { const n = new Set(s); n.delete(id); return n; });
    } catch (e) {
      setActionError(e instanceof ApiError ? e.message : 'Action failed — try again.');
    } finally {
      setActingId(null);
    }
  };

  const columns = useMemo(() => {
    if (!twoCols) return [items];
    const left: HubOrderSummary[] = [];
    const right: HubOrderSummary[] = [];
    items.forEach((o, i) => (i % 2 === 0 ? left : right).push(o));
    return [left, right];
  }, [items, twoCols]);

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
            orders={items.map((o) => ({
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
            }))}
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
      <SafeAreaView edges={['top']} style={{ backgroundColor: h.bgScreen }}>
        <View style={{ paddingHorizontal: 16, paddingTop: 8, gap: 14 }}>
          <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 24, fontWeight: '800', color: h.ink, fontFamily: theme.fonts.heading }}>Incoming orders</Text>
              <Text style={{ fontSize: 14, color: h.slate, marginTop: 2 }}>{clock} · {staffName}</Text>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, height: 30, paddingHorizontal: 12, borderRadius: 15, backgroundColor: h.leafTint }}>
              <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: h.leaf }} />
              <Text style={{ fontSize: 13, fontWeight: '700', color: h.leaf }}>Open</Text>
            </View>
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {TABS.map((t) => (
              <StatusCounter key={t.key} label={t.label} value={counts?.[t.key] ?? 0} selected={tab === t.key} onPress={() => setTab(t.key)} />
            ))}
          </View>
          {actionError ? <HubAlert kind="error">{actionError}</HubAlert> : null}
        </View>
      </SafeAreaView>

      <View style={{ flex: 1, paddingHorizontal: 16, paddingTop: 12 }}>
        {preview('HM-02--empty-offline','S3x-09') && <OfflineBanner />}
        {query.isLoading ? (
          <View style={{ paddingVertical: 40 }}><DroneLoader label="Loading orders…" /></View>
        ) : query.isError ? (
          <HubAlert kind="error">
            Could not load orders. <Text onPress={() => void query.refetch()} style={{ fontWeight: '800' }}>Retry</Text>
          </HubAlert>
        ) : items.length === 0 ? (
          <HubEmptyState
            scene="carry-bag"
            title="No orders right now"
            body={tab === 'new' ? 'New orders pop in here with a sound. Keep this screen open.' : 'No orders in this state right now.'}
          />
        ) : (
          <Animated.ScrollView
            contentContainerStyle={{ gap: 12, paddingBottom: 24 }}
            onScroll={pull.scrollHandler}
            scrollEventThrottle={16}
            refreshControl={pull.reduced ? <RefreshControl refreshing={pull.refreshing} onRefresh={pull.trigger} tintColor={h.marigold} /> : undefined}
          >
            <View style={{ flexDirection: 'row', gap: 12 }}>
              {columns.map((col, ci) => (
                <View key={ci} style={{ flex: 1, gap: 12 }}>
                  {col.map((o) => (
                    <OrderCard
                      key={o.id}
                      id={shortOrderId(o.id)}
                      meta={`${o.age_min} min ago`}
                      variant={newIds.has(o.id) ? 'new' : o.priority ? 'priority' : 'default'}
                      lines={[
                        `${o.items_count} items · ${(o.total_weight_g / 1000).toFixed(2)} kg`,
                        o.drop_point_name ?? 'Drop point',
                      ]}
                    >
                      <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
                        {o.assigned_drone ? (
                          <ModeTag mode="drone" />
                        ) : o.status === 'accepted' || o.status === 'packing' ? (
                          <WaitingChip label="Waiting for drone" />
                        ) : null}
                        {o.needs_prescription ? (
                          <View style={{ height: 32, borderRadius: 16, backgroundColor: h.leafTint, paddingHorizontal: 10, justifyContent: 'center' }}>
                            <Text style={{ color: h.leaf, fontSize: 14, fontWeight: '700' }}>Rx</Text>
                          </View>
                        ) : null}
                      </View>

                      {tab === 'new' ? (
                        <View style={{ flexDirection: 'row', gap: 10 }}>
                          <View style={{ flex: 1 }}>
                            <HubButton
                              label={actingId === o.id ? '…' : 'Accept'}
                              variant={actingId ? 'disabled' : 'primary'}
                              onPress={() => void act(() => acceptHubOrder(o.id), o.id)}
                            />
                          </View>
                          <View style={{ flex: 1 }}>
                            <HubButton label="Reject" variant="outline" onPress={() => setRejecting(o)} />
                          </View>
                        </View>
                      ) : tab === 'packing' ? (
                        <HubButton label="Open pick list" variant="primary" onPress={() => router.push(`/orders/${o.id}/pack`)} />
                      ) : tab === 'in_flight' && o.status === 'arrived' ? (
                        <HubButton label="Delivery photo" variant="primary" onPress={() => router.push(`/orders/${o.id}/photo`)} />
                      ) : tab === 'ready' ? (
                        <HubButton label="Load drone" variant="primary" onPress={() => router.push(`/orders/${o.id}/load`)} />
                      ) : null}
                    </OrderCard>
                  ))}
                </View>
              ))}
            </View>
          </Animated.ScrollView>
        )}
      </View>

      {!pull.reduced ? <DronePullIndicator pull={pull.pull} refreshing={pull.refreshing} /> : null}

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
    <HubActionSheet onClose={onClose}>
        <View>
          <Text style={{ fontSize: 22, fontWeight: '700', color: h.ink, fontFamily: theme.fonts.heading }}>Reject order {shortOrderId(order.id)}?</Text>
          <Text style={{ fontSize: 14, color: h.slate, marginTop: 4 }}>The customer is told and refunded. Stock goes back on the shelf.</Text>
        </View>
        <View style={{ gap: 10 }}>
          {REASONS.map((r) => (
            <ReasonRadio key={r.key} label={r.label} selected={reason === r.key} onPress={() => setReason(r.key)} />
          ))}
        </View>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <View style={{ flex: 1 }}><HubButton label="Keep order" variant="outline" xl onPress={onClose} /></View>
          <View style={{ flex: 1 }}>
            <HubButton
              label="Reject order"
              variant={reason && !busy ? 'destructive' : 'disabled'}
              xl
              onPress={() => reason && onConfirm(reason)}
            />
          </View>
        </View>
    </HubActionSheet>
  );
}
