// S9-FE-02 · S9x-07: the person, what they have now, then the rows.
import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Screen, theme } from '@skydrop/ui-native';
import { useAppStore } from '../../lib/store';
import { logout } from '../../lib/auth';
import { useT } from '../../lib/i18n';
import { getActivity, isOver } from '../../lib/activity';
import { daysBetween, getBooking, listItems, shortDate, todayIST } from '../../lib/rent';
import { getRefillSettings } from '../../lib/refill';
import { ItemArt } from '../../components/design/S9x05';
import { BagArt, NowRental, PackArt, ProfileView } from '../../components/design/S9x07';

export default function Profile() {
  const t = useT();
  const router = useRouter();
  const user = useAppStore((x) => x.user);
  const drop = useAppStore((x) => x.defaultDropPoint);
  const [busy, setBusy] = useState(false);
  const recent = useQuery({ queryKey: ['activity', 'now'], queryFn: () => getActivity(undefined, undefined, 10), enabled: !!user });
  const now = recent.data?.items.filter((a) => !isOver(a)) ?? [];
  const arriving = now.filter((a) => a.kind === 'order').length;
  const rentalId = now.find((a) => a.kind === 'rental')?.id;
  const rental = useQuery({ queryKey: ['rental', rentalId], queryFn: () => getBooking(rentalId!), enabled: !!rentalId }).data;
  const items = useQuery({ queryKey: ['rent-items'], queryFn: listItems, enabled: !!rentalId }).data?.items;
  const refill = useQuery({ queryKey: ['refill-settings'], queryFn: getRefillSettings, enabled: !!user }).data?.items.filter((i) => i.enabled).length ?? 0;

  const signOut = async () => {
    setBusy(true);
    await logout();
    router.replace('/login');
  };

  const total = rental ? Math.max(1, daysBetween(rental.from, rental.to)) : 1;
  return (
    <Screen padded={false}>
      <ProfileView
        name={user?.name ?? t('profileCustomer')}
        phone={user?.phone ? t('profilePhoneEnds', { last: user.phone.slice(-4) }) : undefined}
        now={rental && ['in_use', 'late', 'return_booked'].includes(rental.status) && (
          <NowRental
            art={<ItemArt id={items?.find((i) => i.name === rental.item.name)?.id ?? ''} width={84} />}
            title={t('profileRentalLeft', { item: rental.item.name, days: rental.days_left })}
            backBy={t('rentalBack', { date: shortDate(rental.to) })}
            done={daysBetween(rental.from, todayIST()) / total}
            onPress={() => router.push(`/rentals/${rental.id}`)}
          />
        )}
        status={recent.isError ? <Text accessibilityRole="alert" style={s.error}>{(recent.error as Error).message}</Text> : null}
        rows={[
          { label: t('profileOrders'), art: <BagArt />, value: arriving ? t('profileArriving', { n: arriving }) : undefined, live: true, onPress: () => router.push('/activity') },
          { label: t('profileAddress'), icon: 'home', value: drop?.name, onPress: () => router.push('/drop-point') },
          { label: t('profilePrescriptions'), art: <PackArt />, onPress: () => router.push('/(tabs)/prescriptions') },
          { label: t('profileRefill'), icon: 'bell', value: refill ? t('profileRefillOn', { n: refill }) : undefined, onPress: () => router.push('/refill-reminders') },
        ]}
        note={t('profileSosKept')}
        signOut={{ label: t('profileLogout'), disabled: busy, onPress: () => void signOut() }}
      />
    </Screen>
  );
}

const s = StyleSheet.create({
  error: { padding: 20, fontFamily: theme.fonts.semibold, fontSize: 15, color: theme.colors.error },
});
