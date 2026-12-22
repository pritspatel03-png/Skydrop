import Animated, { FadeInDown, FadeOut, LinearTransition } from 'react-native-reanimated';
import { useMotion } from '@skydrop/ui-native';
import { useState } from 'react';
import { ScrollView, Text, View, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { theme } from '@skydrop/ui-native';
import { StatusCounter, HubTabBar, HubEmptyState, useHubLayout, type HubTab } from '../../components/hub';
import { useHubStore } from '../../lib/store';

const h = theme.hub;

import { api } from '../../lib/api';
import { useQuery } from '@tanstack/react-query';

type Entry = {
  id: string;
  uploaded_at: string;
  customer_masked_phone: string;
  lines: number;
  lowest_confidence: number;
  has_blocked: boolean;
};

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
  const onTab = (k: HubTab) => {
    if (k === 'rx') return;
    router.replace(k === 'stock' ? '/inventory' : '/orders');
  };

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
