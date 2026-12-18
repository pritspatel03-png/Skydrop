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
  products: { id: string; nameEn: string; alternatives: { id: string; nameEn: string }[] }[];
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
  return (
    <Screen>
      <BackButton onPress={() => router.back()} />
      <H2>Pharmacist review</H2>
      {query.error && <Text>{query.error.message}</Text>}
      {query.data && <Editor key={id} detail={query.data} />}
    </Screen>
  );
}
function Editor({ detail }: { detail: Detail }) {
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
