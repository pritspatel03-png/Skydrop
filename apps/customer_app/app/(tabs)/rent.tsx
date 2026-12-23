// S9-FE-08 · S9x-05: browse, pick dates on the Line, pay. The deposit is charged and refunded, never "held".
import { ApiError } from '@skydrop/shared';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { Button, Screen, theme, Shimmer, haptics } from '@skydrop/ui-native';
import { formatPaise } from '@skydrop/shared';
import { Art } from '../../components/Art';
import type { ArtName } from '../../components/artSvg';
import { useT } from '../../lib/i18n';
import { useAppStore } from '../../lib/store';
import { addDays, availability, bookRental, getQuote, listItems, payBooking, rangeTaken, shortDate, todayIST, type RentItem } from '../../lib/rent';

const ART: Record<string, ArtName> = { bp: 'bp-monitor', crutches: 'crutches', calculator: 'calculator', projector: 'projector', toolkit: 'hand-tool-kit', tent2: 'tent' };
const TINT: Record<string, string> = { health: theme.hub.leafTint, study: theme.colors.surfaceAlt, events: theme.colors.sand, tools: theme.hub.marigoldTint };

function Calendar({ month, from, to, today, taken, onPick }: {
  month: string; from: string; to: string; today: string; taken: { from: string; to: string }[]; onPick: (d: string) => void;
}) {
  const t = useT();
  const first = `${month}-01`;
  const lead = (new Date(first + 'T00:00:00Z').getUTCDay() + 6) % 7; // weeks start on Monday
  const days = [...Array(lead).fill(''), ...Array.from({ length: 31 }, (_, i) => addDays(first, i)).filter((d) => d.startsWith(month))];
  return (
    <View style={s.grid}>
      {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => <Text key={d} style={[s.muted, s.weekday]} importantForAccessibility="no">{d}</Text>)}
      {days.map((d, i) => {
        if (!d) return <View key={i} style={s.cell} />;
        const past = d < today, full = !!rangeTaken(d, d, taken);
        const end = d === from || d === to, inside = !!from && !!to && d > from && d < to;
        return (
          <Pressable key={d} disabled={past || full} style={[s.cell, inside && s.inside]} onPress={() => onPick(d)}
            accessibilityRole="button" accessibilityState={{ selected: end || inside, disabled: past || full }}
            accessibilityLabel={`${shortDate(d)}${full ? ', ' + t('rentTaken', { days: '' }) : ''}${d === today ? ', ' + t('rentToday') : ''}`}>
            <View style={[s.disc, end && s.end]}>
              <Text style={[s.day, end && { color: theme.colors.surface }, (past || full) && { color: theme.colors.muted }, full && { textDecorationLine: 'line-through' }]}>{Number(d.slice(8))}</Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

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
  const [month, setMonth] = useState(today.slice(0, 7));

  const items = useQuery({ queryKey: ['rent-items'], queryFn: listItems });
  const taken = useQuery({ queryKey: ['rent-taken', item?.id, month], enabled: !!item, queryFn: () => availability(item!.id, `${month}-01`, addDays(`${month}-01`, 62)) });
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
  const move = (n: number) => setMonth(addDays(`${month}-15`, n * 30).slice(0, 7));

  if (!item) {
    return (
      <Screen padded={false}>
        <ScrollView>
          <Text style={[s.title, { padding: 20 }]} accessibilityRole="header">{t('rentTitle')}</Text>
          {items.isLoading && <View style={{ padding: 20, gap: 8 }}>{[0, 1, 2].map((i) => <Shimmer key={i} style={{ height: 150 }} />)}</View>}
          {items.isError && <View style={{ padding: 20, gap: 12 }}><Text style={s.text}>{(items.error as Error).message}</Text><Button label={t('retry')} onPress={() => void items.refetch()} /></View>}
          {!!error && <Text accessibilityRole="alert" style={[s.text, { paddingHorizontal: 20 }]}>{error}</Text>}
          {items.data && !items.data.items.length && <Text style={[s.text, { padding: 20 }]}>{t('rentEmpty')}</Text>}
          <View style={s.catalogue}>
            {items.data?.items.map((i) => (
              <Pressable key={i.id} accessibilityRole="button" style={[s.block, i.id === 'tent2' && { width: '100%' }, { backgroundColor: TINT[i.category] ?? theme.colors.sand }]} onPress={() => open(i)}>
                <Art name={ART[i.id] ?? 'carry-bag'} size={i.id === 'tent2' ? 140 : 96} />
                <Text style={s.name}>{i.name}</Text>
                <Text style={s.price}>{t('rentWeek', { price: formatPaise(i.prices.week) })}</Text>
                <Text style={s.muted}>{t('rentDay', { price: formatPaise(i.prices.day) })}</Text>
              </Pressable>
            ))}
          </View>
        </ScrollView>
      </Screen>
    );
  }

  const q = quote.data;
  return (
    <Screen padded={false}>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 14 }}>
        <Pressable accessibilityRole="button" accessibilityLabel={t('rentBack')} style={s.tap} onPress={() => (step === 'checkout' ? setStep('dates') : open(null))}>
          <ChevronLeft size={26} color={theme.colors.ink} />
        </Pressable>
        <View style={s.head}>
          <Art name={ART[item.id] ?? 'carry-bag'} size={72} />
          <Text style={[s.name, { flex: 1 }]}>{item.name}</Text>
        </View>
        {step === 'dates' ? (
          <>
            <Text style={s.title} accessibilityRole="header">{t('rentPickDates')}</Text>
            <Text style={s.muted}>{!from || to ? t('rentPickStart') : t('rentPickEnd')}</Text>
            <View style={s.monthRow}>
              <Pressable accessibilityRole="button" accessibilityLabel={t('rentPrevMonth')} style={s.tap} disabled={month <= today.slice(0, 7)} onPress={() => move(-1)}><ChevronLeft size={22} color={theme.colors.ink} /></Pressable>
              <Text style={s.price}>{new Date(`${month}-01T00:00:00Z`).toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' })}</Text>
              <Pressable accessibilityRole="button" accessibilityLabel={t('rentNextMonth')} style={s.tap} onPress={() => move(1)}><ChevronRight size={22} color={theme.colors.ink} /></Pressable>
            </View>
            {taken.isError && <Button label={`${t('sosError')} ${t('retry')}`} variant="secondary" onPress={() => void taken.refetch()} />}
            {nearest.map((n) => (
              <Button key={n.from} variant="secondary" label={t('rentNearest', { days: `${shortDate(n.from)}–${shortDate(n.to)}` })}
                onPress={() => { setFrom(n.from); setTo(n.to); setMonth(n.from.slice(0, 7)); setNearest([]); setError(''); }} />
            ))}
            <Calendar month={month} from={from} to={to} today={today} taken={taken.data?.taken ?? []} onPick={pick} />
            {(taken.data?.taken.length ?? 0) > 0 && <Text style={s.muted}>{t('rentTaken', { days: taken.data!.taken.map((x) => `${shortDate(x.from)}–${shortDate(x.to)}`).join(', ') })}</Text>}
            {!!error && <Text style={s.error} accessibilityRole="alert">{error}</Text>}
            {clash && <Text style={s.error} accessibilityRole="alert">{t('rentTaken', { days: `${shortDate(clash.from)}–${shortDate(clash.to)}` })}</Text>}
            {quote.isError && <Text style={s.error} accessibilityRole="alert">{(quote.error as Error).message}</Text>}
            {q && !clash && <Text style={s.price}>{t('rentDays', { days: q.days, rent: formatPaise(q.rent) })}</Text>}
            <Button label={t('rentContinue')} disabled={!q || !!clash} onPress={() => setStep('checkout')} />
            <Text style={s.h2}>{t('rentParts')}</Text>
            <Text style={s.text}>{item.parts.join(', ')}. {item.cleaning}</Text>
          </>
        ) : q ? (
          <>
            <Text style={s.muted}>{t('rentPayToday')}</Text>
            <Text style={s.big}>{formatPaise(q.pay_today)}</Text>
            <View style={s.split} accessible={false}>
              <View style={{ flex: q.rental_cost, backgroundColor: theme.colors.ink }} />
              <View style={{ flex: q.deposit, backgroundColor: theme.colors.success }} />
            </View>
            <Text style={s.price}>{t('rentCost', { cost: formatPaise(q.rental_cost) })}</Text>
            <Text style={[s.price, { color: theme.colors.success }]}>{t('rentComesBack', { deposit: formatPaise(q.deposit) })}</Text>
            {([['rentLineRent', q.rent], ['rentLineDelivery', q.delivery], ['rentLinePickup', q.pickup], ['rentLineDeposit', q.deposit]] as const).map(([key, v]) => (
              <View key={key} style={s.line}><Text style={s.text}>{t(key, { days: q.days })}</Text><Text style={s.text}>{formatPaise(v)}</Text></View>
            ))}
            <Text style={s.muted}>{t('rentLate', { day: formatPaise(q.late_fee_per_day), cap: formatPaise(q.late_fee_cap) })} {t('rentWear')}</Text>
            {!!error && <Text style={s.error} accessibilityRole="alert">{error}</Text>}
            {user ? (
              <>
                <Button label={t('rentPayCard', { amount: formatPaise(q.pay_today) })} loading={busy} disabled={busy} onPress={() => void pay('card')} />
                <Button label={t('rentPayDemo')} variant="secondary" disabled={busy} onPress={() => void pay('demo')} />
              </>
            ) : <Button label={t('rentSignIn')} onPress={() => router.push('/login')} />}
          </>
        ) : null}
      </ScrollView>
    </Screen>
  );
}

const s = StyleSheet.create({
  title: { fontFamily: theme.fonts.headingX, fontSize: 32, lineHeight: 38, color: theme.colors.ink },
  h2: { fontFamily: theme.fonts.heading, fontSize: 20, color: theme.colors.ink },
  name: { fontFamily: theme.fonts.bold, fontSize: 17, color: theme.colors.ink },
  price: { fontFamily: theme.fonts.bold, fontSize: 18, color: theme.colors.ink },
  text: { fontFamily: theme.fonts.regular, fontSize: 16, lineHeight: 22, color: theme.colors.ink },
  muted: { fontFamily: theme.fonts.regular, fontSize: 15, color: theme.colors.muted },
  error: { fontFamily: theme.fonts.semibold, fontSize: 15, color: theme.colors.error },
  big: { fontFamily: theme.fonts.headingX, fontSize: 64, lineHeight: 74, color: theme.colors.ink },
  catalogue: { flexDirection: 'row', flexWrap: 'wrap' },
  block: { width: '50%', padding: 16, gap: 2, minHeight: 190, justifyContent: 'flex-end' },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  tap: { minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center', alignSelf: 'flex-start' },
  monthRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  weekday: { width: `${100 / 7}%`, textAlign: 'center' },
  cell: { width: `${100 / 7}%`, height: 54, alignItems: 'center', justifyContent: 'center' },
  inside: { borderBottomWidth: 4, borderColor: theme.colors.ink },
  disc: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center' },
  end: { backgroundColor: theme.colors.ink },
  day: { fontFamily: theme.fonts.semibold, fontSize: 16, color: theme.colors.ink },
  split: { flexDirection: 'row', height: 6 },
  line: { flexDirection: 'row', justifyContent: 'space-between' },
});
