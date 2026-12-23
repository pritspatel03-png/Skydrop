import { useAppStore } from '../../lib/store';
import { apiBaseUrl } from '../../lib/api';
// S9-FE-09 · S9x-06: in use, book the return, money back. Only real server events move anything.
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View, Image } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Check } from 'lucide-react-native';
import { BackButton, Button, Screen, theme } from '@skydrop/ui-native';
import { formatPaise } from '@skydrop/shared';
import { useT } from '../../lib/i18n';
import { addDays, bookingAction, daysBetween, getBooking, payBooking, shortDate, todayIST } from '../../lib/rent';

const SLOTS = [['09', '11'], ['11', '13'], ['13', '15'], ['15', '17'], ['17', '19']];
const EXTEND_DAYS = 3;
const words = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).replace(/_/g, ' ');
const stamp = (iso: string) => new Date(iso).toLocaleString('en-GB', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

export default function Rental() {
  const t = useT();
  const router = useRouter();
  const qc = useQueryClient();
  const { id } = useLocalSearchParams<{ id: string }>();
  const q = useQuery({ queryKey: ['rental', id], queryFn: () => getBooking(id), refetchInterval: 15000 });
  const [asking, setAsking] = useState(false);
  const [why, setWhy] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const b = q.data;
  const extendTo = b ? addDays(b.to, EXTEND_DAYS) : '';
  const extra = useQuery({
    queryKey: ['rental-extend', id, extendTo], enabled: b?.status === 'in_use', retry: false,
    queryFn: () => bookingAction<{ extra: number }>(id, 'extend-quote', { to: extendTo }),
  });

  const run = async (work: () => Promise<unknown>) => {
    setBusy(true);
    setError('');
    try {
      await work();
      setAsking(false);
      await qc.invalidateQueries({ queryKey: ['rental', id] });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const late = b ? daysBetween(b.to, todayIST()) : 0;
  const day = b && b.status === 'in_use' && late < 0 ? todayIST() : b?.to;
  return (
    <Screen padded={false}>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 14 }} keyboardShouldPersistTaps="handled">
        <BackButton onPress={() => (router.canGoBack() ? router.back() : router.replace('/home'))} />
        {q.isLoading && <Text style={s.text}>…</Text>}
        {q.isError && <><Text style={s.text}>{(q.error as Error).message}</Text><Button label={t('retry')} onPress={() => void q.refetch()} /></>}
        {b && (
          <>
            <Text style={s.muted}>{t('rentalBooking', { id: b.id })} · {words(b.status)}</Text>
            <Text style={s.title} accessibilityRole="header">{b.item.name}</Text>

            {['in_use', 'late'].includes(b.status) && (
              <View style={s.hero}>
                <Text style={s.days}>{Math.abs(b.status === 'late' ? late : b.days_left)}</Text>
                <Text style={s.strong}>{t(b.status === 'late' ? 'rentalDaysLate' : 'rentalDaysLeft')}</Text>
                <View style={s.track} accessible={false}>
                  <View style={{ flex: Math.max(1, daysBetween(b.from, day!)), height: 3, backgroundColor: theme.colors.muted }} />
                  <View style={{ flex: Math.max(1, daysBetween(day!, b.to)), height: 5, backgroundColor: theme.colors.ink }} />
                </View>
              </View>
            )}
            <Text style={s.strong}>{t('rentalBack', { date: stamp(b.return_by) })}</Text>

            {b.status === 'reserved' && (
              <>
                <Text style={s.text}>{t('rentalHeld')}</Text>
                <Button label={t('rentPayCard', { amount: formatPaise(b.money.rent + b.money.delivery + b.money.pickup + b.money.deposit) })} loading={busy} onPress={() => void run(() => payBooking(b.id, 'card'))} />
                <Button label={t('rentPayDemo')} variant="secondary" disabled={busy} onPress={() => void run(() => payBooking(b.id, 'demo'))} />
              </>
            )}

            {b.status === 'in_use' && extra.data && (
              <View style={s.row}>
                <Text style={[s.text, { flex: 1 }]}>{t('rentalExtend', { days: EXTEND_DAYS })}</Text>
                <Button label={t('rentalExtendPay', { amount: formatPaise(extra.data.extra) })} variant="secondary" size="md" disabled={busy}
                  onPress={() => void run(() => payBooking(b.id, 'card', 'extend', { to: extendTo }))} />
                <Button label={t('rentPayDemo')} variant="secondary" size="md" disabled={busy}
                  onPress={() => void run(() => payBooking(b.id, 'demo', 'extend', { to: extendTo }))} />
              </View>
            )}

            {['in_use', 'late'].includes(b.status) && !b.slot && (
              <>
                <Text style={s.h2}>{t('rentalSlot')}</Text>
                <View style={s.slots}>
                  {SLOTS.map(([from, to]) => {
                    const date = late > 0 ? todayIST() : b.to;
                    return (
                      <Pressable key={from} accessibilityRole="button" style={s.slot} disabled={busy}
                        accessibilityLabel={t('rentalChooseSlot', { from: `${from}:00`, to: `${to}:00` })}
                        onPress={() => void run(() => bookingAction(b.id, 'return', { slot: { from: `${date}T${from}:00:00+05:30`, to: `${date}T${to}:00:00+05:30` } }))}>
                        <Text style={s.strong}>{from}–{to}</Text>
                      </Pressable>
                    );
                  })}
                </View>
              </>
            )}
            {b.slot && !['settled', 'closed'].includes(b.status) && (
              <>
                <Text style={s.strong}>{stamp(b.slot.from)}–{stamp(b.slot.to)}</Text>
                {b.pickup_code && (<><Text style={s.text}>{t('rentalCode')}</Text><Text style={s.days}>{b.pickup_code}</Text></>)}
                {['in_use', 'late', 'return_booked'].includes(b.status) && <Button label={t('rentalCancelReturn')} variant="secondary" disabled={busy} onPress={() => void run(() => bookingAction(b.id, 'return/cancel'))} />}
              </>
            )}

            {b.money.late_fee > 0 && <Text style={s.strong}>{t('rentalLateFee', { amount: formatPaise(b.money.late_fee) })}</Text>}
            {b.damage?.amount != null && !['settled', 'closed'].includes(b.status) && (
              <View style={{ gap: 10 }}>
                {b.damage.photos?.map((p) => (
                  <View key={p.url} style={{ gap: 4 }}>
                    <Text style={s.muted}>{t(p.stage === 'out' ? 'rentalPhotoBefore' : 'rentalPhotoAfter')}</Text>
                    <Image accessibilityLabel={t(p.stage === 'out' ? 'rentalPhotoBefore' : 'rentalPhotoAfter')} style={{ height: 220, borderRadius: theme.radius.input }}
                      source={{ uri: p.url.startsWith('/') ? apiBaseUrl + p.url : p.url, headers: { Authorization: `Bearer ${useAppStore.getState().accessToken}` } }} />
                  </View>
                ))}
                <Text style={s.h2}>{t('rentalDamage', { amount: formatPaise(b.damage.amount), reason: b.damage.reason ?? '' })}</Text>
                {b.damage.reply_by && <Text style={s.muted}>{t('rentalReplyBy', { date: stamp(b.damage.reply_by) })}</Text>}
                {b.damage.reply?.agree == null && (
                  <>
                    <TextInput style={s.input} value={why} onChangeText={setWhy} placeholder={t('rentalWhy')} accessibilityLabel={t('rentalWhy')} maxLength={500} />
                    <Button label={t('rentalAgree')} disabled={busy} onPress={() => void run(() => bookingAction(b.id, 'damage-reply', { agree: true }))} />
                    <Button label={t('rentalDisagree')} variant="secondary" disabled={busy || !why.trim()} onPress={() => void run(() => bookingAction(b.id, 'damage-reply', { agree: false, message: why.trim() }))} />
                  </>
                )}
              </View>
            )}

            {b.money.refunded > 0 && <Text style={s.title}>{t('rentalMoneyBack', { amount: formatPaise(b.money.refunded) })}</Text>}
            <View style={s.steps}>
              {b.timeline.map((e, i) => (
                <View key={i} style={s.row}>
                  <View style={s.check}><Check size={16} color={theme.colors.surface} /></View>
                  <Text style={[s.strong, { flex: 1 }]}>{words(e.what)}</Text>
                  <Text style={s.muted}>{stamp(e.at)}</Text>
                </View>
              ))}
            </View>
            {([['rentalPaid', b.money.paid], ['rentalKept', b.money.paid - b.money.refunded], ['rentalRefunded', b.money.refunded]] as const).map(([key, v]) => (
              <View key={key} style={s.between}><Text style={s.text}>{t(key)}</Text><Text style={s.text}>{formatPaise(v)}</Text></View>
            ))}

            {['reserved', 'paid'].includes(b.status) && (asking ? (
              <View style={{ gap: 10 }}>
                <Text style={s.strong}>{t('rentalCancelAsk')} {shortDate(b.from)}</Text>
                <Button label={t('sosYesCancel')} variant="danger" disabled={busy} onPress={() => void run(() => bookingAction(b.id, 'cancel'))} />
                <Button label={t('sosKeep')} variant="secondary" onPress={() => setAsking(false)} />
              </View>
            ) : <Button label={t('rentalCancel')} variant="secondary" onPress={() => setAsking(true)} />)}
            {!!error && <Text style={s.error} accessibilityRole="alert">{error}</Text>}
          </>
        )}
      </ScrollView>
    </Screen>
  );
}

const s = StyleSheet.create({
  title: { fontFamily: theme.fonts.headingX, fontSize: 30, lineHeight: 36, color: theme.colors.ink },
  h2: { fontFamily: theme.fonts.heading, fontSize: 20, color: theme.colors.ink },
  strong: { fontFamily: theme.fonts.bold, fontSize: 17, color: theme.colors.ink },
  text: { fontFamily: theme.fonts.regular, fontSize: 16, color: theme.colors.ink },
  muted: { fontFamily: theme.fonts.regular, fontSize: 15, color: theme.colors.muted },
  error: { fontFamily: theme.fonts.semibold, fontSize: 15, color: theme.colors.error },
  hero: { backgroundColor: theme.colors.surfaceAlt, borderRadius: theme.radius.card, padding: 20 },
  days: { fontFamily: theme.fonts.headingX, fontSize: 96, lineHeight: 108, color: theme.colors.ink },
  track: { flexDirection: 'row', alignItems: 'center', marginTop: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48 },
  between: { flexDirection: 'row', justifyContent: 'space-between' },
  slots: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  slot: { minHeight: 58, minWidth: 96, borderRadius: theme.radius.input, borderWidth: 2, borderColor: theme.colors.ink, alignItems: 'center', justifyContent: 'center' },
  input: { minHeight: 52, borderWidth: 1, borderColor: theme.colors.borderInput, borderRadius: theme.radius.input, paddingHorizontal: 14, fontSize: 16, color: theme.colors.ink, backgroundColor: theme.colors.surface },
  steps: { borderLeftWidth: 0 },
  check: { width: 28, height: 28, borderRadius: 14, backgroundColor: theme.colors.success, alignItems: 'center', justifyContent: 'center' },
});
