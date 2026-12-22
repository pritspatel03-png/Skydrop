import { api } from './api';

export async function payByCard(orderId: string) {
  await presentSheet(await api.post<SheetIntent>('/api/v1/payments/stripe/intent', { order_id: orderId }));
}

export interface SheetIntent { publishable_key: string; client_secret: string }

export async function presentSheet(intent: SheetIntent) {
  // Load the native SDK only when the customer chooses Card so demo checkout stays usable.
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const stripe: typeof import('@stripe/stripe-react-native') = require('@stripe/stripe-react-native');
  if (!intent.publishable_key.startsWith('pk_test_')) throw new Error('Test key required');
  await stripe.initStripe({ publishableKey: intent.publishable_key, urlScheme: 'skydrop' });
  const sheet = await stripe.initPaymentSheet({
    merchantDisplayName: 'SkyDrop',
    paymentIntentClientSecret: intent.client_secret,
    returnURL: 'skydrop://stripe-redirect',
  });
  if (sheet.error) throw sheet.error;
  const result = await stripe.presentPaymentSheet();
  if (result.error) throw result.error;
}
