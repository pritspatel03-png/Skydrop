// S7-FE-04 · S7x-07 (tablet) / S7x-08 (phone): what will expire and what to do. Motion S7-M12.
import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Animated, { FadeOut, FlipInEasyY, LinearTransition, SlideOutRight, useReducedMotion } from 'react-native-reanimated';
import { ApiError } from '@skydrop/shared';
import { theme, haptics, Shake } from '@skydrop/ui-native';
import { HubActionSheet, HubButton, HubEmptyState, HubTabBar, useHubLayout, type HubTab } from '../components/hub';
import { api } from '../lib/api';
import { useHubStore } from '../lib/store';

const h = theme.hub;
type Kind = 'MOVE_TO_HUB' | 'DISCOUNT' | 'RETURN_TO_DISTRIBUTOR';
type Alert = {
  batch_id: string; name: string; batch_no: string; qty: number; expiry_date: string; days_left: number;
  suggestion: Kind; target_hub_name: string | null; discount_pct: number | null; discounted: boolean; value_paise: number;
};
type Alerts = { items: Alert[]; waste_avoided_paise_month: number };
const SECTIONS: { kind: Kind; short: string; title: string; rule: string }[] = [
  { kind: 'MOVE_TO_HUB', short: 'Move', title: 'Move to another hub', rule: 'under 60 days · a hub that sells more' },
  { kind: 'DISCOUNT', short: 'Discount', title: 'Discount', rule: 'under 30 days' },
  { kind: 'RETURN_TO_DISTRIBUTOR', short: 'Return', title: 'Return to distributor', rule: 'under 15 days' },
];

const rupees = (paise: number) => '₹' + Math.round(paise / 100).toLocaleString('en-IN');
const shortDate = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
const text = (size: number, color: string = h.ink, font: string = theme.fonts.regular) => ({ fontSize: size, color, fontFamily: font });

/** "MM/YYYY" from the strip (good to the month's end) or "YYYY-MM-DD". */
function parseExpiry(value: string): string | null {
  const month = /^(\d{1,2})\/(\d{4})$/.exec(value.trim());
  if (month) {
    const [, m, y] = month;
    if (+m < 1 || +m > 12) return null;
    return new Date(Date.UTC(+y, +m, 0)).toISOString().slice(0, 10);
  }
  return /^\d{4}-\d{2}-\d{2}$/.test(value.trim()) && !Number.isNaN(Date.parse(value)) ? value.trim() : null;
}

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
  const reduced = useReducedMotion();
  const isPharmacist = useHubStore((s) => s.user?.is_pharmacist ?? false);
  const [picked, setPicked] = useState<Kind>();
  const [adding, setAdding] = useState(false);
  const alerts = useQuery({ queryKey: ['expiry'], queryFn: () => api.get<Alerts>('/api/v1/hub/expiry-alerts') });
  const act = useMutation({
    mutationFn: (batch_id: string) => api.post<Alerts>('/api/v1/hub/expiry-alerts', { batch_id }),
    onSuccess: (next) => { haptics.success(); client.setQueryData(['expiry'], next); },
    onError: () => haptics.error(),
  });
  const waste = useCountUp(alerts.data?.waste_avoided_paise_month ?? 0);

  const items = alerts.data?.items ?? [];
  const count = (kind: Kind) => items.filter((i) => i.suggestion === kind).length;
  // Phone shows one group at a time, so it starts on the first one that has work.
  const filter = picked ?? (wide ? undefined : SECTIONS.find((s) => count(s.kind))?.kind ?? 'MOVE_TO_HUB');
  const onTab = (k: HubTab) => {
    if (k === 'stock') router.replace('/inventory');
    else router.replace(k === 'rx' ? '/prescriptions' : '/orders');
  };

  return (
    <View style={page}>
      <SafeAreaView edges={['top']} style={{ paddingHorizontal: wide ? 24 : 16, paddingTop: 8, gap: 12 }}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 12 }}>
          <Text accessibilityRole="header" style={text(wide ? 28 : 24, h.ink, theme.fonts.heading)}>Expiry alerts</Text>
          {alerts.data && (
            <Text style={{ ...text(15, h.leaf, theme.fonts.bold), backgroundColor: h.leafTint, borderRadius: 18, paddingHorizontal: 14, paddingVertical: 8 }}>
              Waste avoided this month: {rupees(waste)}
            </Text>
          )}
          <Text style={text(12, h.slate, theme.fonts.bold)}>Simulated data</Text>
          {wide && <View style={{ marginLeft: 'auto' }}><HubButton label="+ Add batch" onPress={() => setAdding(true)} /></View>}
        </View>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {wide && <FilterChip label={`All · ${items.length}`} on={!picked} onPress={() => setPicked(undefined)} />}
          {SECTIONS.map((s) => wide
            ? <FilterChip key={s.kind} label={`${s.short} · ${count(s.kind)}`} on={picked === s.kind} onPress={() => setPicked(s.kind)} />
            : (
              <Pressable key={s.kind} accessibilityRole="button" accessibilityState={{ selected: filter === s.kind }} onPress={() => setPicked(s.kind)}
                style={{ flex: 1, minHeight: 64, borderRadius: 16, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: filter === s.kind ? h.ink : h.lineStrong, backgroundColor: filter === s.kind ? h.ink : h.bgCard }}>
                <Text style={text(24, filter === s.kind ? h.bgCard : h.ink, theme.fonts.heading)}>{count(s.kind)}</Text>
                <Text style={text(13, filter === s.kind ? h.bgCard : h.ink, theme.fonts.bold)}>{s.short}</Text>
              </Pressable>
            ))}
        </View>
        {act.isError && <Text accessibilityRole="alert" style={text(14, h.rose, theme.fonts.bold)}>{act.error.message}</Text>}
      </SafeAreaView>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: wide ? 24 : 16, gap: 10 }}>
        {alerts.isLoading && <Text accessibilityRole="progressbar" style={text(16, h.slate)}>Checking expiry dates…</Text>}
        {alerts.isError && <HubEmptyState title="Could not load alerts" body="Check the connection and try again." actionLabel="Try again" onAction={() => alerts.refetch()} />}
        {alerts.data && !items.length && <HubEmptyState scene="sachet" title="Nothing is close to expiry" body="Batches under 60 days will show here." />}
        {SECTIONS.filter((s) => (!filter || filter === s.kind) && count(s.kind)).map((s) => (
          <Animated.View key={s.kind} layout={reduced ? undefined : LinearTransition.duration(250)} style={{ gap: 8 }}>
            {wide && (
              <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 10, marginTop: 4 }}>
                <Text accessibilityRole="header" style={text(19, h.ink, theme.fonts.bold)}>{s.title}</Text>
                <Text style={text(14, h.slate)}>{s.rule}</Text>
              </View>
            )}
            {items.filter((i) => i.suggestion === s.kind).map((a) => (
              <Animated.View
                key={a.batch_id}
                exiting={reduced ? FadeOut.duration(150) : SlideOutRight.duration(250)}
                layout={reduced ? undefined : LinearTransition.duration(250)}
                style={{ flexDirection: wide ? 'row' : 'column', alignItems: wide ? 'center' : 'stretch', gap: 10, borderRadius: 16, borderWidth: 2, borderColor: h.lineStrong, backgroundColor: h.bgCard, paddingHorizontal: 16, paddingVertical: 12 }}>
                <View style={{ flex: wide ? 1 : undefined, gap: 4 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <Text style={{ ...text(18, h.ink, theme.fonts.bold), flex: 1 }}>{a.name}</Text>
                    <Text style={{ ...text(14, a.days_left < 15 ? h.rose : h.amber, theme.fonts.bold), backgroundColor: a.days_left < 15 ? h.roseTint : h.amberTint, borderRadius: 16, paddingHorizontal: 12, paddingVertical: 6 }}>
                      {a.days_left < 0 ? 'Expired' : `${a.days_left} days left`}
                    </Text>
                  </View>
                  <Text style={text(14, h.slate)}>Batch {a.batch_no} · {a.qty} left · expires {shortDate(a.expiry_date)} · {rupees(a.value_paise)}</Text>
                </View>
                {a.discounted ? (
                  <Animated.View entering={reduced ? undefined : FlipInEasyY.duration(300)} style={{ minHeight: 56, justifyContent: 'center' }}>
                    <Text style={text(15, h.leaf, theme.fonts.bold)}>✓ Marked {a.discount_pct}% off · put the sticker on</Text>
                  </Animated.View>
                ) : (
                  <HubButton
                    variant={act.isPending ? 'disabled' : 'outline'}
                    label={a.suggestion === 'MOVE_TO_HUB' ? `Move to ${a.target_hub_name}` : a.suggestion === 'DISCOUNT' ? `Mark ${a.discount_pct}% off` : 'Return'}
                    onPress={() => act.mutate(a.batch_id)}
                  />
                )}
              </Animated.View>
            ))}
          </Animated.View>
        ))}
      </ScrollView>

      {!wide && <View style={{ paddingHorizontal: 16, paddingBottom: 8 }}><HubButton label="+ Add batch" onPress={() => setAdding(true)} /></View>}
      <HubTabBar active="stock" onPress={onTab} isPharmacist={isPharmacist} />
      {adding && <AddBatch onClose={() => setAdding(false)} />}
    </View>
  );
}

function FilterChip({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected: on }} onPress={onPress}
      style={{ minHeight: 56, borderRadius: 28, paddingHorizontal: 18, justifyContent: 'center', borderWidth: 2, borderColor: on ? h.ink : h.lineStrong, backgroundColor: on ? h.ink : h.bgCard }}>
      <Text style={text(15, on ? h.bgCard : h.ink, theme.fonts.bold)}>{label}</Text>
    </Pressable>
  );
}

function AddBatch({ onClose }: { onClose: () => void }) {
  const client = useQueryClient();
  const [product, setProduct] = useState<{ product_id: string; name: string }>();
  const [search, setSearch] = useState('');
  const [batchNo, setBatchNo] = useState('');
  const [expiry, setExpiry] = useState('');
  const [qty, setQty] = useState('');
  const stock = useQuery({
    queryKey: ['batch-products'],
    queryFn: () => api.get<{ products: { product_id: string; name: string }[] }>('/api/v1/hub/batches'),
  });
  const date = parseExpiry(expiry);
  const past = !!date && date < new Date().toISOString().slice(0, 10);
  const save = useMutation({
    mutationFn: () => api.post('/api/v1/hub/batches', { product_id: product!.product_id, batch_no: batchNo.trim(), expiry_date: date, qty: Number(qty) }),
    onSuccess: () => { haptics.success(); client.invalidateQueries({ queryKey: ['expiry'] }); onClose(); },
    onError: () => haptics.error(),
  });
  const code = save.error instanceof ApiError ? save.error.code : null;
  const dateError = past || code === 'EXPIRY_IN_PAST';
  const ready = !!product && !!batchNo.trim() && !!date && !past && /^\d+$/.test(qty) && +qty > 0 && !save.isPending;
  const matches = search.trim().length > 1
    ? (stock.data?.products ?? []).filter((p) => p.name.toLowerCase().includes(search.trim().toLowerCase())).slice(0, 6)
    : [];

  return (
    <HubActionSheet onClose={onClose}>
      <Text accessibilityRole="header" style={text(22, h.ink, theme.fonts.heading)}>Add batch</Text>
      <Field label="Product" value={product?.name ?? search} onChange={(v) => { setProduct(undefined); setSearch(v); }} placeholder="Type a medicine name" />
      {stock.isError && <Text style={text(13, h.rose)}>Could not load the product list.</Text>}
      {!product && matches.map((p) => (
        <Pressable key={p.product_id} accessibilityRole="button" onPress={() => setProduct(p)} style={{ minHeight: 56, justifyContent: 'center', paddingHorizontal: 12, borderRadius: 12, backgroundColor: h.bgSand }}>
          <Text style={text(16)}>{p.name}</Text>
        </Pressable>
      ))}
      <Field label="Batch number" value={batchNo} onChange={setBatchNo} placeholder="As printed on the strip" />
      <Shake trigger={dateError}>
        <Field label="Expiry date" value={expiry} onChange={(v) => { save.reset(); setExpiry(v); }} placeholder="MM/YYYY" error={dateError} />
      </Shake>
      {dateError && <Text accessibilityRole="alert" style={text(14, h.rose, theme.fonts.bold)}>This date is in the past. Check the strip.</Text>}
      <Field label="Quantity" value={qty} onChange={setQty} placeholder="0" numeric />
      {save.isError && !dateError && <Text accessibilityRole="alert" style={text(14, h.rose)}>{save.error.message}</Text>}
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <HubButton variant="outline" label="Cancel" onPress={onClose} />
        <View style={{ flex: 1 }}><HubButton variant={ready ? 'primary' : 'disabled'} label="Save batch" onPress={() => save.mutate()} /></View>
      </View>
    </HubActionSheet>
  );
}

function Field({ label, value, onChange, placeholder, error, numeric }: {
  label: string; value: string; onChange: (v: string) => void; placeholder: string; error?: boolean; numeric?: boolean;
}) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={text(14, h.ink, theme.fonts.bold)}>{label}</Text>
      <TextInput accessibilityLabel={label} value={value} onChangeText={onChange} placeholder={placeholder} placeholderTextColor={h.slate}
        keyboardType={numeric ? 'number-pad' : 'default'} autoCapitalize="characters"
        style={{ ...text(17, h.ink, theme.fonts.bold), height: 56, borderRadius: 16, borderWidth: 2, borderColor: error ? h.rose : h.lineStrong, paddingHorizontal: 16 }} />
    </View>
  );
}
