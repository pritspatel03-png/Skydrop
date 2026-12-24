import { useAppStore } from '../../lib/store';
import { apiBaseUrl } from '../../lib/api';
// S9-FE-09 · S9x-06: in use, book the return, money back. Only real server events move anything.
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View, Image } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Button, Screen, theme } from '@skydrop/ui-native';
import { useT } from '../../lib/i18n';
import { addDays, bookingAction, daysBetween, getBooking, listItems, payBooking, shortDate, todayIST } from '../../lib/rent';
import { rupees } from '../../lib/shop';
import { BigCta, BookReturn, DaysHero, Extend, FaultNote, MoneyHero, MoneyRows, Outline, Paid, RentalLine, RentalScreen, Steps } from '../../components/design/S9x06';

const SLOTS = [9, 11, 13, 15, 17];
const EXTEND_DAYS = 3;
const words = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).replace(/_/g, ' ');
const longDay = (d: string) => new Date(d.slice(0, 10) + 'T00:00:00Z').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }).replace(',', '');
const stamp = (iso: string) => new Date(iso).toLocaleString('en-GB', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

export default function Rental() {
  const t = useT();
  const router = useRouter();
  const qc = useQueryClient();
  const { id } = useLocalSearchParams<{ id: string }>();
  const q = useQuery({ queryKey: ['rental', id], queryFn: () => getBooking(id), refetchInterval: 15000 });
  const [asking, setAsking] = useState(false);
  const [why, setWhy] = useState('');
  const [returning, setReturning] = useState(false);
  const [pickDay, setPickDay] = useState('');
  const [hour, setHour] = useState(17);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const b = q.data;
  // The booking carries the item's name, not its drawing id.
  const itemId = useQuery({ queryKey: ['rent-items'], queryFn: listItems }).data?.items.find((i) => i.name === b?.item.name)?.id ?? '';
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
  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/home'));
  const back = { label: t('rentBack'), onPress: () => (returning ? setReturning(false) : goBack()) };
  if (!b) {
    return (
      <Screen padded={false}>
        <RentalScreen back={back} title={t('rentTitle')}>
          <View style={s.pad}>
            {q.isLoading && <Text style={s.text}>…</Text>}
            {q.isError && <><Text style={s.text}>{(q.error as Error).message}</Text><Button label={t('retry')} onPress={() => void q.refetch()} /></>}
          </View>
        </RentalScreen>
      </Screen>
    );
  }

  const today = todayIST();
  const out = ['in_use', 'late'].includes(b.status);
  const done = ['settled', 'closed'].includes(b.status);
  const paid = b.money.paid;
  const fees = b.money.rent + b.money.delivery + b.money.pickup;
  // What the rider can collect on: the three days up to the return date, or today when late.
  const dates = late > 0 ? [today] : [-2, -1, 0].map((n) => addDays(b.to, n)).filter((d) => d >= today);
  const date = pickDay && dates.includes(pickDay) ? pickDay : dates[dates.length - 1]!;
  const two = (n: number) => String(n).padStart(2, '0');

  if (returning && out && !b.slot) {
    return (
      <Screen padded={false}>
        <RentalScreen back={back} title={t('rentalReturnTitle')}>
          <BookReturn
            title={t('rentalCollect', { day: longDay(date), from: `${two(hour)}:00`, to: `${two(hour + 2)}:00` })}
            days={dates.map((d) => ({ key: d, label: longDay(d).replace(/ [A-Z][a-z]+$/, ''), on: d === date, onPress: () => setPickDay(d) }))}
            slots={SLOTS.map((from) => ({ from, to: from + 2, label: `${two(from)}–${two(from + 2)}`, a11y: t('rentalChooseSlot', { from: `${two(from)}:00`, to: `${two(from + 2)}:00` }) }))}
            chosen={hour}
            onSlot={setHour}
            due={t('rentalDue', { date: stamp(b.return_by) })}
            readyTitle={t('rentalReady')}
            ready={[...b.item.parts, t('rentalPhone')]}
            itemId={itemId}
            tag={t('rentalAtDoor')}
            cta={{
              label: t('rentalBookPickup'),
              disabled: busy,
              onPress: () => void run(async () => {
                await bookingAction(b.id, 'return', { slot: { from: `${date}T${two(hour)}:00:00+05:30`, to: `${date}T${two(hour + 2)}:00:00+05:30` } });
                setReturning(false);
              }),
            }}
          />
          {!!error && <Text style={[s.error, s.pad]} accessibilityRole="alert">{error}</Text>}
        </RentalScreen>
      </Screen>
    );
  }

  const refunded = b.money.refunded > 0;
  const charges = b.money.late_fee + (b.damage?.amount ?? 0);
  return (
    <Screen padded={false}>
      <RentalScreen back={back} title={t('rentalTitle', { id: b.id })}>
        {refunded && done ? (
          <MoneyHero amount={rupees(b.money.refunded)} title={t('rentalOnItsWay')} note={t('rentalBank')} itemId={itemId} />
        ) : out ? (
          <>
            <DaysHero
              itemId={itemId}
              name={b.item.name}
              days={Math.abs(b.status === 'late' ? late : b.days_left)}
              label={t(b.status === 'late' ? 'rentalDaysLate' : 'rentalDaysLeft')}
              backBy={t('rentalBack', { date: stamp(b.return_by) })}
            />
            <RentalLine
              past={Math.max(0, daysBetween(b.from, today < b.to ? today : b.to))}
              left={Math.max(0, daysBetween(today, b.to))}
              came={t('rentalCame', { day: longDay(b.from) })}
              today={late < 0 && today > b.from ? t('rentalToday', { day: longDay(today) }) : undefined}
              back={t('rentalEnd', { day: longDay(b.to) })}
            />
          </>
        ) : (
          <View style={s.pad}>
            <Text style={s.title} accessibilityRole="header">{b.item.name}</Text>
            <Text style={s.muted}>{words(b.status)}</Text>
            <Text style={s.strong}>{t('rentalBack', { date: stamp(b.return_by) })}</Text>
          </View>
        )}

        {b.status === 'reserved' && (
          <View style={s.pad}>
            <Text style={s.text}>{t('rentalHeld')}</Text>
            <Button label={t('rentPayCard', { amount: rupees(fees + b.money.deposit) })} loading={busy} onPress={() => void run(() => payBooking(b.id, 'card'))} />
            <Button label={t('rentPayDemo')} variant="secondary" disabled={busy} onPress={() => void run(() => payBooking(b.id, 'demo'))} />
          </View>
        )}

        {b.status === 'in_use' && extra.data && (
          <>
            <Extend
              title={t('rentalLonger')}
              to={t('rentalMore', { days: EXTEND_DAYS, to: longDay(extendTo) })}
              note={t('rentalPayNow')}
              button={t('rentalAdd', { amount: rupees(extra.data.extra) })}
              label={t('rentalExtend', { days: EXTEND_DAYS })}
              disabled={busy}
              onPress={() => void run(() => payBooking(b.id, 'card', 'extend', { to: extendTo }))}
            />
            <Pressable accessibilityRole="button" style={s.demo} disabled={busy} onPress={() => void run(() => payBooking(b.id, 'demo', 'extend', { to: extendTo }))}>
              <Text style={s.link}>{t('rentPayDemo')}</Text>
            </Pressable>
          </>
        )}

        {b.slot && !done && (
          <View style={s.pad}>
            <Text style={s.strong}>{stamp(b.slot.from)}–{stamp(b.slot.to)}</Text>
            {b.pickup_code && (<><Text style={s.text}>{t('rentalCode')}</Text><Text style={s.code}>{b.pickup_code}</Text></>)}
            {['in_use', 'late', 'return_booked'].includes(b.status) && <Button label={t('rentalCancelReturn')} variant="secondary" disabled={busy} onPress={() => void run(() => bookingAction(b.id, 'return/cancel'))} />}
          </View>
        )}

        {b.money.late_fee > 0 && !done && <Text style={[s.strong, s.pad]}>{t('rentalLateFee', { amount: rupees(b.money.late_fee) })}</Text>}
        {b.damage?.amount != null && !done && (
          <View style={s.pad}>
            {b.damage.photos?.map((p) => (
              <View key={p.url} style={{ gap: 4 }}>
                <Text style={s.muted}>{t(p.stage === 'out' ? 'rentalPhotoBefore' : 'rentalPhotoAfter')}</Text>
                <Image accessibilityLabel={t(p.stage === 'out' ? 'rentalPhotoBefore' : 'rentalPhotoAfter')} style={{ height: 220, borderRadius: theme.radius.input }}
                  source={{ uri: p.url.startsWith('/') ? apiBaseUrl + p.url : p.url, headers: { Authorization: `Bearer ${useAppStore.getState().accessToken}` } }} />
              </View>
            ))}
            <Text style={s.h2}>{t('rentalDamage', { amount: rupees(b.damage.amount), reason: b.damage.reason ?? '' })}</Text>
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

        {(done || !out) && b.timeline.length > 0 && <Steps steps={b.timeline.map((e) => ({ title: words(e.what), at: stamp(e.at) }))} />}

        {done ? (
          <MoneyRows
            rows={[
              { label: t('rentalPaid'), value: rupees(paid) },
              { label: t('rentalKept'), value: rupees(paid - b.money.refunded) },
              { label: t('rentalCharges'), value: charges ? rupees(charges) : t('rentalNone') },
            ]}
            total={{ label: t('rentalRefunded'), value: rupees(b.money.refunded) }}
          />
        ) : paid > 0 ? (
          <Paid paid={t('rentalYouPaid', { amount: rupees(paid) })} back={t('rentalComesBack', { amount: rupees(Math.max(0, b.money.deposit - charges)) })} />
        ) : null}

        {!!error && <Text style={[s.error, s.pad]} accessibilityRole="alert">{error}</Text>}
        {out && <FaultNote>{t('rentalFault')}</FaultNote>}
        {out && !b.slot && <BigCta label={t('rentalBookReturn')} onPress={() => setReturning(true)} />}
        {done && <Outline label={t('rentalAgain')} onPress={() => router.push('/rent')} />}
        {['reserved', 'paid'].includes(b.status) && (asking ? (
          <View style={s.pad}>
            <Text style={s.strong}>{t('rentalCancelAsk')} {shortDate(b.from)}</Text>
            <Button label={t('sosYesCancel')} variant="danger" disabled={busy} onPress={() => void run(() => bookingAction(b.id, 'cancel'))} />
            <Button label={t('sosKeep')} variant="secondary" onPress={() => setAsking(false)} />
          </View>
        ) : <Outline label={t('rentalCancel')} onPress={() => setAsking(true)} />)}
      </RentalScreen>
    </Screen>
  );
}

const s = StyleSheet.create({
  pad: { paddingHorizontal: 20, paddingTop: 12, gap: 10 },
  title: { fontFamily: theme.fonts.headingX, fontSize: 30, lineHeight: 36, color: theme.colors.ink },
  h2: { fontFamily: theme.fonts.heading, fontSize: 20, color: theme.colors.ink },
  strong: { fontFamily: theme.fonts.bold, fontSize: 17, color: theme.colors.ink },
  text: { fontFamily: theme.fonts.regular, fontSize: 16, color: theme.colors.ink },
  code: { fontFamily: theme.fonts.headingX, fontSize: 48, color: theme.colors.ink },
  muted: { fontFamily: theme.fonts.regular, fontSize: 15, color: theme.colors.muted },
  error: { fontFamily: theme.fonts.semibold, fontSize: 15, color: theme.colors.error },
  link: { fontFamily: theme.fonts.semibold, fontSize: 16, color: theme.colors.primary },
  demo: { minHeight: 48, justifyContent: 'center', alignSelf: 'flex-end', marginRight: 20 },
  input: { minHeight: 52, borderWidth: 1, borderColor: theme.colors.borderInput, borderRadius: theme.radius.input, paddingHorizontal: 14, fontSize: 16, color: theme.colors.ink, backgroundColor: theme.colors.surface },
});
