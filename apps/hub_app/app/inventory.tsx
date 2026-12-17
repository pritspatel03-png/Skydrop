import { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { theme, haptics, SlideBanner } from '@skydrop/ui-native';
import { HubButton, HubTabBar, type HubTab } from '../components/hub';
import { useHubStore } from '../lib/store';

const h = theme.hub;

// HM-06 Stock. Sample ("Simulated") data — the stock/forecast API is Sprint 4.
type Risk = 'out' | 'low' | 'ok';
interface StockItem {
  id: string; name: string; shelf: string; left: number; lastsDays: number;
  aiRestock: number; aiBy: string; risk: Risk; reserved: number;
}
const DATA: StockItem[] = [
  { id: 'prd_para', name: 'Paracetamol 650 mg', shelf: 'A3', left: 4, lastsDays: 0.5, aiRestock: 60, aiBy: 'today', risk: 'out', reserved: 1 },
  { id: 'prd_ors', name: 'ORS sachet', shelf: 'B1', left: 9, lastsDays: 1.3, aiRestock: 45, aiBy: 'today', risk: 'out', reserved: 0 },
  { id: 'prd_cet', name: 'Cetirizine 10 mg', shelf: 'A5', left: 14, lastsDays: 2.8, aiRestock: 30, aiBy: 'Wed', risk: 'low', reserved: 0 },
  { id: 'prd_ins', name: 'Insulin pen needles', shelf: 'F2', left: 11, lastsDays: 4.3, aiRestock: 10, aiBy: 'Thu', risk: 'low', reserved: 2 },
];

const RISK_TAG: Record<Exclude<Risk, 'ok'>, { label: string; fg: string; bg: string }> = {
  out: { label: 'Stock-out risk', fg: h.rose, bg: h.roseTint },
  low: { label: 'Low', fg: h.amber, bg: h.amberTint },
};

const REASONS = [
  { key: 'received', title: 'Stock received', sub: 'Delivery from supplier or another hub' },
  { key: 'count', title: 'Stock count', sub: 'Counted the shelf, fixing the number' },
  { key: 'damaged', title: 'Damaged or expired', sub: 'Removed from the shelf' },
] as const;

export default function Inventory() {
  const router = useRouter();
  const isPharmacist = useHubStore((s) => s.user?.is_pharmacist ?? false);
  const [filter, setFilter] = useState<'low' | 'all'>('low');
  const [q, setQ] = useState('');
  const [selected, setSelected] = useState<Set<string>>(new Set(['prd_para', 'prd_ors', 'prd_cet']));
  const [editing, setEditing] = useState<StockItem | null>(null);

  const lowCount = DATA.filter((d) => d.risk !== 'ok').length;
  const items = useMemo(() => {
    let list = filter === 'low' ? DATA.filter((d) => d.risk !== 'ok') : DATA;
    if (q.trim()) {
      const n = q.trim().toLowerCase();
      list = list.filter((d) => d.name.toLowerCase().includes(n) || d.shelf.toLowerCase().includes(n));
    }
    return list;
  }, [filter, q]);

  const units = DATA.filter((d) => selected.has(d.id)).reduce((s, d) => s + d.aiRestock, 0);

  const toggle = (id: string) => {
    haptics.light();
    setSelected((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  };

  const onTab = (k: HubTab) => {
    if (k === 'stock') return;
    router.replace(k === 'rx' ? '/prescriptions' : '/orders');
  };

  return (
    <View style={{ flex: 1, backgroundColor: h.bgScreen }}>
      <SafeAreaView edges={['top']} style={{ backgroundColor: h.bgScreen }}>
        <View style={{ paddingHorizontal: 16, paddingTop: 8, gap: 12 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Text style={{ fontSize: 24, fontWeight: '800', color: h.ink, fontFamily: theme.fonts.heading }}>Stock</Text>
            <View style={{ backgroundColor: h.bgSand, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 }}>
              <Text style={{ fontSize: 11, fontWeight: '700', color: h.slate }}>Simulated</Text>
            </View>
          </View>
          <Text style={{ fontSize: 14, color: h.slate, marginTop: -6 }}>Navrangpura · forecast 02:04</Text>
          <View style={{ height: 48, borderRadius: 14, backgroundColor: h.bgSand, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, gap: 8 }}>
            <Ionicons name="search" size={18} color={h.slate} />
            <TextInput value={q} onChangeText={setQ} placeholder="Search medicine or shelf" placeholderTextColor={h.slate} style={{ flex: 1, fontSize: 15, color: h.ink, padding: 0 }} />
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Chip label={`Low only · ${lowCount}`} on={filter === 'low'} onPress={() => setFilter('low')} />
            <Chip label="All · 122" on={filter === 'all'} onPress={() => setFilter('all')} />
            <Chip label="Requests (2)" on={false} onPress={() => router.push('/restock')} />
          </View>
        </View>
      </SafeAreaView>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: 24, gap: 12 }}>
        {items.map((it) => {
          const on = selected.has(it.id);
          const tag = it.risk !== 'ok' ? RISK_TAG[it.risk] : null;
          return (
            <View key={it.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 16, borderWidth: 2, borderColor: on ? h.skyStrong : h.lineStrong, backgroundColor: on ? h.skyTint : h.bgCard, padding: 12 }}>
              <Pressable onPress={() => toggle(it.id)} accessibilityRole="checkbox" accessibilityState={{ checked: on }} hitSlop={8}
                style={{ width: 28, height: 28, borderRadius: 8, borderWidth: 2, borderColor: on ? h.skyStrong : h.lineStrong, backgroundColor: on ? h.skyStrong : '#FFFFFF', alignItems: 'center', justifyContent: 'center' }}>
                {on ? <Ionicons name="checkmark" size={18} color="#FFFFFF" /> : null}
              </Pressable>
              <Pressable style={{ flex: 1, gap: 3 }} onPress={() => setEditing(it)}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Text style={{ fontSize: 17, fontWeight: '700', color: h.ink }}>{it.name}</Text>
                  {tag ? <View style={{ backgroundColor: tag.bg, borderRadius: 13, paddingHorizontal: 9, paddingVertical: 2 }}><Text style={{ fontSize: 13, fontWeight: '700', color: tag.fg }}>{tag.label}</Text></View> : null}
                </View>
                <Text style={{ fontSize: 14, color: h.slate }}>Shelf {it.shelf} · <Text style={{ fontWeight: '700', color: h.ink }}>{it.left} left</Text> · lasts {it.lastsDays} d</Text>
                <Text style={{ fontSize: 14, fontWeight: '600', color: h.droneText }}>✦ AI: restock {it.aiRestock} by {it.aiBy}</Text>
              </Pressable>
            </View>
          );
        })}
      </ScrollView>

      {selected.size > 0 ? (
        <SlideBanner from="bottom" style={{ marginHorizontal: 16, marginBottom: 8 }}>
          <View style={{ backgroundColor: h.ink, borderRadius: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 10, paddingLeft: 14, paddingRight: 10 }}>
            <Text style={{ fontSize: 15, fontWeight: '600', color: '#FFFFFF' }}>{selected.size} selected · {units} units</Text>
            <Pressable onPress={() => router.push('/restock')} style={{ backgroundColor: h.marigold, borderRadius: 16, paddingHorizontal: 14, height: 48, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontSize: 15, fontWeight: '700', color: h.ink }}>Add to request</Text>
            </Pressable>
          </View>
        </SlideBanner>
      ) : null}

      <HubTabBar active="stock" onPress={onTab} badges={{ stock: 4, rx: 3 }} isPharmacist={isPharmacist} />

      <UpdateStockSheet item={editing} onClose={() => setEditing(null)} />
    </View>
  );
}

function Chip({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={{ height: 36, borderRadius: 18, paddingHorizontal: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? h.ink : h.bgCard, borderWidth: 2, borderColor: on ? h.ink : h.lineStrong }}>
      <Text style={{ fontSize: 14, fontWeight: '700', color: on ? '#FFFFFF' : h.ink }}>{label}</Text>
    </Pressable>
  );
}

function UpdateStockSheet({ item, onClose }: { item: StockItem | null; onClose: () => void }) {
  const [qty, setQty] = useState(0);
  const [reason, setReason] = useState<string>('received');
  // Reset the editable quantity whenever a new item opens.
  const baseQty = item ? item.left + item.aiRestock : 0;
  const shown = item && qty === 0 ? baseQty : qty;
  const change = item ? shown - item.left : 0;

  if (!item) return null;
  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={{ flex: 1, backgroundColor: h.scrim }} onPress={onClose} />
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: '#FFFFFF', borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 16, paddingBottom: 28, gap: 14 }}>
        <View style={{ alignSelf: 'center', width: 40, height: 5, borderRadius: 3, backgroundColor: h.lineInput }} />
        <View>
          <Text style={{ fontSize: 22, fontWeight: '700', color: h.ink, fontFamily: theme.fonts.heading }}>Update stock</Text>
          <Text style={{ fontSize: 14, color: h.slate }}>{item.name} · Shelf {item.shelf}</Text>
        </View>

        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Tile label="Now" value={`${item.left}`} />
          <Tile label="Reserved" value={`${item.reserved}`} />
          <Tile label="Change" value={`${change >= 0 ? '+' : ''}${change}`} color={change >= 0 ? h.leaf : h.rose} />
        </View>

        <Text style={{ fontSize: 14, fontWeight: '700', color: h.ink }}>New quantity on shelf</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', borderRadius: 18, borderWidth: 2, borderColor: h.lineStrong, overflow: 'hidden' }}>
          <Pressable onPress={() => setQty(Math.max(0, shown - 1))} style={{ width: 80, height: 68, backgroundColor: h.bgSand, alignItems: 'center', justifyContent: 'center' }}><Text style={{ fontSize: 30, fontWeight: '700' }}>−</Text></Pressable>
          <Text style={{ flex: 1, textAlign: 'center', fontSize: 36, fontWeight: '800', color: h.ink, fontFamily: theme.fonts.heading }}>{shown}</Text>
          <Pressable onPress={() => setQty(shown + 1)} style={{ width: 80, height: 68, backgroundColor: h.bgSand, alignItems: 'center', justifyContent: 'center' }}><Text style={{ fontSize: 30, fontWeight: '700' }}>+</Text></Pressable>
        </View>

        <Text style={{ fontSize: 14, fontWeight: '700', color: h.ink }}>Reason</Text>
        {REASONS.map((r) => {
          const on = reason === r.key;
          return (
            <Pressable key={r.key} onPress={() => setReason(r.key)} style={{ borderRadius: 14, borderWidth: on ? 3 : 2, borderColor: on ? h.skyStrong : h.lineStrong, backgroundColor: on ? h.skyTint : '#FFFFFF', paddingVertical: 8, paddingHorizontal: 12 }}>
              <Text style={{ fontSize: 16, fontWeight: '700', color: h.ink }}>{r.title}</Text>
              <Text style={{ fontSize: 13, color: h.slate }}>{r.sub}</Text>
            </Pressable>
          );
        })}

        <View style={{ flexDirection: 'row', gap: 10, marginTop: 4 }}>
          <View style={{ width: 117 }}><HubButton label="Cancel" variant="outline" xl onPress={() => { setQty(0); onClose(); }} /></View>
          <View style={{ flex: 1 }}><HubButton label={`Save · ${shown} on shelf`} variant="primary" xl onPress={() => { setQty(0); onClose(); }} /></View>
        </View>
      </View>
    </Modal>
  );
}

function Tile({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <View style={{ flex: 1, backgroundColor: h.bgScreen, borderRadius: 12, paddingVertical: 8, paddingHorizontal: 10 }}>
      <Text style={{ fontSize: 12, color: h.slate }}>{label}</Text>
      <Text style={{ fontSize: 20, fontWeight: '700', color: color ?? h.ink }}>{value}</Text>
    </View>
  );
}
