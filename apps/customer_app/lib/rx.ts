import { useQuery } from '@tanstack/react-query';
import { api } from './api';
import { useAppStore } from './store';
import type { CartItem } from './store';

type Product = Omit<CartItem, 'qty'>;
export interface Rx {
  id: string;
  status: string;
  pharmacist_note: string | null;
  order_id: string | null;
  lines?: string[];
  items: (CartItem & { id: string; generic_offer: Product | null; accepted: boolean | null })[];
}
export function usePrescription() {
  const id = useAppStore((s) => s.rxId);
  return useQuery({
    queryKey: ['prescription', id],
    enabled: !!id,
    queryFn: () => api.get<Rx>('/api/v1/prescriptions/' + id),
    refetchInterval: 5000,
  });
}
