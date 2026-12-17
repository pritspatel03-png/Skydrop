import { useState } from 'react';
import { ScrollView, Text, View, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { theme, haptics, SlideBanner } from '@skydrop/ui-native';
import { HubButton, HubTabBar, HubScreenTopBar, type HubTab } from '../components/hub';
import { useHubStore } from '../lib/store';

const h = theme.hub;

// HM-07 Restock. Sample ("Simulated") data — the restock API is Sprint 4.
interface Line { id: string; name: string; by: string; note: string; qty: number }
const SUGGESTED: Line[] = [
  { id: 'prd_para', name: 'Paracetamol 650 mg', by: 'by today', note: 'Needs ~62 in 7 days · only 3 free · runs out today', qty: 60 },
  { id: 'prd_ors', name: 'ORS sachet', by: 'by today', note: 'Needs ~48 in 7 days · lasts 1.3 days (monsoon)', qty: 45 },
  { id: 'prd_cet', name: 'Cetirizine 10 mg', by: 'by Wed', note: 'Needs ~35 in 7 days · lasts 2.8 days', qty: 30 },
];

type Status = 'submitted' | 'approved' | 'received';
interface Request { id: string; status: Status; when: string; who: string; items: string; added?: string }
const REQUESTS: Request[] = [
  { id: 'RR-0042', status: 'submitted', when: 'Today 10:36', who: 'Priya', items: 'Paracetamol 60 · ORS 45 · Cetirizine 30' },
  { id: 'RR-0039', status: 'approved', when: 'Yesterday 18:10', who: 'Priya', items: 'Glucometer strips 20 · Amlodipine 40' },
  { id: 'RR-0035', status: 'received', when: 'Mon 11:02', who: 'Rakesh', items: 'Insulin pen needles 20', added: '+20 added' },
];
const BADGE: Record<Status, { label: string; fg: string; bg: string }> = {
  submitted: { label: 'Submitted', fg: h.skyStrong, bg: h.skyTint },
  approved: { label: 'Approved', fg: h.droneText, bg: h.droneTint },
  received: { label: 'Received', fg: h.leaf, bg: h.leafTint },
};

export default function Restock() {
  const router = useRouter();
  const isPharmacist = useHubStore((s) => s.user?.is_pharmacist ?? false);
  const [tab, setTab] = useState<'new' | 'list'>('new');
  const [qty, setQty] = useState<Record<string, number>>(Object.fromEntries(SUGGESTED.map((l) => [l.id, l.qty])));
  const [sentId, setSentId] = useState<string | null>(null);

  const lines = SUGGESTED.map((l) => ({ ...l, qty: qty[l.id] }));
  const totalUnits = lines.reduce((s, l) => s + l.qty, 0);
  const bump = (id: string, d: number) => { haptics.light(); setQty((q) => ({ ...q, [id]: Math.max(0, (q[id] ?? 0) + d) })); };

  const onTab = (k: HubTab) => {
    if (k === 'stock') { router.replace('/inventory'); return; }
    router.replace(k === 'rx' ? '/prescriptions' : '/orders');
  };

  return (
    <View style={{ flex: 1, backgroundColor: h.bgScreen }}>
      <HubScreenTopBar
        title={tab === 'new' ? 'Restock request' : 'Restock requests'}
        sub={tab === 'new' ? `${lines.length} items · ${totalUnits} units` : 'Navrangpura'}
        onBack={() => router.replace('/inventory')}
      />

      <View style={{ flexDirection: 'row', gap: 8, paddingHorizontal: 16, paddingBottom: 8 }}>
        <Seg label="New request" on={tab === 'new'} onPress={() => setTab('new')} />
        <Seg label="Requests" on={tab === 'list'} onPress={() => setTab('list')} />
      </View>

      {tab === 'new' ? (
        <>
          <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 4, paddingBottom: 24, gap: 16 }}>
            <View style={{ backgroundColor: h.droneTint, borderRadius: 14, padding: 14 }}>
              <Text style={{ fontSize: 15, color: h.droneText, fontWeight: '600' }}>✦ Suggested from the 7-day forecast, safety stock and 2-day supplier time. Packs of 5. You can change it.</Text>
            </View>
            {lines.map((l) => (
              <View key={l.id} style={{ borderRadius: 16, borderWidth: 2, borderColor: h.lineStrong, backgroundColor: h.bgCard, padding: 14, gap: 10 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Text style={{ fontSize: 17, fontWeight: '700', color: h.ink }}>{l.name}</Text>
                  <Text style={{ fontSize: 14, color: h.slate }}>{l.by}</Text>
                </View>
                <Text style={{ fontSize: 14, color: h.slate }}>{l.note}</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', borderRadius: 16, borderWidth: 2, borderColor: h.lineStrong, overflow: 'hidden' }}>
                  <Pressable onPress={() => bump(l.id, -5)} style={{ width: 72, height: 60, backgroundColor: h.bgSand, alignItems: 'center', justifyContent: 'center' }}><Text style={{ fontSize: 28, fontWeight: '700' }}>−</Text></Pressable>
                  <Text style={{ flex: 1, textAlign: 'center', fontSize: 24, fontWeight: '800', color: h.ink, fontFamily: theme.fonts.heading }}>{l.qty}</Text>
                  <Pressable onPress={() => bump(l.id, 5)} style={{ width: 72, height: 60, backgroundColor: h.bgSand, alignItems: 'center', justifyContent: 'center' }}><Text style={{ fontSize: 28, fontWeight: '700' }}>+</Text></Pressable>
                </View>
              </View>
            ))}
          </ScrollView>
          <View style={{ flexDirection: 'row', gap: 10, paddingHorizontal: 16, paddingTop: 12, paddingBottom: 8, borderTopWidth: 1, borderColor: h.lineStrong }}>
            <View style={{ width: 130 }}><HubButton label="Cancel" variant="outline" xl onPress={() => router.replace('/inventory')} /></View>
            <View style={{ flex: 1 }}><HubButton label="Send request" variant="primary" xl onPress={() => { haptics.success(); setSentId('RR-0043'); setTab('list'); }} /></View>
          </View>
        </>
      ) : (
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 4, paddingBottom: 24, gap: 12 }}>
          {sentId ? (
            <SlideBanner from="top">
              <View style={{ backgroundColor: h.leafTint, borderRadius: 12, paddingVertical: 10, paddingHorizontal: 14 }}>
                <Text style={{ fontSize: 15, fontWeight: '700', color: h.leaf }}>✓ {sentId} sent to the supplier desk</Text>
              </View>
            </SlideBanner>
          ) : null}
          {REQUESTS.map((r) => {
            const b = BADGE[r.status];
            return (
              <View key={r.id} style={{ borderRadius: 16, borderWidth: 2, borderColor: h.lineStrong, backgroundColor: h.bgCard, padding: 14, gap: 8 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <Text style={{ fontSize: 20, fontWeight: '700', color: h.ink }}>{r.id}</Text>
                  <View style={{ backgroundColor: b.bg, borderRadius: 12, paddingHorizontal: 9, paddingVertical: 2 }}><Text style={{ fontSize: 13, fontWeight: '700', color: b.fg }}>{b.label}</Text></View>
                </View>
                <Text style={{ fontSize: 14, color: h.slate }}>{r.when} · {r.who}</Text>
                <Text style={{ fontSize: 15, color: h.ink }}>
                  {r.items}{r.added ? <Text style={{ color: h.leaf, fontWeight: '700' }}> · {r.added}</Text> : null}
                </Text>
                {r.status === 'submitted' ? <HubButton label="Cancel request" variant="outline" onPress={() => {}} /> : null}
                {r.status === 'approved' ? <HubButton label="Mark received" variant="primary" onPress={() => {}} /> : null}
              </View>
            );
          })}
        </ScrollView>
      )}

      {tab === 'list' ? (
        <View style={{ marginHorizontal: 16, marginBottom: 8, backgroundColor: h.ink, borderRadius: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 12, paddingHorizontal: 14 }}>
          <Text style={{ fontSize: 15, fontWeight: '700', color: '#FFFFFF' }}>⚠ Low stock: Insulin pen needles</Text>
          <Pressable onPress={() => router.replace('/inventory')}><Text style={{ fontSize: 15, fontWeight: '700', color: h.marigold }}>View</Text></Pressable>
        </View>
      ) : null}

      <HubTabBar active="stock" onPress={onTab} badges={{ stock: 4, rx: 3 }} isPharmacist={isPharmacist} />
    </View>
  );
}

function Seg({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={{ flex: 1, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? h.ink : h.bgCard, borderWidth: 2, borderColor: on ? h.ink : h.lineStrong }}>
      <Text style={{ fontSize: 14, fontWeight: '700', color: on ? '#FFFFFF' : h.ink }}>{label}</Text>
    </Pressable>
  );
}
