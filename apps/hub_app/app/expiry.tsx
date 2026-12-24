// S7-FE-04 · S7x-07 (tablet) / S7x-08 (phone): what will expire and what to do. Motion S7-M12.
import { useEffect, useRef, useState } from 'react';
import { Modal, Pressable, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useReducedMotion } from 'react-native-reanimated';
import { ApiError } from '@skydrop/shared';
import { theme, haptics } from '@skydrop/ui-native';
import { HubEmptyState, HubTabBar, useHubLayout, type HubTab } from '../components/hub';
import { BatchSheet, ExpiryBoard, ExpiryPhone, type ExpiryRow } from '../components/design/S7x07';
import { api } from '../lib/api';
import { useHubStore } from '../lib/store';

const h = theme.hub;
type Kind = 'MOVE_TO_HUB' | 'DISCOUNT' | 'RETURN_TO_DISTRIBUTOR';
type Alert = {
  batch_id: string; name: string; batch_no: string; qty: number; expiry_date: string; days_left: number;
  suggestion: Kind; target_hub_name: string | null; discount_pct: number | null; discounted: boolean; value_paise: number;
};
type Alerts = { items: Alert[]; waste_avoided_paise_month: number };
const SECTIONS: { kind: Kind; title: string; rule: string }[] = [
  { kind: 'RETURN_TO_DISTRIBUTOR', title: 'Return', rule: 'under 15 days' },
  { kind: 'DISCOUNT', title: 'Discount', rule: 'under 30 days' },
  { kind: 'MOVE_TO_HUB', title: 'Move', rule: 'if another hub sells it faster' },
];

const rupees = (paise: number) => '₹' + Math.round(paise / 100).toLocaleString('en-IN');
const shortDate = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
const text = (size: number, color: string = h.ink, font: string = theme.fonts.regular) => ({ fontSize: size, color, fontFamily: font });

/** The counter climbs to its new value (600 ms); with reduce motion it just changes. */
function useCountUp(target: number) {
  const reduced = useReducedMotion();
  const [shown, setShown] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    if (reduced) { from.current = target; setShown(target); return; }
    const start = Date.now();
    const origin = from.current;
    let frame = 0;
    const step = () => {
      const t = Math.min(1, (Date.now() - start) / 600);
      from.current = origin + (target - origin) * t;
      setShown(from.current);
      if (t < 1) frame = requestAnimationFrame(step);
    };
    step();
    return () => cancelAnimationFrame(frame);
  }, [target, reduced]);
  return shown;
}

export default function Expiry() {
  const { wide, page } = useHubLayout();
  const router = useRouter();
  const client = useQueryClient();
  const isPharmacist = useHubStore((s) => s.user?.is_pharmacist ?? false);
  const [adding, setAdding] = useState(false);
  const alerts = useQuery({ queryKey: ['expiry'], queryFn: () => api.get<Alerts>('/api/v1/hub/expiry-alerts') });
  const act = useMutation({
    mutationFn: (batch_id: string) => api.post<Alerts>('/api/v1/hub/expiry-alerts', { batch_id }),
    onSuccess: (next) => { haptics.success(); client.setQueryData(['expiry'], next); },
    onError: () => haptics.error(),
  });
  const waste = useCountUp(alerts.data?.waste_avoided_paise_month ?? 0);

  const items = [...(alerts.data?.items ?? [])].sort((a, b) => a.days_left - b.days_left);
  const row = (a: Alert): ExpiryRow => ({
    id: a.batch_id,
    name: a.name,
    detail: `${a.batch_no}, ${a.qty} left, ${rupees(a.value_paise)}`,
    days: a.days_left,
    date: shortDate(a.expiry_date),
    done: a.discounted ? `Marked ${a.discount_pct}% off, put the sticker on` : undefined,
    action: {
      label: a.suggestion === 'MOVE_TO_HUB' ? `Move to ${a.target_hub_name}` : a.suggestion === 'DISCOUNT' ? `Mark ${a.discount_pct}% off` : 'Return to distributor',
      short: a.suggestion === 'MOVE_TO_HUB' ? 'Move' : a.suggestion === 'DISCOUNT' ? `${a.discount_pct}% off` : 'Return',
      disabled: act.isPending,
      onPress: () => act.mutate(a.batch_id),
    },
  });
  const onTab = (k: HubTab) => {
    if (k === 'stock') router.replace('/inventory');
    else router.replace(k === 'rx' ? '/prescriptions' : '/orders');
  };
  const alert = act.error?.message;
  const empty = alerts.isLoading ? (
    <Text accessibilityRole="progressbar" style={{ ...text(17, h.slate), flex: 1, padding: wide ? 24 : 16 }}>Checking expiry dates…</Text>
  ) : alerts.isError ? (
    <View style={{ flex: 1 }}><HubEmptyState title="Could not load alerts" body="Check the connection and try again." actionLabel="Try again" onAction={() => alerts.refetch()} /></View>
  ) : !items.length ? (
    <View style={{ flex: 1 }}><HubEmptyState scene="sachet" title="Nothing is close to expiry" body="Batches under 60 days will show here." /></View>
  ) : undefined;
  const never = 'Expired batches can never be picked. Simulated data.';

  return (
    <View style={page}>
      <SafeAreaView edges={['top']} style={{ flex: 1 }}>
        {wide ? (
          <ExpiryBoard
            sub={new Date().toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' })}
            onAdd={() => setAdding(true)}
            alert={alert}
            empty={empty}
            groups={SECTIONS.map((g) => ({ title: g.title, rule: g.rule, rows: items.filter((a) => a.suggestion === g.kind).map(row) }))}
            foot={`${rupees(waste)} of stock saved from waste this month. ${never}`}
          />
        ) : (
          <ExpiryPhone saved={alerts.data ? `${rupees(waste)} saved this month` : ''} note={never} alert={alert} empty={empty} rows={items.map(row)} onAdd={() => setAdding(true)} />
        )}
      </SafeAreaView>
      <HubTabBar active="stock" onPress={onTab} isPharmacist={isPharmacist} />
      {adding && <AddBatch wide={wide} onClose={() => setAdding(false)} />}
    </View>
  );
}

function AddBatch({ wide, onClose }: { wide: boolean; onClose: () => void }) {
  const client = useQueryClient();
  const reduced = useReducedMotion();
  const now = new Date();
  const from = { year: now.getFullYear(), month: now.getMonth() };
  const [product, setProduct] = useState<{ product_id: string; name: string }>();
  const [search, setSearch] = useState('');
  const [batchNo, setBatchNo] = useState('');
  const [year, setYear] = useState(from.year);
  const [month, setMonth] = useState<number | null>(null);
  const [qty, setQty] = useState(0);
  const stock = useQuery({
    queryKey: ['batch-products'],
    queryFn: () => api.get<{ products: { product_id: string; name: string }[] }>('/api/v1/hub/batches'),
  });
  // A strip is good to the end of its month.
  const date = month === null ? null : new Date(Date.UTC(year, month + 1, 0));
  const save = useMutation({
    mutationFn: () => api.post('/api/v1/hub/batches', { product_id: product!.product_id, batch_no: batchNo.trim(), expiry_date: date!.toISOString().slice(0, 10), qty }),
    onSuccess: () => { haptics.success(); client.invalidateQueries({ queryKey: ['expiry'] }); onClose(); },
    onError: () => haptics.error(),
  });
  const code = save.error instanceof ApiError ? save.error.code : null;
  const ready = !!product && !!batchNo.trim() && !!date && qty > 0 && !save.isPending;
  const matches = search.trim().length > 1
    ? (stock.data?.products ?? []).filter((p) => p.name.toLowerCase().includes(search.trim().toLowerCase())).slice(0, 6)
    : [];

  return (
    <Modal transparent visible animationType={reduced ? 'none' : 'slide'} onRequestClose={onClose}>
      <BatchSheet
        wide={wide}
        onClose={onClose}
        product={product?.name}
        change={{ label: 'Choose another medicine', onPress: () => setProduct(undefined) }}
        search={
          <>
            <TextInput accessibilityLabel="Product" value={search} onChangeText={setSearch} placeholder="Type a medicine name" placeholderTextColor={h.slate}
              style={{ ...text(17, h.ink, theme.fonts.semibold), height: 56, borderRadius: 14, borderWidth: 2, borderColor: h.ink, paddingHorizontal: 16 }} />
            {stock.isError && <Text accessibilityRole="alert" style={text(15, h.rose)}>Could not load the product list.</Text>}
            {matches.map((p) => (
              <Pressable key={p.product_id} accessibilityRole="button" onPress={() => setProduct(p)} style={{ minHeight: 56, justifyContent: 'center', paddingHorizontal: 12, borderRadius: 12, backgroundColor: h.bgSand }}>
                <Text style={text(17)}>{p.name}</Text>
              </Pressable>
            ))}
          </>
        }
        year={year}
        month={month}
        from={from}
        onYear={(y) => { setYear(y); if (y === from.year && month !== null && month < from.month) setMonth(null); }}
        onMonth={(m) => { save.reset(); setMonth(m); }}
        unit="Packs"
        qty={qty}
        onQty={setQty}
        batch={batchNo}
        onBatch={setBatchNo}
        error={code === 'EXPIRY_IN_PAST' ? 'This date is in the past. Check the strip.' : save.error?.message}
        save={{
          label: save.isPending ? 'Saving…' : date && qty > 0 ? `Save ${qty} packs, ${date.toLocaleDateString('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' })}` : 'Save batch',
          disabled: !ready,
          onPress: () => save.mutate(),
        }}
      />
    </Modal>
  );
}
