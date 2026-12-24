import { preview } from '../visual/seed';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { theme, haptics, SlideBanner } from '@skydrop/ui-native';
import { HubButton, HubTabBar, HubActionSheet, useHubLayout, type HubTab } from '../components/hub';
import { useHubStore } from '../lib/store';
import { HubStock } from '../components/design/RH08';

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
  const layout = useHubLayout();
  const router = useRouter();
  const isPharmacist = useHubStore((s) => s.user?.is_pharmacist ?? false);
  const [choice, setFilter] = useState<'low' | 'all'>();
  const filter = choice ?? (layout.wide ? 'all' : 'low');
  const [q, setQ] = useState('');
  const [selected, setSelected] = useState<Set<string>>(new Set(['prd_para', 'prd_ors', 'prd_cet']));
  const [editing, setEditing] = useState<StockItem | null>(preview('HM-06--edit','S4x-02') ? DATA[0] : null);

  const [stock, setStock] = useState(DATA);
  const lowCount = stock.filter((d) => d.risk !== 'ok').length;
  const items = useMemo(() => {
    let list = filter === 'low' ? stock.filter((d) => d.risk !== 'ok') : stock;
    if (q.trim()) {
      const n = q.trim().toLowerCase();
      list = list.filter((d) => d.name.toLowerCase().includes(n) || d.shelf.toLowerCase().includes(n));
    }
    return list;
  }, [filter, q, stock]);

  const units = DATA.filter((d) => selected.has(d.id)).reduce((s, d) => s + d.aiRestock, 0);

  const toggle = (id: string) => {
    haptics.light();
    setSelected((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  };

  const [focus, setFocus] = useState('prd_para');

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

  if (layout.wide) {
    // Delivery takes two days; the sales and forecast are sample data until the stock API lands.
    const day = (n: number) => new Date(Date.now() + n * 86400000).toLocaleDateString('en-GB', { weekday: 'short', timeZone: 'Asia/Kolkata' });
    const out = (d: number) => `Runs out ${d < 1 ? 'today' : day(Math.floor(d))}`;
    const why = stock.find((d) => d.id === focus);
    const missing = why ? Math.max(0, why.week + why.spare - why.left) : 0;
    return (
      <View style={layout.page}>
        <SafeAreaView style={{ flex: 1 }} edges={['top']}>
          <HubStock
            rows={items.map((d) => ({ id: d.id, name: d.name, detail: `${d.left} free, shelf ${d.shelf}`, unit: d.unit, lasts: d.lastsDays, runsOut: out(d.lastsDays), restock: d.aiRestock, checked: selected.has(d.id) }))}
            query={q} onQuery={setQ}
            lowOnly={filter === 'low'} onLowOnly={() => setFilter(filter === 'low' ? 'all' : 'low')}
            requests={2} onRequests={() => router.push({ pathname: '/restock', params: { tab: 'list' } })}
            onExpiry={() => router.push('/expiry')}
            deliveryDays={2} delivery={`${day(2)} delivery`} weekEnd={day(7)}
            onToggle={toggle} onFocus={setFocus}
            foot="Forecast from simulated sales, updated 02:04."
            onOrder={() => router.push({ pathname: '/restock', params: { ids: [...selected].join(',') } })}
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
      <SafeAreaView edges={['top']} style={{ backgroundColor: h.bgScreen }}>
        <View style={{ paddingHorizontal: 16, paddingTop: 8, gap: 12 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Text style={{ fontSize: 24, fontWeight: '800', color: h.ink, fontFamily: theme.fonts.heading }}>{layout.wide ? 'Stock · Navrangpura Hub' : 'Stock'}</Text>
            <View style={{ backgroundColor: h.bgSand, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 }}>
              <Text style={{ fontSize: 11, fontWeight: '700', color: h.slate }}>Simulated</Text>
            </View>
          </View>
          <Text style={{ fontSize: 14, color: h.slate, marginTop: -6 }}>Navrangpura · forecast 02:04</Text>
          <View style={{ flexDirection: layout.wide ? 'row' : 'column', gap: 10 }}>
          <View style={{ flex: layout.wide ? 1 : undefined, height: 48, borderRadius: 14, backgroundColor: h.bgSand, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, gap: 8 }}>
            <Ionicons name="search" size={18} color={h.slate} />
            <TextInput value={q} onChangeText={setQ} placeholder="Search medicine or shelf" placeholderTextColor={h.slate} style={{ flex: 1, fontSize: 15, color: h.ink, padding: 0 }} />
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Chip label={`Low only · ${lowCount}`} on={filter === 'low'} onPress={() => setFilter('low')} />
            <Chip label={`All · ${DATA.length}`} on={filter === 'all'} onPress={() => setFilter('all')} />
            <Chip label="Expiry" on={false} onPress={() => router.push('/expiry')} />
            <Chip label="Requests (2)" on={false} onPress={() => router.push({ pathname: '/restock', params: { tab: 'list' } })} />
          </View>
          </View>
        </View>
      </SafeAreaView>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: 24, gap: layout.wide ? 0 : 12 }}>
        {layout.wide && <View style={{flexDirection: 'row', paddingLeft: 54, paddingRight: 68, paddingVertical: 10, gap: 12}}>
          {['Medicine', 'Available', 'Reserved', 'Lasts', 'Risk', 'Suggestion'].map((label, i) =>
            <Text key={label} style={{flex: i === 0 || i === 5 ? 2.5 : i === 4 ? 1.6 : 1, color: h.slate, fontFamily: theme.fonts.semibold, fontSize: 14}}>{label}</Text>)}
        </View>}
        {items.map((it) => {
          const on = selected.has(it.id);
          const tag = it.risk !== 'ok' ? RISK_TAG[it.risk] : null;
          if (layout.wide) {
            const cell = { flex: 1, fontFamily: theme.fonts.semibold, color: h.ink, fontSize: 15 };
            return (
              <View key={it.id} style={{flexDirection:'row', minHeight:76, alignItems:'center', gap:12, paddingHorizontal:12, backgroundColor:on?h.skyTint:h.bgCard, borderBottomColor:h.lineStrong,borderBottomWidth:1}}>
                <Pressable accessibilityRole="checkbox" accessibilityLabel={it.name} accessibilityState={{checked:on}} onPress={()=>toggle(it.id)} hitSlop={12}>
                  <Ionicons name={on?'checkbox':'square-outline'} size={30} color={on?h.skyStrong:h.slate}/>
                </Pressable>
                <View style={{flex:2.5}}><Text style={{fontFamily:theme.fonts.bold,color:h.ink,fontSize:16}}>{it.name}</Text><Text style={{color:h.slate}}>Shelf {it.shelf}</Text></View>
                <Text style={cell}>{it.left}</Text>
                <Text style={cell}>{it.reserved}</Text>
                <Text style={cell}>{it.lastsDays} d</Text>
                <View style={{flex:1.6}}><Text style={{alignSelf:'flex-start',borderRadius:14,backgroundColor:tag?.bg??h.leafTint,color:tag?.fg??h.leaf,paddingVertical:5,paddingHorizontal:8,fontFamily:theme.fonts.semibold}}>{tag?.label??'OK'}</Text></View>
                <Text style={{...cell,flex:2.5,color:h.droneText}}>{it.aiRestock ? `✦ AI: restock ${it.aiRestock} by ${it.aiBy}` : '—'}</Text>
                <Pressable accessibilityRole="button" accessibilityLabel={`Edit ${it.name}`} onPress={()=>setEditing(it)} style={{width:56,height:56,alignItems:'center',justifyContent:'center',borderRadius:14,backgroundColor:h.bgCard,borderWidth:1,borderColor:h.lineStrong}}><Ionicons name="pencil-outline" size={20} color={h.ink}/></Pressable>
              </View>
            );
          }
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
                <Text style={{ fontSize: 14, fontWeight: '600', color: h.droneText }}>{it.aiRestock ? `✦ AI: restock ${it.aiRestock} by ${it.aiBy}` : 'OK'}</Text>
              </Pressable>
            </View>
          );
        })}
      </ScrollView>

      {selected.size > 0 ? (
        <SlideBanner from="bottom" style={{ marginHorizontal: 16, marginBottom: 8 }}>
          <View style={{ backgroundColor: h.ink, borderRadius: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 10, paddingLeft: 14, paddingRight: 10 }}>
            <Text style={{ fontSize: 15, fontWeight: '600', color: '#FFFFFF' }}>{selected.size} selected · {units} units</Text>
            <Pressable onPress={() => router.push({ pathname: '/restock', params: { ids: [...selected].join(',') } })} style={{ backgroundColor: h.marigold, borderRadius: 16, paddingHorizontal: 14, height: 48, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontSize: 15, fontWeight: '700', color: h.ink }}>Add to request</Text>
            </Pressable>
          </View>
        </SlideBanner>
      ) : null}

      <HubTabBar active="stock" onPress={onTab} badges={{ stock: 4, rx: 3 }} isPharmacist={isPharmacist} />

      {sheet}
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
