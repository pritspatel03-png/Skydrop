// S8x-03 gallery states. The home frame is the design's simplified home around the real card.
import { StyleSheet, Text, View } from 'react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Screen, theme } from '@skydrop/ui-native';
import { RefillCard } from '../components/RefillCard';
import { NO_ADVICE, type RefillSettings } from '../lib/refill';
import RefillReminders from '../app/refill-reminders';

const nothing = () => {};

export function RefillHome() {
  return (
    <Screen>
      <View style={styles.header}>
        <Text style={styles.chip}>Home · Satellite ▾</Text>
        <Text style={styles.avatar}>M</Text>
      </View>
      <Text style={styles.greeting}>Good morning, Meena</Text>
      <RefillCard
        now={new Date('2027-02-20T00:00:00+05:30')}
        onReorder={nothing}
        onNotNow={nothing}
        suggestion={{
          product_id: 'telmi', name: 'Telmisartan 40 mg', price_paise: 4100, runout_from: '2027-02-24', runout_to: '2027-02-26',
          basis: '3 past orders, every ~30 days', needs_prescription: true, prescription_valid_until: '2027-03-15',
        }}
      />
      <Text style={styles.search}>Search medicines, essentials</Text>
      <View style={styles.grid}>
        {['Medicines', 'Upload\nprescription', 'Daily essentials', 'Talk to order'].map((label) => (
          <Text key={label} style={styles.tile}>{label}</Text>
        ))}
      </View>
      <Text style={styles.advice}>{NO_ADVICE}</Text>
    </Screen>
  );
}

const item = (id: string, name: string, next: string | null) => ({
  product_id: id, name, enabled: !!next, regular: !!next, cadence_days: next ? 30 : null, next_date: next, orders: 3,
});
const sample: RefillSettings = {
  days_before: 5,
  items: [item('a', 'Telmisartan 40 mg', '2027-02-24'), item('b', 'Metformin 500 mg', '2027-03-02'), item('c', 'Vitamin D3', null)],
};

export function RefillSettingsFrame() {
  const client = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity } } });
  client.setQueryData(['refill-settings'], sample);
  return (
    <QueryClientProvider client={client}>
      <RefillReminders />
    </QueryClientProvider>
  );
}

const card = { backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.border, overflow: 'hidden' } as const;
const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  chip: { ...card, height: 40, lineHeight: 38, paddingHorizontal: 14, borderRadius: 20, fontFamily: theme.fonts.semibold, fontSize: 15, color: theme.colors.ink },
  avatar: { width: 40, height: 40, lineHeight: 40, borderRadius: 20, textAlign: 'center', overflow: 'hidden', backgroundColor: theme.colors.surfaceAlt, fontFamily: theme.fonts.bold, fontSize: 16, color: theme.colors.primary },
  greeting: { fontFamily: theme.fonts.heading, fontSize: 26, lineHeight: 33, color: theme.colors.ink, marginTop: 14, marginBottom: 14 },
  search: { ...card, height: 52, lineHeight: 50, paddingHorizontal: 14, borderRadius: 16, marginTop: 14, fontFamily: theme.fonts.regular, fontSize: 15, color: theme.colors.muted },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 14 },
  tile: { ...card, width: 170, height: 88, borderRadius: 20, padding: 14, fontFamily: theme.fonts.bold, fontSize: 16, lineHeight: 20, color: theme.colors.ink },
  advice: { fontFamily: theme.fonts.regular, fontSize: 12, lineHeight: 18, color: theme.colors.muted, marginTop: 15 },
});
