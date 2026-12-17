import { payByCard } from '../lib/card';
import { api } from '../lib/api';
import { initStripe, initPaymentSheet, presentPaymentSheet } from '@stripe/stripe-react-native';

jest.mock('../lib/api', () => ({ api: { post: jest.fn() } }));
jest.mock('@stripe/stripe-react-native', () => ({
  initStripe: jest.fn(),
  initPaymentSheet: jest.fn(),
  presentPaymentSheet: jest.fn(),
}));

beforeEach(() => {
  jest.resetAllMocks();
  jest.mocked(api.post).mockResolvedValue({ publishable_key: 'pk_test_sample', client_secret: 'fixture' });
  jest.mocked(initPaymentSheet).mockResolvedValue({});
  jest.mocked(presentPaymentSheet).mockResolvedValue({});
});

it('requests an intent for the order and presents the native sheet', async () => {
  await payByCard('ord_sample');
  expect(api.post).toHaveBeenCalledWith('/api/v1/payments/stripe/intent', { order_id: 'ord_sample' });
  expect(initPaymentSheet).toHaveBeenCalledWith(expect.objectContaining({
    paymentIntentClientSecret: 'fixture', merchantDisplayName: 'SkyDrop',
  }));
  expect(presentPaymentSheet).toHaveBeenCalledTimes(1);
  expect(api.post).toHaveBeenCalledTimes(1);
});

it('refuses live credentials before starting Stripe', async () => {
  jest.mocked(api.post).mockResolvedValue({ publishable_key: 'pk_live_sample', client_secret: 'fixture' });
  await expect(payByCard('ord_sample')).rejects.toThrow('Test key required');
  expect(initStripe).not.toHaveBeenCalled();
});

it('propagates cancellation and lets the same order retry', async () => {
  jest.mocked(presentPaymentSheet).mockRejectedValueOnce(new Error('Cancelled'));
  await expect(payByCard('ord_retry')).rejects.toThrow('Cancelled');
  await payByCard('ord_retry');
  expect(presentPaymentSheet).toHaveBeenCalledTimes(2);
  expect(api.post).toHaveBeenLastCalledWith('/api/v1/payments/stripe/intent', { order_id: 'ord_retry' });
});
