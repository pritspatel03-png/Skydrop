// S8-FE-03: refill reminder card and settings.
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import RefillReminders from '../app/refill-reminders';
import { RefillSlot } from '../components/RefillSlot';
import { getRefillSettings, getRefillSuggestions, saveRefill, cardTitle, cardBody, type Suggestion } from '../lib/refill';
import { useAppStore } from '../lib/store';

jest.mock('lucide-react-native', () => ({ RotateCcw: () => null }));
jest.mock('../lib/refill', () => ({
  ...jest.requireActual('../lib/refill'),
  getRefillSettings: jest.fn(),
  getRefillSuggestions: jest.fn(),
  saveRefill: jest.fn(),
}));

const suggestion: Suggestion = {
  product_id: 'prd_t', name: 'Telmisartan 40 mg', price_paise: 4100, runout_from: '2099-01-01', runout_to: '2099-01-03',
  basis: '3 past orders, every ~30 days', needs_prescription: true, prescription_valid_until: '2099-03-10',
};
const items = [
  { product_id: 'prd_t', name: 'Telmisartan 40 mg', enabled: false, regular: true, cadence_days: 30, next_date: '2099-01-01', orders: 3 },
  { product_id: 'prd_d', name: 'Vitamin D3', enabled: false, regular: false, cadence_days: null, next_date: null, orders: 2 },
];
const metrics = { insets: { top: 0, left: 0, right: 0, bottom: 0 }, frame: { x: 0, y: 0, width: 390, height: 844 } };
const show = async (node: React.ReactElement) => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity }, mutations: { gcTime: Infinity } } });
  await render(
    <SafeAreaProvider initialMetrics={metrics}>
      <QueryClientProvider client={client}>{node}</QueryClientProvider>
    </SafeAreaProvider>,
  );
};

beforeEach(() => {
  jest.clearAllMocks();
  useAppStore.setState({ cart: [] });
  jest.mocked(getRefillSuggestions).mockResolvedValue({ items: [suggestion] });
  jest.mocked(getRefillSettings).mockResolvedValue({ days_before: 3, items });
  jest.mocked(saveRefill).mockResolvedValue({ days_before: 5, items });
});

it('words the card from real order history, without advice about doses', () => {
  expect(cardTitle(suggestion, new Date('2098-12-28T00:00:00+05:30'))).toBe('Telmisartan 40 mg may run out in about 4 days');
  expect(cardBody(suggestion)).toBe('Based on your last 3 orders (every 30 days). Your prescription is still valid until March.');
});

it('Reorder fills the cart, and the no-advice line is shown', async () => {
  await show(<RefillSlot place="Home" initial="M" onPlace={() => {}} onProfile={() => {}} greeting="Hello" search={{ label: 'Search', onPress: () => {} }} tiles={[]} />);
  expect(await screen.findByText(/decides doses and changes/)).toBeTruthy();
  await act(async () => fireEvent.press(screen.getByRole('button', { name: /Reorder/ })));
  expect(useAppStore.getState().cart).toEqual([{ product_id: 'prd_t', name: 'Telmisartan 40 mg', price_paise: 4100, qty: 1 }]);
});

it('Not now snoozes that medicine', async () => {
  await show(<RefillSlot place="Home" initial="M" onPlace={() => {}} onProfile={() => {}} greeting="Hello" search={{ label: 'Search', onPress: () => {} }} tiles={[]} />);
  await screen.findByTestId('refill-card');
  await act(async () => fireEvent.press(screen.getByRole('button', { name: 'Not now' })));
  await waitFor(() => expect(saveRefill).toHaveBeenCalledWith({ product_id: 'prd_t', snooze: true }));
});

it('toggles are off by default and save at once', async () => {
  await show(<RefillReminders />);
  const toggle = await screen.findByRole('switch', { name: 'Remind me about Telmisartan 40 mg' });
  expect(toggle.props.accessibilityState.checked).toBe(false);
  expect(screen.getByRole('switch', { name: 'Remind me about Vitamin D3' }).props.accessibilityState.disabled).toBe(true);
  await act(async () => fireEvent.press(toggle));
  await act(async () => fireEvent.press(screen.getByText('5 days before')));
  await waitFor(() => expect(saveRefill).toHaveBeenCalledWith({ product_id: 'prd_t', enabled: true, days_before: 3 }));
  expect(saveRefill).toHaveBeenCalledWith({ days_before: 5 });
});

it('shows an error state with a way to retry', async () => {
  jest.mocked(getRefillSettings).mockRejectedValue(new Error('down'));
  await show(<RefillReminders />);
  expect(await screen.findByRole('button', { name: 'Try again' })).toBeTruthy();
});
