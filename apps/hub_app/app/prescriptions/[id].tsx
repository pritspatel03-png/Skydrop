import { useState } from 'react';
import { ScrollView, Text, View, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { theme, Pulse, haptics } from '@skydrop/ui-native';
import { HubButton, HubScreenTopBar, HubTabBar, type HubTab } from '../../components/hub';
import { useHubStore } from '../../lib/store';
import { confTag } from './index';

const h = theme.hub;

// HM-08 Rx review. Sample ("Simulated") data. A pharmacist must approve — AI never does.
interface Med { conf: number; read: string; name: string; qty: number; generic?: string }
const MEDS: Med[] = [
  { conf: 52, read: 'Syp Ascoril LS 100ml 2tsp TDS x5d', name: 'Ascoril LS syrup 100 ml', qty: 1 },
  { conf: 94, read: 'Tab Telmisartan 40mg 1-0-0 x30d', name: 'Telmisartan 40 mg tablet', qty: 30, generic: 'save 78%' },
  { conf: 91, read: 'Tab Paracetamol 650mg 1-1-1 x3d SOS', name: 'Paracetamol 650 mg tablet', qty: 10 },
  { conf: 88, read: 'Tab Pantoprazole 40mg 1-0-0 x14d', name: 'Pantoprazole 40 mg tablet', qty: 14 },
];

export default function RxReview() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const isPharmacist = useHubStore((s) => s.user?.is_pharmacist ?? false);
  const [showPhoto, setShowPhoto] = useState(false);
  const [generic, setGeneric] = useState(true);

  const onTab = (k: HubTab) => {
    if (k === 'rx') { router.replace('/prescriptions'); return; }
    router.replace(k === 'stock' ? '/inventory' : '/orders');
  };

  return (
    <View style={{ flex: 1, backgroundColor: h.bgScreen }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
        <View style={{ flex: 1 }}>
          <HubScreenTopBar title={id ?? 'RX'} sub="Meena P. · SD-2431" onBack={() => router.back()} />
        </View>
        <Pressable onPress={() => setShowPhoto((v) => !v)} style={{ marginTop: 52, marginRight: 16, height: 44, paddingHorizontal: 12, borderRadius: 12, borderWidth: 2, borderColor: h.ink, alignItems: 'center', justifyContent: 'center', backgroundColor: h.bgCard }}>
          <Text style={{ fontSize: 14, fontWeight: '700', color: h.ink }}>{showPhoto ? 'Lines' : 'Photo'}</Text>
        </Pressable>
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 4, paddingBottom: 24, gap: 12 }}>
        {showPhoto ? (
          <View style={{ height: 320, borderRadius: 16, backgroundColor: '#D6CFC2', alignItems: 'center', justifyContent: 'flex-end', padding: 12 }}>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {['remove', 'add', 'refresh', 'expand'].map((ic) => (
                <View key={ic} style={{ width: 48, height: 48, borderRadius: 12, backgroundColor: 'rgba(14,27,44,0.85)', alignItems: 'center', justifyContent: 'center' }}>
                  <Ionicons name={ic as keyof typeof Ionicons.glyphMap} size={22} color="#FFFFFF" />
                </View>
              ))}
            </View>
          </View>
        ) : null}

        <Text style={{ fontSize: 17, fontWeight: '700', color: h.ink }}>AI read {MEDS.length} medicines</Text>

        {MEDS.map((m, i) => {
          const tag = confTag(m.conf);
          const low = m.conf < 60;
          const cardStyle = { borderRadius: 16, borderWidth: low ? 3 : 2, borderColor: low ? '#E0A33A' : h.lineStrong, backgroundColor: low ? '#FFF8EB' : h.bgCard, padding: 12, gap: 8 } as const;
          const body = (<>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={{ flex: 1, fontSize: 13, fontStyle: 'italic', color: h.slate }} numberOfLines={1}>Read: “{m.read}”</Text>
                <View style={{ backgroundColor: tag.bg, borderRadius: 14, paddingHorizontal: 10, paddingVertical: 2, marginLeft: 8 }}><Text style={{ fontSize: 14, fontWeight: '800', color: tag.fg }}>{m.conf}%</Text></View>
              </View>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <View style={{ flex: 1, height: 50, borderRadius: 12, backgroundColor: h.bgSand, borderWidth: low ? 2 : 0, borderColor: '#E0A33A', justifyContent: 'center', paddingHorizontal: 10 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Ionicons name="search" size={15} color={h.slate} />
                    <Text style={{ fontSize: 16, fontWeight: '700', color: h.ink }} numberOfLines={1}>{m.name}</Text>
                  </View>
                </View>
                <View style={{ width: 64, height: 50, borderRadius: 12, borderWidth: 2, borderColor: h.lineStrong, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ fontSize: 16, fontWeight: '700', color: h.ink }}>× {m.qty}</Text>
                </View>
              </View>
              {m.generic ? (
                <Pressable onPress={() => setGeneric((v) => !v)} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <View style={{ width: 40, height: 24, borderRadius: 12, backgroundColor: generic ? h.leaf : h.lineStrong, padding: 2, flexDirection: 'row', justifyContent: generic ? 'flex-end' : 'flex-start' }}>
                    <View style={{ width: 20, height: 20, borderRadius: 10, backgroundColor: '#FFFFFF' }} />
                  </View>
                  <Text style={{ fontSize: 14, color: h.ink }}>Offer generic · <Text style={{ fontWeight: '700', color: h.leaf }}>{m.generic}</Text></Text>
                </Pressable>
              ) : null}
            </>);
          return low
            ? <Pulse key={i} color="#E0A33A" count={2} style={cardStyle}>{body}</Pulse>
            : <View key={i} style={cardStyle}>{body}</View>;
        })}

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 4 }}>
          <Text style={{ fontSize: 14, fontWeight: '600', color: h.ink }}>Your reg. no.</Text>
          <View style={{ borderWidth: 2, borderColor: h.lineStrong, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8 }}>
            <Text style={{ fontSize: 14, fontWeight: '700', color: h.ink }}>G-12345</Text>
          </View>
        </View>
        {!isPharmacist ? (
          <Text style={{ fontSize: 13, color: h.rose, fontWeight: '600' }}>Only a pharmacist can approve prescription items.</Text>
        ) : null}
      </ScrollView>

      <View style={{ flexDirection: 'row', gap: 8, paddingHorizontal: 16, paddingTop: 10, paddingBottom: 8, borderTopWidth: 1, borderColor: h.lineCard }}>
        <View style={{ width: 102 }}><HubButton label="Need info" variant="outline" xl onPress={() => router.back()} /></View>
        <View style={{ width: 102 }}><HubButton label="Reject" variant="destructive" xl onPress={() => router.back()} /></View>
        <View style={{ flex: 1 }}>
          <HubButton label={`Approve ${MEDS.length}`} variant={isPharmacist ? 'primary' : 'disabled'} xl onPress={() => { if (isPharmacist) { haptics.success(); router.replace('/prescriptions'); } }} />
        </View>
      </View>

      <HubTabBar active="rx" onPress={onTab} badges={{ stock: 4, rx: 3 }} isPharmacist={isPharmacist} />
    </View>
  );
}
