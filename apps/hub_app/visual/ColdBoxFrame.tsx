// S8x-05 gallery state: the pack screen with fixed simulated data.
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import Pack from '../app/orders/[id]/pack';

const items = [
  ['ins', 'Insulin glargine pen', 2, 'Fridge 1'],
  ['need', 'Pen needles', 1, 'F2'],
  ['gluc', 'Glucose tablets', 1, 'D4'],
].map(([product_id, name, qty, shelf]) => ({ product_id, name, qty, shelf, weight_g: 100 }));

export function ColdBoxFrame() {
  const client = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity, retry: false } } });
  client.setQueryData(['pick-list', 'ord_2417'], {
    order_id: 'ord_2417', items, expected_weight_g: 400, tolerance_g: 50, prescription_url: null, box: { size: 'S', qr_payload: 'sample' },
  });
  client.setQueryData(['cold-box', 'ord_2417'], {
    required: true, items: ['Insulin glargine pen'], confirmed: null, route_min: 27, outside_c: 34, weather_assumed: false,
    mode: 'bike', recommended: 'insulated_2_packs', drone_paused: true, model_available: true,
    options: [{ box: 'normal', p_excursion: 0.18 }, { box: 'insulated_2_packs', p_excursion: 0.03 }],
  });
  return (
    <QueryClientProvider client={client}>
      <Pack />
    </QueryClientProvider>
  );
}
