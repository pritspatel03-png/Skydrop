import { useState } from 'react';
import { ScrollView, Text, View, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { theme } from '@skydrop/ui-native';
import { StatusCounter, HubTabBar, type HubTab } from '../../components/hub';
import { useHubStore } from '../../lib/store';

const h = theme.hub;

// HM-08 Prescription queue. Sample ("Simulated") data — the Rx API is Sprint 5.
interface Rx { id: string; confidence: number; patient: string; ago: string; meds: number; blocked?: boolean }
const QUEUE: Rx[] = [
  { id: 'RX-1042', confidence: 52, patient: 'Meena P.', ago: '2 min', meds: 4 },
  { id: 'RX-1041', confidence: 71, patient: 'Arjun K.', ago: '6 min', meds: 3 },
  { id: 'RX-1039', confidence: 93, patient: '••• 4410', ago: '11 min', meds: 2, blocked: true },
];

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
  const router = useRouter();
  const isPharmacist = useHubStore((s) => s.user?.is_pharmacist ?? false);
  const name = useHubStore((s) => s.user?.name) ?? 'Pharmacist';
  const [tab, setTab] = useState<string>('waiting');

  const onTab = (k: HubTab) => {
    if (k === 'rx') return;
    router.replace(k === 'stock' ? '/inventory' : '/orders');
  };

  return (
    <View style={{ flex: 1, backgroundColor: h.bgScreen }}>
      <SafeAreaView edges={['top']} style={{ backgroundColor: h.bgScreen }}>
        <View style={{ paddingHorizontal: 16, paddingTop: 8, gap: 12 }}>
          <View>
            <Text style={{ fontSize: 24, fontWeight: '800', color: h.ink, fontFamily: theme.fonts.heading }}>Prescriptions</Text>
            <Text style={{ fontSize: 14, color: h.slate }}>{name} · Reg. G-12345</Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {TABS.map((t) => <StatusCounter key={t.key} label={t.label} value={t.value} selected={tab === t.key} onPress={() => setTab(t.key)} />)}
          </View>
          <Text style={{ fontSize: 14, color: h.slate }}>Lowest confidence first. Nothing is packed until you approve.</Text>
        </View>
      </SafeAreaView>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: 24, gap: 12 }}>
        {QUEUE.map((rx) => {
          const tag = confTag(rx.confidence);
          return (
            <Pressable key={rx.id} disabled={rx.blocked} onPress={() => router.push(`/prescriptions/${rx.id}`)}
              style={{ flexDirection: 'row', gap: 12, borderRadius: 16, borderWidth: rx.confidence < 60 ? 3 : 2, borderColor: rx.confidence < 60 ? h.skyStrong : h.lineStrong, backgroundColor: h.bgCard, padding: 12, opacity: rx.blocked ? 0.85 : 1, alignItems: 'center' }}>
              <View style={{ width: 52, height: 68, borderRadius: 12, backgroundColor: '#D6CFC2', alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name="document-text-outline" size={24} color={h.slate} />
              </View>
              <View style={{ flex: 1, gap: 3 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <Text style={{ fontSize: 18, fontWeight: '700', color: h.ink }}>{rx.id}</Text>
                  <View style={{ backgroundColor: tag.bg, borderRadius: 14, paddingHorizontal: 10, paddingVertical: 2 }}><Text style={{ fontSize: 14, fontWeight: '800', color: tag.fg }}>{rx.confidence}%</Text></View>
                </View>
                <Text style={{ fontSize: 14, color: h.slate }}>{rx.patient} · {rx.ago} · {rx.meds} medicines</Text>
                {rx.blocked ? (
                  <View style={{ alignSelf: 'flex-start', backgroundColor: h.roseTint, borderRadius: 13, paddingHorizontal: 9, paddingVertical: 2, marginTop: 2 }}>
                    <Text style={{ fontSize: 12, fontWeight: '700', color: h.rose }}>⛔ Schedule X – blocked</Text>
                  </View>
                ) : null}
              </View>
              {!rx.blocked ? <Ionicons name="chevron-forward" size={20} color={h.slate} /> : null}
            </Pressable>
          );
        })}
      </ScrollView>

      <HubTabBar active="rx" onPress={onTab} badges={{ stock: 4, rx: 3 }} isPharmacist={isPharmacist} />
    </View>
  );
}
