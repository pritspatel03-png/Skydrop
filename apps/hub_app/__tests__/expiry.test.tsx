// S7-FE-04: the expiry screen on a tablet (S7x-07) and a phone (S7x-08).
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import Expiry from '../app/expiry';
import { api } from '../lib/api';

jest.mock('../lib/api', () => ({ api: { get: jest.fn(), post: jest.fn() } }));
let mockSize = { width: 1280, height: 800, scale: 1, fontScale: 1 };
jest.mock('react-native/Libraries/Utilities/useWindowDimensions', () => ({ __esModule: true, default: () => mockSize }));

const item = (batch_id: string, name: string, suggestion: string, days_left: number) => ({
  batch_id, name, suggestion, days_left, batch_no: 'B1', qty: 4, expiry_date: '2027-01-10',
  target_hub_name: suggestion === 'MOVE_TO_HUB' ? 'Satellite Hub' : null,
  discount_pct: suggestion === 'DISCOUNT' ? 30 : null, discounted: false, value_paise: 40000,
});
const move = item('b1', 'Cough syrup', 'MOVE_TO_HUB', 45);
const give = item('b2', 'Old tablets', 'RETURN_TO_DISTRIBUTOR', -1);
const products = { products: [{ product_id: 'prd_1', name: 'Paracetamol 500mg' }] };

async function open(items: object[]) {
  jest.mocked(api.get).mockImplementation(async (path: string) =>
    (path.endsWith('batches') ? products : { items, waste_avoided_paise_month: 0 }) as never);
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });
  await render(
    <SafeAreaProvider initialMetrics={{ insets: { top: 0, left: 0, right: 0, bottom: 0 }, frame: { x: 0, y: 0, ...mockSize } }}>
      <QueryClientProvider client={client}><Expiry /></QueryClientProvider>
    </SafeAreaProvider>,
  );
}

beforeEach(() => {
  jest.clearAllMocks();
  mockSize = { width: 1280, height: 800, scale: 1, fontScale: 1 };
});

describe('expiry alerts', () => {
  it('tablet: groups the batches and removes one after its action', async () => {
    await open([move, give]);
    expect(await screen.findByText('Cough syrup')).toBeTruthy();
    expect(screen.getByText('All · 2')).toBeTruthy();
    expect(screen.getByText('Expired')).toBeTruthy();
    expect(screen.getByText('Simulated data')).toBeTruthy();
    jest.mocked(api.post).mockResolvedValue({ items: [give], waste_avoided_paise_month: 40000 } as never);
    await act(async () => fireEvent.press(screen.getByText('Move to Satellite Hub')));
    expect(api.post).toHaveBeenCalledWith('/api/v1/hub/expiry-alerts', { batch_id: 'b1' });
    expect(screen.queryByText('Cough syrup')).toBeNull();
    expect(screen.getByText('Waste avoided this month: ₹400')).toBeTruthy();
  });

  it('phone: shows one group at a time', async () => {
    mockSize = { width: 390, height: 844, scale: 1, fontScale: 1 };
    await open([move, give]);
    expect(await screen.findByText('Cough syrup')).toBeTruthy();
    expect(screen.queryByText('Old tablets')).toBeNull();
    await act(async () => fireEvent.press(screen.getByText('Return')));
    expect(screen.getByText('Old tablets')).toBeTruthy();
  });

  it('says when nothing is close to expiry', async () => {
    await open([]);
    expect(await screen.findByText('Nothing is close to expiry')).toBeTruthy();
  });

  it('will not save a batch with a past date', async () => {
    await open([]);
    await act(async () => fireEvent.press(await screen.findByText('+ Add batch')));
    await act(async () => fireEvent.changeText(screen.getByLabelText('Expiry date'), '01/2020'));
    expect(screen.getByText('This date is in the past. Check the strip.')).toBeTruthy();
    await act(async () => fireEvent.press(screen.getByText('Save batch')));
    expect(api.post).not.toHaveBeenCalled();
  });
});
