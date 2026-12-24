import { preview } from '../visual/seed';
import { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { theme, haptics } from '@skydrop/ui-native';
import { HubButton, HubTabBar, HubActionSheet, useHubLayout, type HubTab } from '../components/hub';
import { useHubStore } from '../lib/store';
import { HubStock } from '../components/design/RH08';
import { PhoneStock } from '../components/design/RH14';
import { ProductArt } from '../components/design/ProductArt';

const h = theme.hub;

// HM-06 Stock. Sample ("Simulated") data — the stock/forecast API is Sprint 4.
type Risk = 'out' | 'low' | 'ok';
interface StockItem {
  id: string; name: string; shelf: string; left: number; lastsDays: number;
  aiRestock: number; aiBy: string; risk: Risk; reserved: number;
  unit: string; week: number; spare: number;
}
const DATA: StockItem[] = [
  { id: 'prd_para', name: 'Paracetamol 650 mg', shelf: 'A3', left: 4, lastsDays: 0.5, aiRestock: 60, aiBy: 'today', risk: 'out', reserved: 1, unit: 'strips', week: 52, spare: 10 },
  { id: 'prd_ors', name: 'ORS sachet', shelf: 'B1', left: 9, lastsDays: 1.3, aiRestock: 45, aiBy: 'today', risk: 'out', reserved: 0, unit: 'sachets', week: 45, spare: 8 },
  { id: 'prd_cet', name: 'Cetirizine 10 mg', shelf: 'A5', left: 14, lastsDays: 2.8, aiRestock: 30, aiBy: 'Wed', risk: 'low', reserved: 0, unit: 'strips', week: 36, spare: 6 },
  { id: 'prd_ins', name: 'Insulin pen needles', shelf: 'F2', left: 11, lastsDays: 4.3, aiRestock: 10, aiBy: 'Thu', risk: 'low', reserved: 2, unit: 'boxes', week: 18, spare: 3 },
  { id: 'prd_amlo', name: 'Amlodipine 5 mg (generic)', shelf: 'C4', left: 40, lastsDays: 13, aiRestock: 0, aiBy: '', risk: 'ok', reserved: 2, unit: 'strips', week: 18, spare: 4 },
  { id: 'prd_strip', name: 'Glucometer strips × 25', shelf: 'D2', left: 22, lastsDays: 17, aiRestock: 0, aiBy: '', risk: 'ok', reserved: 0, unit: 'boxes', week: 8, spare: 2 },
];

const REASONS = [
  { key: 'received', title: 'Stock received', sub: 'Delivery from supplier or another hub' },
  { key: 'count', title: 'Stock count', sub: 'Counted the shelf, fixing the number' },
  { key: 'damaged', title: 'Damaged or expired', sub: 'Removed from the shelf' },
] as const;

export default function Inventory() {
  const layout = useHubLayout();
  const router = useRouter();
  const isPharmacist = useHubStore((s) => s.user?.is_pharmacist ?? false);
  const [filter, setFilter] = useState<'low' | 'all'>('all');
  const [q, setQ] = useState('');
  const [selected, setSelected] = useState<Set<string>>(new Set(['prd_para', 'prd_ors', 'prd_cet']));
  const [editing, setEditing] = useState<StockItem | null>(preview('HM-06--edit','S4x-02') ? DATA[0] : null);

  const [stock, setStock] = useState(DATA);
  const items = useMemo(() => {
    let list = filter === 'low' ? stock.filter((d) => d.risk !== 'ok') : stock;
    if (q.trim()) {
      const n = q.trim().toLowerCase();
      list = list.filter((d) => d.name.toLowerCase().includes(n) || d.shelf.toLowerCase().includes(n));
    }
    return list;
  }, [filter, q, stock]);

  const toggle = (id: string) => {
    haptics.light();
    setSelected((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  };

  const [focus, setFocus] = useState('prd_para');
  const [searching, setSearching] = useState(false);

  const onTab = (k: HubTab) => {
    if (k === 'stock') return;
    router.replace(k === 'rx' ? '/prescriptions' : '/orders');
  };

  const sheet = (
    <UpdateStockSheet key={editing?.id} item={editing} onClose={() => setEditing(null)} onSave={(id, left) => {
      setStock(current => current.map(item => item.id === id ? {...item, left} : item));
      setEditing(null);
    }} />
  );

  // Delivery takes two days; the sales and forecast are sample data until the stock API lands.
  const day = (n: number) => new Date(Date.now() + n * 86400000).toLocaleDateString('en-GB', { weekday: 'short', timeZone: 'Asia/Kolkata' });
  const out = (d: number) => `Runs out ${d < 1 ? 'today' : day(Math.floor(d))}`;
  const why = stock.find((d) => d.id === focus);
  const missing = why ? Math.max(0, why.week + why.spare - why.left) : 0;
  const rows = items.map((d) => ({ id: d.id, name: d.name, detail: `${d.left} free, shelf ${d.shelf}`, unit: d.unit, lasts: d.lastsDays, runsOut: out(d.lastsDays), restock: d.aiRestock, checked: selected.has(d.id) }));
  const openRequests = () => router.push({ pathname: '/restock', params: { tab: 'list' } });
  const order = () => router.push({ pathname: '/restock', params: { ids: [...selected].join(',') } });
  const foot = 'Forecast from simulated sales, updated 02:04.';

  if (layout.wide) {
    return (
      <View style={layout.page}>
        <SafeAreaView style={{ flex: 1 }} edges={['top']}>
          <HubStock
            rows={rows}
            query={q} onQuery={setQ}
            lowOnly={filter === 'low'} onLowOnly={() => setFilter(filter === 'low' ? 'all' : 'low')}
            requests={2} onRequests={openRequests}
            onExpiry={() => router.push('/expiry')}
            deliveryDays={2} delivery={`${day(2)} delivery`} weekEnd={day(7)}
            onToggle={toggle} onFocus={setFocus}
            foot={foot}
            onOrder={order}
            onClear={() => setSelected(new Set())}
            why={why && why.aiRestock ? {
              qty: why.aiRestock, unit: why.unit, item: `${why.name}, shelf ${why.shelf}`, week: why.week, spare: why.spare, free: why.left, missing, pack: 5,
              note: why.lastsDays < 2 ? `Shelf ${why.shelf} ${out(why.lastsDays).toLowerCase()}. The next delivery is ${day(2)}, so there is a gap.` : `Shelf ${why.shelf} has about ${why.lastsDays} days left.`,
            } : undefined}
            onFix={() => why && setEditing(why)}
          />
        </SafeAreaView>
        <HubTabBar active="stock" onPress={onTab} badges={{ stock: 4, rx: 3 }} isPharmacist={isPharmacist} />
        {sheet}
      </View>
    );
  }

  return (
    <View style={layout.page}>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <PhoneStock
          hero={why && why.aiRestock && !searching ? {
            headline: out(why.lastsDays), urgent: why.lastsDays < 2, name: why.name, free: `${why.left} free on shelf ${why.shelf}`,
            qty: why.aiRestock, unit: why.unit, inOrder: selected.has(why.id), onToggle: () => toggle(why.id),
            why: `${why.week} sell in a week, ${why.spare} to spare, ${why.left} here.\nThat is ${missing}, and packs hold 5.`,
            delivery: `${day(2)} is the next delivery.`, onFix: () => setEditing(why), art: <ProductArt name={why.name} size={120} />,
          } : undefined}
          rows={rows.filter((r) => searching || r.id !== focus || !r.restock).map((r) => ({ ...r, runsOut: r.runsOut.replace('Runs out ', '') }))}
          deliveryDays={2}
          search={searching ? { query: q, onQuery: setQ } : undefined}
          onSearch={() => { setSearching(!searching); setQ(''); }}
          requests={{ label: 'Requests 2', onPress: openRequests }}
          onToggle={toggle}
          onFocus={(id) => { setFocus(id); setSearching(false); setQ(''); const d = stock.find((x) => x.id === id); if (d && !d.aiRestock) setEditing(d); }}
          extra={
            <View style={{ padding: 16, gap: 8 }}>
              {!rows.length && <Text style={{ fontSize: 17, color: h.ink }}>Nothing matches that name or shelf.</Text>}
              <Text style={{ fontSize: 15, color: h.slate }}>{foot}</Text>
              <HubButton label="Expiry dates" variant="outline" onPress={() => router.push('/expiry')} />
            </View>
          }
          order={{ label: `Check the order, ${selected.size} ${selected.size === 1 ? 'item' : 'items'}`, disabled: !selected.size, onPress: order }}
        />
      </SafeAreaView>
      <HubTabBar active="stock" onPress={onTab} badges={{ stock: 4, rx: 3 }} isPharmacist={isPharmacist} />
      {sheet}
    </View>
  );
}

function UpdateStockSheet({ item, onClose, onSave }: { item: StockItem | null; onClose: () => void; onSave: (id: string, left: number) => void }) {
  const [qty, setQty] = useState<number>();
  const [reason, setReason] = useState<string>('received');
  // Reset the editable quantity whenever a new item opens.
  const baseQty = item ? item.left + item.aiRestock : 0;
  const shown = qty ?? baseQty;
  const change = item ? shown - item.left : 0;

  if (!item) return null;
  return (
    <HubActionSheet onClose={onClose}>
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
            <Pressable key={r.key} accessibilityRole="radio" accessibilityState={{checked: on}} onPress={() => setReason(r.key)} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 14, borderWidth: on ? 3 : 2, borderColor: on ? h.skyStrong : h.lineStrong, backgroundColor: on ? h.skyTint : '#FFFFFF', paddingVertical: 8, paddingHorizontal: 12 }}>
              <Ionicons name={on ? 'radio-button-on' : 'radio-button-off'} color={on ? h.skyStrong : h.slate} size={22} />
              <View style={{flex:1}}><Text style={{ fontSize: 16, fontWeight: '700', color: h.ink }}>{r.title}</Text>
              <Text style={{ fontSize: 13, color: h.slate }}>{r.sub}</Text></View>
            </Pressable>
          );
        })}

        <View style={{ flexDirection: 'row', gap: 10, marginTop: 4 }}>
          <View style={{ width: 117 }}><HubButton label="Cancel" variant="outline" xl onPress={onClose} /></View>
          <View style={{ flex: 1 }}><HubButton label={`Save · ${shown} on shelf`} variant="primary" xl onPress={() => onSave(item.id, shown)} /></View>
        </View>
    </HubActionSheet>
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
