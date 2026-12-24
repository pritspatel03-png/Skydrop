import { preview } from '../../visual/seed';
import Animated, {
  ZoomIn,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  withRepeat,
  interpolateColor,
} from 'react-native-reanimated';
import { useMotion, haptics } from '@skydrop/ui-native';
import { useEffect, type ReactNode } from 'react';
function ReviewLine({ children, low }: { children: ReactNode; low: boolean }) {
  const { reduced } = useMotion();
  const glow = useSharedValue(0);
  useEffect(() => {
    if (low && !reduced) glow.value = withRepeat(withTiming(1, { duration: 300 }), 4, true);
  }, [low, reduced, glow]);
  const border = useAnimatedStyle(() => ({
    borderColor: interpolateColor(glow.value, [0, 1], ['#FFC24D', '#8A5300']),
  }));
  return (
    <Animated.View style={low ? [{ borderRadius: 20, borderWidth: 2 }, border] : undefined}>
      {children}
    </Animated.View>
  );
}
import { useState } from 'react';
import {
  Image,
  Linking,
  Modal,
  ScrollView,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Screen, H2, Body, Caption, Card, Button, BackButton, theme } from '@skydrop/ui-native';
import { api, apiBaseUrl } from '../../lib/api';
import { SafeAreaView } from 'react-native-safe-area-context';
import { HubTabBar, useHubLayout } from '../../components/hub';
import { useHubStore } from '../../lib/store';
import { HubRxReview } from '../../components/design/RH11';
import { rxCode } from './index';

interface Entry {
  raw_text: string;
  confidence: number;
  matched?: { product_id: string | null; brand: string; strength: string } | null;
}
interface Detail {
  id: string;
  image_url: string;
  mime: string;
  parse: { items: Entry[]; blocked: Entry[]; fallback_items?: Entry[] };
  products: { id: string; nameEn: string; pricePaise?: number; alternatives: { id: string; nameEn: string; pricePaise?: number }[] }[];
}
interface Line {
  product: string;
  qty: string;
  generic: string;
  raw: string;
  confidence: number;
}
const blank: Line = { product: '', qty: '', generic: '', raw: '', confidence: 0 };
const input = {
  padding: 12,
  borderWidth: 1,
  borderColor: theme.hub.lineStrong,
  borderRadius: 10,
  color: theme.hub.ink,
};

export default function Review() {
  const { id: routeId } = useLocalSearchParams<{ id: string }>();
  const id = preview() ? 'rx_2417' : routeId;
  const router = useRouter();
  const query = useQuery({
    queryKey: ['review', id],
    queryFn: () => api.get<Detail>('/api/v1/hub/prescriptions/' + id),
    refetchInterval: 480000,
  });
  const layout = useHubLayout();
  const isPharmacist = useHubStore((s) => s.user?.is_pharmacist ?? false);
  if (layout.wide && query.data) {
    return (
      <View style={layout.page}>
        <SafeAreaView style={{ flex: 1 }} edges={['top']}>
          <Editor key={id} detail={query.data} design />
        </SafeAreaView>
        <HubTabBar active="rx" onPress={(k) => router.replace(k === 'stock' ? '/inventory' : k === 'rx' ? '/prescriptions' : '/orders')} isPharmacist={isPharmacist} />
      </View>
    );
  }
  return (
    <Screen>
      <BackButton onPress={() => router.back()} />
      <H2>Pharmacist review</H2>
      {query.error && <Text>{query.error.message}</Text>}
      {query.data && <Editor key={id} detail={query.data} />}
    </Screen>
  );
}
function Editor({ detail, design }: { detail: Detail; design?: boolean }) {
  const router = useRouter();
  const { reduced } = useMotion();
  const [approved, setApproved] = useState(false);
  const cache = useQueryClient();
  const wide = useWindowDimensions().width >= 720;
  const [photo, setPhoto] = useState(preview('HM-08--review-photo'));
  const [reg, setReg] = useState('');
  const [note, setNote] = useState('');
  const [rows, setRows] = useState<Line[]>(
    () =>
      detail.parse?.items?.map((i) => ({
        ...blank,
        raw: i.raw_text,
        confidence: i.confidence,
        product: i.matched?.product_id ?? '',
      })) ?? [],
  );
  const update = (index: number, patch: Partial<Line>) =>
    setRows(rows.map((r, i) => (i === index ? { ...r, ...patch } : r)));
  const submit = useMutation({
    mutationFn: (decision: string) =>
      api.post('/api/v1/hub/prescriptions/' + detail.id + '/review', {
        decision,
        note,
        pharmacist_reg_no: reg,
        items:
          decision === 'approved'
            ? rows.map((r, i) => ({
                line_no: i + 1,
                product_id: r.product,
                qty: Number(r.qty),
                generic_offered: !!r.generic,
                generic_product_id: r.generic || null,
              }))
            : [],
      }),
    onSuccess: async (_, decision) => {
      if (decision === 'approved') {
        setApproved(true);
        haptics.success();
        if (!reduced) await new Promise((resolve) => setTimeout(resolve, 450));
      }
      void cache.invalidateQueries({ queryKey: ['rx'] });
      router.back();
    },
  });
  const uri = detail.image_url.startsWith('/') ? apiBaseUrl + detail.image_url : detail.image_url;
  const [confirmed, setConfirmed] = useState<number[]>([]);
  const [editing, setEditing] = useState<number | null>(null);
  const [asking, setAsking] = useState<'needs_info' | 'rejected' | null>(null);
  const [view, setView] = useState({ scale: 1, turn: 0 });
  if (design) {
    const unsure = (r: Line, i: number) => !!r.raw && r.confidence < 0.6 && !confirmed.includes(i);
    const ready = (r: Line, i: number) => !!r.product && Number(r.qty) > 0 && !unsure(r, i);
    const openLine = rows.findIndex((r, i) => !ready(r, i));
    const editor = (line: Line, i: number) => {
      const chosen = detail.products.find((p) => p.id === line.product);
      return (
        <View style={{ gap: 8, marginTop: 8 }}>
          <TextInput style={input} autoCapitalize="none" accessibilityLabel="Find a medicine" placeholder="Find a medicine" value={chosen ? chosen.nameEn : line.product} onChangeText={(product) => update(i, { product, generic: '' })} />
          {!chosen && detail.products.filter((p) => p.nameEn.toLowerCase().includes(line.product.toLowerCase())).slice(0, 4).map((p) => (
            <Button key={p.id} label={p.nameEn} onPress={() => { update(i, { product: p.id }); setConfirmed([...confirmed, i]); }} />
          ))}
          {chosen && <Button label="Choose a different medicine" variant="secondary" onPress={() => update(i, { product: '', generic: '' })} />}
          <TextInput style={input} accessibilityLabel="Packs" placeholder="Packs" keyboardType="numeric" value={line.qty} onChangeText={(qty) => update(i, { qty })} />
          <Button label="Done" variant="secondary" onPress={() => setEditing(null)} />
          <Button label="Remove line" variant="secondary" onPress={() => { setRows(rows.filter((_, n) => n !== i)); setConfirmed([]); setEditing(null); }} />
        </View>
      );
    };
    return (
      <>
        <HubRxReview
          photo={
            detail.mime === 'application/pdf' ? (
              <View style={{ flex: 1, justifyContent: 'center', padding: 24 }}><Button label="Open signed PDF" onPress={() => Linking.openURL(uri)} /></View>
            ) : (
              <Image accessibilityLabel="Uploaded prescription" source={{ uri, cache: 'reload' }} resizeMode="contain" style={{ flex: 1, transform: [{ scale: view.scale }, { rotate: `${view.turn}deg` }] }} />
            )
          }
          tools={detail.mime === 'application/pdf' ? undefined : {
            onOut: () => setView((v) => ({ ...v, scale: Math.max(1, v.scale - 0.5) })),
            onIn: () => setView((v) => ({ ...v, scale: Math.min(4, v.scale + 0.5) })),
            onTurn: () => setView((v) => ({ ...v, turn: v.turn + 90 })),
          }}
          code={rxCode(detail.id)}
          onBack={() => router.back()}
          notes={
            <View style={{ paddingHorizontal: 32, gap: 4 }}>
              {detail.parse?.fallback_items?.map((r, i) => <Text key={i} style={{ fontSize: 16, color: theme.hub.slate }}>Second reading: {r.raw_text}</Text>)}
              {detail.parse?.blocked?.map((r, i) => <Text key={i} style={{ fontSize: 17, fontWeight: '700', color: theme.hub.rose }}>Blocked, cannot be sold: {r.raw_text}</Text>)}
            </View>
          }
          lines={rows.map((line, i) => {
            const chosen = detail.products.find((p) => p.id === line.product);
            const alt = chosen?.alternatives[0];
            const saves = alt?.pricePaise !== undefined && chosen?.pricePaise ? Math.round(100 * (1 - alt.pricePaise / chosen.pricePaise)) : 0;
            const asks = unsure(line, i);
            return {
              name: chosen?.nameEn ?? (line.raw || 'New line'),
              qty: Number(line.qty) > 0 ? `${line.qty} ${line.qty === '1' ? 'pack' : 'packs'}` : 'Set the packs',
              confidence: Math.round(line.confidence * 100),
              onEdit: () => setEditing(i),
              generic: alt && !asks ? {
                label: `Offer ${alt.nameEn}${saves ? ',' : ''}`, bold: saves ? `saves ${saves}%` : undefined,
                on: line.generic === alt.id, onToggle: () => update(i, { generic: line.generic === alt.id ? '' : alt.id }),
              } : undefined,
              question: asks ? {
                crop: <View style={{ flex: 1, justifyContent: 'center', paddingHorizontal: 20, backgroundColor: theme.hub.bgCard }}><Text numberOfLines={2} style={{ fontSize: 26, color: theme.hub.ink }}>{line.raw}</Text></View>,
                guess: chosen ? `The AI guesses ${chosen.nameEn}. Look at the photo, then choose.` : 'The AI could not match this. Look at the photo, then choose.',
                confirm: chosen ? { label: chosen.nameEn, onPress: () => setConfirmed([...confirmed, i]) } : undefined,
                other: () => { update(i, { product: '', generic: '' }); setEditing(i); },
              } : undefined,
              editor: editing === i ? editor(line, i) : undefined,
            };
          })}
          extra={<View style={{ paddingHorizontal: 32, paddingVertical: 8 }}><Button label="Add medicine" variant="secondary" onPress={() => { setEditing(rows.length); setRows([...rows, blank]); }} /></View>}
          who={<TextInput accessibilityLabel="Pharmacist registration number" placeholder="Your registration number" placeholderTextColor={theme.hub.slate} value={reg} onChangeText={setReg} style={{ ...input, padding: 8, fontSize: 17 }} />}
          status={submit.error ? submit.error.message : openLine >= 0 ? `Line ${openLine + 1} is still open` : !reg.trim() ? 'Add your registration number' : ''}
          approve={{ label: approved ? 'Approved' : `Approve ${rows.length}`, disabled: submit.isPending || !reg.trim() || !rows.length || openLine >= 0, onPress: () => submit.mutate('approved') }}
          onAsk={() => setAsking('needs_info')}
          onReject={() => setAsking('rejected')}
        />
        <Modal visible={!!asking} transparent animationType={reduced ? 'none' : 'fade'} onRequestClose={() => setAsking(null)}>
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(14,27,44,.6)' }}>
            <View style={{ width: 480, gap: 12, padding: 24, borderRadius: 16, backgroundColor: theme.hub.bgCard }}>
              <H2>{asking === 'rejected' ? 'Reject this prescription' : 'Ask the customer'}</H2>
              <TextInput style={input} accessibilityLabel="Note for customer" placeholder="Note for the customer" value={note} onChangeText={setNote} />
              {!reg.trim() && <Body>Add your registration number first.</Body>}
              {submit.error && <Body>{submit.error.message}</Body>}
              <Button label={asking === 'rejected' ? 'Reject' : 'Send'} disabled={submit.isPending || !reg.trim()} onPress={() => submit.mutate(asking!)} />
              <Button label="Cancel" variant="secondary" onPress={() => setAsking(null)} />
            </View>
          </View>
        </Modal>
      </>
    );
  }
  return (
    <View style={{ flex: 1, flexDirection: wide ? 'row' : 'column', gap: 14 }}>
      {!wide && <View style={{flexDirection:'row',gap:8}}>
        <View style={{flex:1}}><Button label="Photo" variant={photo ? 'primary':'secondary'} onPress={()=>setPhoto(true)} /></View>
        <View style={{flex:1}}><Button label="Review lines" variant={!photo ? 'primary':'secondary'} onPress={()=>setPhoto(false)} /></View>
      </View>}
      <View style={{ flex: 1, display: wide || photo ? 'flex' : 'none' }}>
        {detail.mime === 'application/pdf' ? (
          <Button label="Open signed PDF" onPress={() => Linking.openURL(uri)} />
        ) : (
          <ScrollView maximumZoomScale={4} style={{ height: '100%' }}>
            <Image
              source={{ uri, cache: 'reload' }}
              resizeMode="contain"
              style={{ width: '100%', height: wide ? 600 : 440 }}
            />
          </ScrollView>
        )}
      </View>
      <ScrollView style={{ flex: 1, display: wide || !photo ? 'flex' : 'none' }} contentContainerStyle={{ gap: 12, paddingBottom: 30 }}>
        <Caption>
          Verify the original and enter quantities in catalog packs. No automatic approval.
        </Caption>
        {detail.parse?.fallback_items?.map((r, i) => (
          <Caption key={i}>Second reading · {r.raw_text}</Caption>
        ))}
        {detail.parse?.blocked?.map((r, i) => (
          <Text key={i} style={{ color: theme.hub.rose }}>
            Blocked · {r.raw_text}
          </Text>
        ))}
        {rows.map((line, i) => {
          const selected = detail.products.find((p) => p.id === line.product);
          return (
            <ReviewLine key={i} low={line.confidence < 0.6}>
              <Card
                style={{
                  gap: 8,
                  backgroundColor: line.confidence < 0.6 ? theme.hub.amberTint : theme.hub.bgCard,
                }}
              >
                <Body>{line.raw || 'Manual entry'}</Body>
                <Caption>{Math.round(line.confidence * 100)}% confidence</Caption>
                <TextInput
                  style={input}
                  autoCapitalize="none"
                  placeholder="Find a medicine"
                  value={line.product}
                  onChangeText={(product) => update(i, { product, generic: '' })}
                />
                {selected ? (
                  <Body>{selected.nameEn}</Body>
                ) : (
                  detail.products
                    .filter((p) => p.nameEn.toLowerCase().includes(line.product.toLowerCase()))
                    .slice(0, 4)
                    .map((p) => (
                      <Button
                        key={p.id}
                        label={p.nameEn}
                        onPress={() => update(i, { product: p.id })}
                      />
                    ))
                )}
                <TextInput
                  style={input}
                  placeholder="Packs"
                  keyboardType="numeric"
                  value={line.qty}
                  onChangeText={(qty) => update(i, { qty })}
                />
                {selected?.alternatives.map((p) => (
                  <Button
                    key={p.id}
                    label={(line.generic === p.id ? 'Remove offer · ' : 'Offer · ') + p.nameEn}
                    onPress={() => update(i, { generic: line.generic === p.id ? '' : p.id })}
                  />
                ))}
                <Text onPress={() => setRows(rows.filter((_, n) => i !== n))}>Remove line</Text>
              </Card>
            </ReviewLine>
          );
        })}
        <Button label="Add medicine" onPress={() => setRows([...rows, blank])} />
        <TextInput
          style={input}
          placeholder="Pharmacist registration number"
          value={reg}
          onChangeText={setReg}
        />
        <TextInput
          style={input}
          placeholder="Note for customer"
          value={note}
          onChangeText={setNote}
        />
        {submit.error && <Body>{submit.error.message}</Body>}
        {['approved', 'needs_info', 'rejected'].map((decision, i) => (
          <Button
            key={decision}
            label={['Approve', 'Request information', 'Reject'][i]}
            disabled={
              submit.isPending ||
              !reg.trim() ||
              (i === 0 && (!rows.length || rows.some((r) => !r.product || !(Number(r.qty) > 0))))
            }
            onPress={() => submit.mutate(decision)}
          />
        ))}
      </ScrollView>
      {approved && (
        <Animated.View
          accessibilityLiveRegion="polite"
          entering={
            reduced
              ? undefined
              : ZoomIn.withInitialValues({ transform: [{ scale: 1.2 }] }).duration(200)
          }
          style={{
            position: 'absolute',
            top: '40%',
            left: '20%',
            right: '20%',
            padding: 18,
            borderRadius: 16,
            backgroundColor: theme.hub.leaf,
          }}
        >
          <Text style={{ fontWeight: '800', color: 'white', fontSize: 22, textAlign: 'center' }}>
            Approved
          </Text>
        </Animated.View>
      )}
    </View>
  );
}
