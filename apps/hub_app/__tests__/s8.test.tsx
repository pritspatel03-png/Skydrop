// S8-FE-05 cold box before hand-over; S8-FE-04 delivery photo.
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import Pack from '../app/orders/[id]/pack';
import DeliveryPhoto from '../app/orders/[id]/photo';
import { getColdBox, confirmColdBox, uploadDeliveryPhoto, type ColdBox } from '../lib/coldbox';
import { getPickList, packHubOrder } from '../lib/hubOrders';

// The shared mock lacks what the pick-progress bar uses.
Object.assign(require('react-native-reanimated'), { interpolateColor: () => 'transparent' });
let mockSize = { width: 390, height: 844, scale: 2, fontScale: 1 };
jest.mock('react-native/Libraries/Utilities/useWindowDimensions', () => ({ __esModule: true, default: () => mockSize }));
jest.mock('expo-router', () => ({
  useRouter: () => ({ push: jest.fn(), back: jest.fn(), replace: jest.fn() }),
  useLocalSearchParams: () => ({ id: 'ord_s8cold' }),
}));
jest.mock('../lib/coldbox', () => ({
  ...jest.requireActual('../lib/coldbox'),
  getColdBox: jest.fn(), confirmColdBox: jest.fn(), uploadDeliveryPhoto: jest.fn(),
}));
jest.mock('../lib/hubOrders', () => ({
  ...jest.requireActual('../lib/hubOrders'),
  getPickList: jest.fn(), packHubOrder: jest.fn(),
}));
/* eslint-disable @typescript-eslint/no-require-imports -- jest mock factories */
jest.mock('expo-camera', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    CameraView: React.forwardRef((_props: unknown, ref: unknown) => {
      React.useImperativeHandle(ref, () => ({ takePictureAsync: async () => ({ uri: 'file:///p.jpg' }) }));
      return <View />;
    }),
    useCameraPermissions: () => [{ granted: true }, jest.fn()],
  };
});
jest.mock('expo-location', () => ({
  Accuracy: { High: 4 },
  requestForegroundPermissionsAsync: async () => ({ granted: true }),
  getCurrentPositionAsync: async () => ({ coords: { latitude: 23.02, longitude: 72.51 } }),
}));

// The first test loads the whole pack screen: about 4 s alone, more in the full run.
jest.setTimeout(20000);
const metrics = { insets: { top: 0, left: 0, right: 0, bottom: 0 }, frame: { x: 0, y: 0, width: 800, height: 1200 } };
const show = async (node: React.ReactElement) => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity }, mutations: { gcTime: Infinity } } });
  await render(
    <SafeAreaProvider initialMetrics={metrics}>
      <QueryClientProvider client={client}>{node}</QueryClientProvider>
    </SafeAreaProvider>,
  );
};
const cold: ColdBox = {
  required: true, items: ['Insulin glargine pen'], confirmed: null, route_min: 27, outside_c: 34, weather_assumed: false,
  mode: 'bike', recommended: 'insulated_2_packs', drone_paused: true, model_available: true,
  options: [{ box: 'normal', p_excursion: 0.18 }, { box: 'insulated_2_packs', p_excursion: 0.03 }],
};
const press = (node: unknown) => act(async () => fireEvent.press(node as never));

beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(getPickList).mockResolvedValue({
    order_id: 'ord_s8cold', expected_weight_g: 100, tolerance_g: 50, prescription_url: null,
    box: { size: 'S', qr_payload: 'x' },
    items: [{ product_id: 'prd_c', name: 'Insulin glargine pen', qty: 1, shelf: 'F1', weight_g: 100 }],
  });
});

it('blocks hand-over until the cold box is confirmed', async () => {
  jest.mocked(getColdBox).mockResolvedValueOnce(cold).mockResolvedValue({ ...cold, confirmed: { box: 'insulated_2_packs', ice_packs: 2 } });
  jest.mocked(confirmColdBox).mockResolvedValue({});
  jest.mocked(packHubOrder).mockResolvedValue({ id: 'ord_s8cold', status: 'ready', weight_check: 'ok' });
  await show(<Pack />);
  await press(await screen.findByText(/Insulin glargine pen/));
  for (const key of ['0', '.', '1']) await press(screen.getAllByText(key)[0]);

  expect(screen.getByText('Use the insulated box')).toBeTruthy();
  expect(screen.getByText('18%')).toBeTruthy();
  expect(screen.getByText('3%')).toBeTruthy();
  expect(screen.getByText(/Prefer bike today/)).toBeTruthy();
  await press(screen.getByText('Packed, load it'));
  expect(packHubOrder).not.toHaveBeenCalled();

  await press(screen.getByText('Box packed with 2 ice packs'));
  await screen.findByText('✓ Box confirmed with 2 ice packs');
  expect(confirmColdBox).toHaveBeenCalledWith('ord_s8cold', 'insulated_2_packs');
  await press(screen.getByText('Packed, load it'));
  await waitFor(() => expect(packHubOrder).toHaveBeenCalled());
});

it('tablet: asks for every ice pack before the box can be confirmed, then weighs', async () => {
  mockSize = { width: 1194, height: 834, scale: 2, fontScale: 1 };
  jest.mocked(getColdBox).mockResolvedValueOnce(cold).mockResolvedValue({ ...cold, confirmed: { box: 'insulated_2_packs', ice_packs: 2 } });
  jest.mocked(confirmColdBox).mockResolvedValue({});
  await show(<Pack />);
  await press(await screen.findByText('Box packed with 2 ice packs'));
  await press(screen.getByText('Ice pack 1'));
  await press(screen.getByText('Box packed with 2 ice packs'));
  expect(confirmColdBox).not.toHaveBeenCalled();
  await press(screen.getByText('Ice pack 2'));
  await press(screen.getByText('Box packed with 2 ice packs'));
  expect(confirmColdBox).toHaveBeenCalledWith('ord_s8cold', 'insulated_2_packs');
  expect(await screen.findByText('Packed, load it')).toBeTruthy();
  mockSize = { width: 390, height: 844, scale: 2, fontScale: 1 };
});

it('uploads the delivery photo with GPS and time, inside an outline guide', async () => {
  jest.mocked(uploadDeliveryPhoto).mockResolvedValue({ result: 'OK' });
  await show(<DeliveryPhoto />);
  expect(screen.getByTestId('box-outline')).toBeTruthy();
  await press(screen.getByText('Take photo'));
  await press(await screen.findByText('Send photo'));
  expect(uploadDeliveryPhoto).toHaveBeenCalledWith('ord_s8cold', expect.objectContaining({ lat: 23.02, lng: 72.51, captured_at: expect.any(String) }));
  expect(await screen.findByText('✓ Photo sent')).toBeTruthy();
});
