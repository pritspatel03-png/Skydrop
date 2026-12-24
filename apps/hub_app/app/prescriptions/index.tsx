import Animated, { FadeInDown, FadeOut, LinearTransition } from 'react-native-reanimated';
import { useMotion } from '@skydrop/ui-native';
import { useState } from 'react';
import { Image, ScrollView, Text, View, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { HubRxQueue } from '../../components/design/RH10';
import { shortOrderId } from '../../lib/hubOrders';
import { theme } from '@skydrop/ui-native';
import { StatusCounter, HubTabBar, HubEmptyState, useHubLayout, type HubTab } from '../../components/hub';
import { useHubStore } from '../../lib/store';

const h = theme.hub;

import { api, apiBaseUrl } from '../../lib/api';
import { useQuery } from '@tanstack/react-query';

type Entry = {
  id: string;
  uploaded_at: string;
  customer_masked_phone: string;
  lines: number;
  lowest_confidence: number;
  has_blocked: boolean;
  order_id?: string | null;
};

export const rxCode = (id: string) => 'RX-' + id.slice(-4).toUpperCase();
const clock = (iso: string) => new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' });
const list = (status: string) => api.get<{ items: Entry[] }>('/api/v1/hub/prescriptions?status=' + status);

export function confTag(c: number) {
  if (c < 60) return { fg: h.rose, bg: h.roseTint };
  if (c < 80) return { fg: h.amber, bg: h.amberTint };
  return { fg: h.leaf, bg: h.leafTint };
}

const TABS = [
  { key: 'waiting', label: 'Waiting', value: 3 },
  { key: 'need', label: 'Need info', value: 1 },
  { key: 'approved', label: 'Approved', value: 14 },
] as const;

export default function Prescriptions() {
  const layout = useHubLayout();
  const { reduced } = useMotion();
  const router = useRouter();
  const isPharmacist = useHubStore((s) => s.user?.is_pharmacist ?? false);
  const name = useHubStore((s) => s.user?.name) ?? 'Pharmacist';
  const [tab, setTab] = useState<string>('waiting');

  const queue = useQuery({
    queryKey: ['rx', tab],
    enabled: isPharmacist,
    refetchInterval: 5000,
    queryFn: () =>
      api.get<{ items: Entry[] }>(
        '/api/v1/hub/prescriptions?status=' + (tab === 'need' ? 'needs_info' : tab),
      ),
  });
  const rows = (queue.data?.items ?? []).map((r) => ({
    id: r.id,
    confidence: Math.round(100 * r.lowest_confidence),
    patient: r.customer_masked_phone,
    meds: r.lines,
    ago: new Date(r.uploaded_at).toLocaleTimeString(),
    blocked: r.has_blocked,
  }));
  const wide = layout.wide && isPharmacist;
  const [showApproved, setShowApproved] = useState(false);
  const waiting = useQuery({ queryKey: ['rx', 'waiting'], enabled: wide, refetchInterval: 5000, queryFn: () => list('waiting') });
  const asked = useQuery({ queryKey: ['rx', 'need'], enabled: wide, refetchInterval: 15000, queryFn: () => list('needs_info') });
  const approved = useQuery({ queryKey: ['rx', 'approved'], enabled: wide, refetchInterval: 15000, queryFn: () => list('approved') });
  const first = waiting.data?.items[0];
  const detail = useQuery({
    queryKey: ['review', first?.id],
    enabled: wide && !!first,
    queryFn: () => api.get<{ image_url: string; mime: string }>('/api/v1/hub/prescriptions/' + first!.id),
  });
  const onTab = (k: HubTab) => {
    if (k === 'rx') return;
    router.replace(k === 'stock' ? '/inventory' : '/orders');
  };

  if (wide) {
    const items = waiting.data?.items ?? [];
    const pct = (r: Entry) => Math.round(100 * r.lowest_confidence);
    const phone = (r: Entry) => `Phone ends ${r.customer_masked_phone.slice(-4)}`;
    const image = detail.data && !detail.data.mime.includes('pdf') ? detail.data.image_url : null;
    const open = (rxId: string) => () => router.push(`/prescriptions/${rxId}`);
    return (
      <View style={layout.page}>
        <SafeAreaView style={{ flex: 1 }} edges={['top']}>
          <HubRxQueue
            photo={
              image ? (
                <Image accessibilityLabel="Prescription to check first" source={{ uri: image.startsWith('/') ? apiBaseUrl + image : image }} resizeMode="cover" style={{ width: '100%', height: 512 }} />
              ) : (
                <View style={{ flex: 1, justifyContent: 'center', padding: 24, backgroundColor: h.bgScreen }}>
                  <HubEmptyState
                    scene="strip"
                    title={waiting.error ? 'Could not load the queue' : waiting.isLoading ? 'Loading\u2026' : first ? 'Open it to see the file' : 'Nothing to check'}
                    body={waiting.error ? waiting.error.message : 'New uploads show here, lowest certainty first.'}
                  />
                </View>
              )
            }
            first={first ? {
              code: rxCode(first.id),
              sub: `${phone(first)}.${first.order_id ? ` Order ${shortOrderId(first.order_id)},` : ''} sent ${clock(first.uploaded_at)}.`,
              sure: `${pct(first)}% sure`, rest: `on its weakest of ${first.lines} lines.`,
              onCheck: open(first.id),
            } : undefined}
            title={`${items.length} to check`}
            who={name}
            rows={(showApproved ? approved.data?.items ?? [] : items.slice(1)).map((r) => ({
              id: rxCode(r.id),
              sub: `${phone(r)}, sent ${clock(r.uploaded_at)}`,
              thumb: <Ionicons name="document-text-outline" size={40} color={h.slate} />,
              confidence: pct(r),
              blocked: r.has_blocked,
              onOpen: showApproved ? undefined : open(r.id),
            }))}
            waiting={(asked.data?.items ?? []).map((r) => ({ id: rxCode(r.id), note: `Asked for more, sent ${clock(r.uploaded_at)}`, onOpen: open(r.id) }))}
            done={{
              count: approved.data?.items.length ?? 0, line: 'approved\nby this hub',
              action: showApproved ? 'Back to the queue' : 'See the approved list',
              onPress: () => setShowApproved(!showApproved),
            }}
          />
        </SafeAreaView>
        <HubTabBar active="rx" onPress={onTab} badges={{ rx: items.length }} isPharmacist={isPharmacist} />
      </View>
    );
  }

  return (
    <View style={layout.page}>
      <SafeAreaView edges={['top']} style={{ backgroundColor: h.bgScreen }}>
        <View style={{ paddingHorizontal: 16, paddingTop: 8, gap: 12 }}>
          <View>
            <Text
              style={{
                fontSize: 24,
                fontWeight: '800',
                color: h.ink,
                fontFamily: theme.fonts.heading,
              }}
            >
              Prescriptions
            </Text>
            <Text style={{ fontSize: 14, color: h.slate }}>{name}</Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {TABS.map((t) => (
              <StatusCounter
                key={t.key}
                label={t.label}
                value={tab === t.key ? rows.length : 0}
                selected={tab === t.key}
                onPress={() => setTab(t.key)}
              />
            ))}
          </View>
          <Text style={{ fontSize: 14, color: h.slate }}>
            Lowest confidence first. Nothing is packed until you approve.
          </Text>
        </View>
      </SafeAreaView>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingTop: 12,
          paddingBottom: 24,
          gap: 12,
        }}
      >
        {!isPharmacist && <Text>Pharmacist access required</Text>}
        {queue.error && <Text>{queue.error.message}</Text>}
        {queue.isSuccess && !rows.length && <HubEmptyState scene="strip" title="No prescriptions in this queue" body="New uploads show here, lowest confidence first." />}
        {rows.map((rx) => {
          const tag = confTag(rx.confidence);
          return (
            <Animated.View
              key={rx.id}
              layout={reduced ? undefined : LinearTransition.duration(250)}
              entering={reduced ? undefined : FadeInDown.duration(250)}
              exiting={reduced ? undefined : FadeOut.duration(250)}
            >
              <Pressable
                disabled={tab !== 'waiting'}
                onPress={() => router.push(`/prescriptions/${rx.id}`)}
                style={{
                  flexDirection: 'row',
                  gap: 12,
                  borderRadius: 16,
                  borderWidth: rx.confidence < 60 ? 3 : 2,
                  borderColor: rx.confidence < 60 ? h.skyStrong : h.lineStrong,
                  backgroundColor: h.bgCard,
                  padding: 12,
                  opacity: rx.blocked ? 0.85 : 1,
                  alignItems: 'center',
                }}
              >
                <View
                  style={{
                    width: 52,
                    height: 68,
                    borderRadius: 12,
                    backgroundColor: '#D6CFC2',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Ionicons name="document-text-outline" size={24} color={h.slate} />
                </View>
                <View style={{ flex: 1, gap: 3 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                    <Text style={{ fontSize: 18, fontWeight: '700', color: h.ink }}>{rx.id}</Text>
                    <View
                      style={{
                        backgroundColor: tag.bg,
                        borderRadius: 14,
                        paddingHorizontal: 10,
                        paddingVertical: 2,
                      }}
                    >
                      <Text style={{ fontSize: 14, fontWeight: '800', color: tag.fg }}>
                        {rx.confidence}%
                      </Text>
                    </View>
                  </View>
                  <Text style={{ fontSize: 14, color: h.slate }}>
                    {rx.patient} · {rx.ago} · {rx.meds} medicines
                  </Text>
                  {rx.blocked ? (
                    <View
                      style={{
                        alignSelf: 'flex-start',
                        backgroundColor: h.roseTint,
                        borderRadius: 13,
                        paddingHorizontal: 9,
                        paddingVertical: 2,
                        marginTop: 2,
                      }}
                    >
                      <Text style={{ fontSize: 12, fontWeight: '700', color: h.rose }}>
                        ⛔ Schedule X – blocked
                      </Text>
                    </View>
                  ) : null}
                </View>
                {!rx.blocked ? <Ionicons name="chevron-forward" size={20} color={h.slate} /> : null}
              </Pressable>
            </Animated.View>
          );
        })}
      </ScrollView>

      <HubTabBar
        active="rx"
        onPress={onTab}
        badges={{ stock: 0, rx: rows.length }}
        isPharmacist={isPharmacist}
      />
    </View>
  );
}
