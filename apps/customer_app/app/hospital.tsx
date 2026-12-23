// S9-FE-05 · S9x-04: verified hospital staff. A time is always labelled an estimate.
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { BackButton, Button, Screen, theme, H1, Body, Caption } from '@skydrop/ui-native';
import { api } from '../lib/api';
import { useT } from '../lib/i18n';
import { DEMO_BUILD, type SosView } from '../lib/sos';
import { uuidv4 } from '../lib/uuid';
import { DemoNotice } from '../components/SosParts';
import { SosFollow } from '../components/SosFollow';

interface OrgMe {
  organisation: { id: string; name: string; status: string; role: string };
  sites: { id: string; name: string; own: boolean }[];
  items: { id: string; name: string; cold_box: boolean }[];
  last_sites: { from_site_id: string; to_site_id: string; receiver_name: string } | null;
}

/** A filled word in the sentence: tap to move to the next choice. */
const Word = ({ label, onPress }: { label: string; onPress: () => void }) => (
  <Pressable accessibilityRole="button" style={s.word} onPress={onPress}><Text style={s.wordText}>{label}</Text></Pressable>
);
const next = <T,>(list: T[], current: T) => list[(list.indexOf(current) + 1) % list.length];

export default function Hospital() {
  const t = useT();
  const router = useRouter();
  const qc = useQueryClient();
  const org = useQuery({ queryKey: ['org'], queryFn: () => api.get<OrgMe>('/api/v1/org/me'), retry: false });
  const [form, setForm] = useState({ item_id: 'red_cells', qty: 2, cold_box: true, from_site_id: '', to_site_id: '', receiver_name: '', reference: '' });
  const [openId, setOpenId] = useState<string | null>(null);
  const [temp, setTemp] = useState('');
  const [error, setError] = useState('');
  const [key, setKey] = useState(uuidv4);

  useEffect(() => {
    if (!org.data) return;
    const own = org.data.sites.filter((x) => x.own);
    setForm((f) => ({ ...f, from_site_id: org.data.last_sites?.from_site_id ?? own[0]?.id ?? '', to_site_id: org.data.last_sites?.to_site_id ?? own[1]?.id ?? '', receiver_name: org.data.last_sites?.receiver_name ?? '' }));
  }, [org.data]);

  const request = useQuery({
    queryKey: ['org-sos', openId], enabled: !!openId, refetchInterval: 3000,
    queryFn: () => api.get<SosView>(`/api/v1/org/sos/requests/${openId}`),
  });
  const failed = (e: unknown) => setError((e as Error).message);
  const send = () => {
    setError('');
    void api.post<SosView>('/api/v1/org/sos/requests', form, { headers: { 'Idempotency-Key': key } })
      .then((r) => { setOpenId(r.id); setKey(uuidv4()); }).catch(failed);
  };
  const handover = (end: 'from' | 'to') => void api
    .post<SosView>(`/api/v1/org/sos/requests/${openId}/handover`, { end, name: form.receiver_name, ...(temp ? { temperature_c: Number(temp) } : {}) })
    .then((r) => qc.setQueryData(['org-sos', openId], r)).catch(failed);

  const site = (id: string) => org.data?.sites.find((x) => x.id === id)?.name ?? '...';
  const r = request.data;
  return (
    <Screen padded={false}>
      {DEMO_BUILD && <DemoNotice />}
      <View style={{ paddingHorizontal: 20, paddingTop: 8 }}><BackButton onPress={() => (openId ? setOpenId(null) : router.back())} /></View>
      {r ? (
        <View style={{ flex: 1 }}>
          <View style={{ paddingHorizontal: 20, gap: 8 }}>
            {r.estimate && <Body>{t('hospEstimate', { from: r.estimate.from, to: r.estimate.to })}</Body>}
            {(['from', 'to'] as const).map((end) => {
              const done = r.handovers?.find((h) => h.end === end);
              const name = (end === 'from' ? r.from_site : r.to_site)?.name ?? '';
              return done
                ? <Caption key={end}>{t(end === 'from' ? 'hospHandedFrom' : 'hospHandedTo', { name: done.name })}</Caption>
                : <Button key={end} variant="secondary" label={t(end === 'from' ? 'hospHandoverFrom' : 'hospHandoverTo', { site: name })} onPress={() => handover(end)} />;
            })}
            <TextInput style={s.input} value={temp} onChangeText={setTemp} keyboardType="numeric" placeholder={t('hospTemp')} accessibilityLabel={t('hospTemp')} />
            {!!error && <Text accessibilityRole="alert" style={s.error}>{error}</Text>}
          </View>
          <SosFollow r={r} onDone={() => setOpenId(null)}
            onCancel={() => void api.post<SosView>(`/api/v1/sos/requests/${openId}/cancel`, {}).then((next) => qc.setQueryData(['org-sos', openId], next)).catch(failed)} />
        </View>
      ) : (
        <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }} keyboardShouldPersistTaps="handled">
          <H1>{t('hospTitle')}</H1>
          {org.isLoading && <Body>…</Body>}
          {org.isError && <><Body>{t('sosError')}</Body><Button label={t('retry')} onPress={() => void org.refetch()} /></>}
          {org.data && !org.data.organisation && <Body>{t('hospNotMember')}</Body>}
          {org.data?.organisation && org.data.organisation.status !== 'verified' && (
            <Body>{t(org.data.organisation.status === 'pending' ? 'hospPending' : 'hospSuspended', { number: '112' })}</Body>
          )}
          {org.data?.organisation?.status === 'verified' && ((d) => (
            <>
              <Caption>{d.organisation!.name}</Caption>
              <View style={s.sentence}>
                <Text style={s.join}>{t('hospSend')}</Text>
                <Word label={t('hospQty', { qty: form.qty })} onPress={() => setForm({ ...form, qty: (form.qty % 6) + 1 })} />
                <Word label={d.items.find((i) => i.id === form.item_id)?.name ?? '...'} onPress={() => {
                  const item = next(d.items, d.items.find((i) => i.id === form.item_id)!);
                  setForm({ ...form, item_id: item.id, cold_box: item.cold_box });
                }} />
                <Word label={t(form.cold_box ? 'hospCold' : 'hospNoCold')} onPress={() => setForm({ ...form, cold_box: !form.cold_box })} />
                <Text style={s.join}>{t('hospFrom')}</Text>
                <Word label={site(form.from_site_id)} onPress={() => setForm({ ...form, from_site_id: next(d.sites.filter((x) => x.own).map((x) => x.id), form.from_site_id) })} />
                <Text style={s.join}>{t('hospTo')}</Text>
                <Word label={site(form.to_site_id)} onPress={() => setForm({ ...form, to_site_id: next(d.sites.map((x) => x.id).filter((id) => id !== form.from_site_id), form.to_site_id) })} />
              </View>
              <TextInput style={s.input} value={form.receiver_name} onChangeText={(v) => setForm({ ...form, receiver_name: v })} placeholder={t('hospReceiver')} accessibilityLabel={t('hospReceiver')} maxLength={60} />
              <TextInput style={s.input} value={form.reference} onChangeText={(v) => setForm({ ...form, reference: v })} placeholder={t('hospRef')} accessibilityLabel={t('hospRef')} maxLength={30} />
              {!!error && <Text accessibilityRole="alert" style={s.error}>{error}</Text>}
              <Button label={t('sosSend')} disabled={!form.receiver_name.trim() || !form.reference.trim() || !form.from_site_id || !form.to_site_id} onPress={send} />
            </>
          ))(org.data)}
        </ScrollView>
      )}
    </Screen>
  );
}

const s = StyleSheet.create({
  sentence: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  join: { fontFamily: theme.fonts.heading, fontSize: 26, lineHeight: 46, color: theme.colors.muted },
  word: { minHeight: 48, justifyContent: 'center', borderBottomWidth: 3, borderColor: theme.colors.primary },
  wordText: { fontFamily: theme.fonts.heading, fontSize: 26, color: theme.colors.ink },
  input: { minHeight: 52, borderWidth: 1, borderColor: theme.colors.borderInput, borderRadius: theme.radius.input, paddingHorizontal: 14, fontFamily: theme.fonts.regular, fontSize: 16, color: theme.colors.ink, backgroundColor: theme.colors.surface },
  error: { color: theme.colors.error, fontFamily: theme.fonts.semibold, fontSize: 15 },
});
