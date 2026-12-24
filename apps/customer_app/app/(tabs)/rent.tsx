// S9-FE-08 · S9x-05: browse, pick dates on the Line, pay. The deposit is charged and refunded, never "held".
import { ApiError } from '@skydrop/shared';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Button, Screen, theme, Shimmer, haptics } from '@skydrop/ui-native';
import { ItemArt, RentBrowse, RentCta, RentDates, RentHeader, RentPay } from '../../components/design/S9x05';
import { rupees } from '../../lib/shop';
import { useT } from '../../lib/i18n';
import { useAppStore } from '../../lib/store';
import { addDays, availability, bookRental, getQuote, listItems, payBooking, rangeTaken, shortDate, todayIST, type RentItem } from '../../lib/rent';

const CATEGORIES = [['all', 'rentCatAll'], ['health', 'rentCatHealth'], ['study', 'rentCatStudy'], ['tools', 'rentCatTools'], ['events', 'rentCatTrips']] as const;
const mondayOf = (d: string) => addDays(d, -((new Date(d + 'T00:00:00Z').getUTCDay() + 6) % 7));

export default function Rent() {
  const t = useT();
  const router = useRouter();
  const user = useAppStore((x) => x.user);
  const [item, setItem] = useState<RentItem | null>(null);
  const [step, setStep] = useState<'dates' | 'checkout'>('dates');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const today = todayIST();
  const monday = mondayOf(today);
  const [start, setStart] = useState(monday);
  const [category, setCategory] = useState<(typeof CATEGORIES)[number][0]>('all');
  const [searching, setSearching] = useState(false);
  const [search, setSearch] = useState('');

  const items = useQuery({ queryKey: ['rent-items'], queryFn: listItems });
  const taken = useQuery({ queryKey: ['rent-taken', item?.id, start], enabled: !!item, queryFn: () => availability(item!.id, start, addDays(start, 62)) });
  const quote = useQuery({ queryKey: ['rent-quote', item?.id, from, to], enabled: !!item && !!to, queryFn: () => getQuote(item!.id, from, to), retry: false });
  const clash = from && to ? rangeTaken(from, to, taken.data?.taken ?? []) : undefined;

  const [nearest, setNearest] = useState<{ from: string; to: string }[]>([]);
  const open = (i: RentItem | null) => { setNearest([]); setItem(i); setStep('dates'); setFrom(''); setTo(''); setError(''); };
  const pick = (d: string) => {
    haptics.light();
    if (!from || to || d <= from) { setFrom(d); setTo(''); return; }
    setTo(d);
    if (rangeTaken(from, d, taken.data?.taken ?? [])) haptics.error();
  };
  const pay = async (method: 'card' | 'demo') => {
    setBusy(true);
    setError('');
    try {
      const b = await bookRental(item!.id, from, to);
      try {
        await payBooking(b.id, method);
      } finally {
        open(null);
        router.push(`/rentals/${b.id}`); // an unpaid booking stays held for 15 minutes there
      }
    } catch (e) {
      setError((e as Error).message);
      if (e instanceof ApiError && e.code === 'DATES_TAKEN') {
        setNearest((e.details.nearest as { from: string; to: string }[] | undefined) ?? []);
        setStep('dates');
        void taken.refetch();
      }
    } finally {
      setBusy(false);
    }
  };

  if (!item) {
    const all = items.data?.items ?? [];
    const found = all.filter((i) => (category === 'all' || i.category === category) && i.name.toLowerCase().includes(search.trim().toLowerCase()));
    return (
      <Screen padded={false}>
        <RentBrowse
          title={t('rentTitle')}
          search={{ label: t('rentSearch'), onPress: () => { setSearching(!searching); setSearch(''); } }}
          searchBox={searching ? <TextInput autoFocus style={s.input} value={search} onChangeText={setSearch} placeholder={t('rentSearch')} accessibilityLabel={t('rentSearch')} /> : null}
          tabs={CATEGORIES.map(([key, label]) => ({ key, label: t(label), on: key === category, onPress: () => setCategory(key) }))}
          status={
            <>
              {items.isLoading && <View style={{ padding: 20, gap: 8 }}>{[0, 1, 2].map((i) => <Shimmer key={i} style={{ height: 150 }} />)}</View>}
              {items.isError && <View style={{ padding: 20, gap: 12 }}><Text style={s.text}>{(items.error as Error).message}</Text><Button label={t('retry')} onPress={() => void items.refetch()} /></View>}
              {!!error && <Text accessibilityRole="alert" style={[s.text, { padding: 20 }]}>{error}</Text>}
              {items.data && !found.length && <Text style={[s.text, { padding: 20 }]}>{t('rentEmpty')}</Text>}
            </>
          }
          tiles={found.map((i) => {
            const week = t('rentWeek', { price: rupees(i.prices.week) });
            const day = t('rentDay', { price: rupees(i.prices.day) });
            return { id: i.id, name: i.name, week, day, label: `${i.name}, ${day}, ${week}`, onPress: () => open(i) };
          })}
          minimum={t('rentMinimum')}
        />
      </Screen>
    );
  }

  const q = quote.data;
  const back = { label: t('rentBack'), onPress: () => (step === 'checkout' ? setStep('dates') : open(null)) };
  const long = (d: string) => new Date(d + 'T00:00:00Z').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }).replace(',', '');
  // The same sum the server quotes: days at the day price, never over a week, never under the minimum.
  const rentOf = (days: number) => rupees(Math.max(days >= 7 ? item.prices.week : Math.min(days * item.prices.day, item.prices.week), 9900));
  const lastDay = from && to ? Math.round((Date.parse(to) - Date.parse(from)) / 86400_000) : 0;
  const quick = (days: number, label: 'rentThreeDays' | 'rentOneWeek') => ({
    label: t(label, { price: rentOf(days) }),
    on: lastDay === days,
    onPress: () => {
      const first = from || addDays(today, 1);
      setFrom(first);
      setTo(addDays(first, days));
    },
  });
  return (
    <Screen padded={false}>
      {step === 'checkout' && q ? (
        <RentPay
          header={<RentHeader back={back} title={t('rentCheckout')} />}
          art={<ItemArt id={item.id} width={134} />}
          payLabel={t('rentPayToday')}
          payToday={rupees(q.pay_today)}
          split={{ cost: q.rental_cost, back: q.deposit }}
          cost={{ label: t('rentCostLabel'), value: rupees(q.rental_cost) }}
          back={{ label: t('rentBackLabel'), value: rupees(q.deposit) }}
          lines={[
            { label: t('rentLineRent', { from: long(from), to: long(to) }), value: rupees(q.rent) },
            { label: t('rentLineDelivery'), value: rupees(q.delivery) },
            { label: t('rentLinePickup'), value: rupees(q.pickup) },
            { label: t('rentLineDeposit'), value: rupees(q.deposit) },
          ]}
          depositTitle={t('rentYourDeposit')}
          deposit={`${t('rentComesBack', { deposit: rupees(q.deposit) })} ${t('rentWear')}`}
          late={t('rentLate', { day: rupees(q.late_fee_per_day), cap: rupees(q.late_fee_cap) })}
          cancel={t('rentCancelRule')}
        >
          {!!error && <Text style={s.error} accessibilityRole="alert">{error}</Text>}
          {user ? (
            <>
              <RentCta label={t('rentPay', { amount: rupees(q.pay_today) })} disabled={busy} onPress={() => void pay('card')} />
              <Pressable accessibilityRole="button" disabled={busy} style={s.demo} onPress={() => void pay('demo')}>
                <Text style={s.link}>{t('rentPayDemo')}</Text>
              </Pressable>
            </>
          ) : <RentCta label={t('rentSignIn')} onPress={() => router.push('/login')} />}
        </RentPay>
      ) : (
        <RentDates
          header={<RentHeader back={back} title={item.name} />}
          art={<ItemArt id={item.id} width={128} />}
          title={from && to ? t('rentRange', { from: long(from), to: long(to) }) : t('rentPickDates')}
          sub={from && to ? t('rentBackBy', { days: lastDay }) : from ? t('rentPickEnd') : t('rentPickStart')}
          calendar={{
            start, from, to, today, todayLabel: t('rentToday'),
            weekdays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
            taken: taken.data?.taken ?? [],
            takenLabel: (run) => t('rentTaken', { days: `${shortDate(run.from)}–${shortDate(run.to)}` }),
            dayLabel: (d) => `${shortDate(d)}${rangeTaken(d, d, taken.data?.taken ?? []) ? ', ' + t('rentTaken', { days: '' }) : ''}${d === today ? ', ' + t('rentToday') : ''}`,
            onPick: pick,
          }}
          paging={
            <View style={s.paging}>
              <Pressable accessibilityRole="button" style={s.tap} disabled={start <= monday} onPress={() => setStart(addDays(start, -35))}>
                <Text style={[s.link, start <= monday && { opacity: 0.4 }]}>{t('rentPrevMonth')}</Text>
              </Pressable>
              <Pressable accessibilityRole="button" style={s.tap} onPress={() => setStart(addDays(start, 35))}>
                <Text style={s.link}>{t('rentNextMonth')}</Text>
              </Pressable>
            </View>
          }
          quick={[quick(3, 'rentThreeDays'), quick(7, 'rentOneWeek')]}
          messages={
            <View style={s.messages}>
              {taken.isError && <Button label={`${t('sosError')} ${t('retry')}`} variant="secondary" onPress={() => void taken.refetch()} />}
              {nearest.map((n) => (
                <Button key={n.from} variant="secondary" label={t('rentNearest', { days: `${shortDate(n.from)}–${shortDate(n.to)}` })}
                  onPress={() => { setFrom(n.from); setTo(n.to); setStart(mondayOf(n.from)); setNearest([]); setError(''); }} />
              ))}
              {!!error && <Text style={s.error} accessibilityRole="alert">{error}</Text>}
              {clash && <Text style={s.error} accessibilityRole="alert">{t('rentTaken', { days: `${shortDate(clash.from)}–${shortDate(clash.to)}` })}</Text>}
              {quote.isError && <Text style={s.error} accessibilityRole="alert">{(quote.error as Error).message}</Text>}
            </View>
          }
          about={t('rentAbout', { parts: item.parts.join(', '), deposit: rupees(item.prices.deposit), cleaning: item.cleaning })}
          cta={{
            label: q && !clash ? t('rentContinueFor', { price: rupees(q.rent) }) : t('rentContinue'),
            disabled: !q || !!clash,
            onPress: () => setStep('checkout'),
          }}
        />
      )}
    </Screen>
  );
}

const s = StyleSheet.create({
  text: { fontFamily: theme.fonts.regular, fontSize: 16, lineHeight: 22, color: theme.colors.ink },
  error: { fontFamily: theme.fonts.semibold, fontSize: 15, color: theme.colors.error },
  link: { fontFamily: theme.fonts.semibold, fontSize: 16, color: theme.colors.primary },
  input: { minHeight: 48, margin: 20, marginTop: 8, borderWidth: 1, borderColor: theme.colors.borderInput, borderRadius: theme.radius.input, paddingHorizontal: 14, fontFamily: theme.fonts.regular, fontSize: 16, color: theme.colors.ink, backgroundColor: theme.colors.surface },
  tap: { minHeight: 48, minWidth: 48, justifyContent: 'center' },
  paging: { flexDirection: 'row', justifyContent: 'space-between', marginHorizontal: 20 },
  messages: { gap: 8, marginHorizontal: 20 },
  demo: { minHeight: 48, alignItems: 'center', justifyContent: 'center', marginTop: -12 },
});
