// The refill reminder takes the home hero's place when there is one (S8x-03, S9x-01).
import { useState, type ReactNode } from 'react';
import { useRouter } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Scene } from '@skydrop/ui-native/src/art';
import { getRefillSuggestions, saveRefill, cardBody, cardTitle, NO_ADVICE } from '../lib/refill';
import { rupees } from '../lib/shop';
import { useAppStore } from '../lib/store';
import { useT } from '../lib/i18n';
import { RefillHome } from './design/S8x03';
import { scenes } from './design/scenes-s8x03';

type Frame = Pick<
  Parameters<typeof RefillHome>[0],
  'place' | 'initial' | 'onPlace' | 'onProfile' | 'greeting' | 'search' | 'tiles'
>;

export function RefillSlot({ fallback = null, ...frame }: Frame & { fallback?: ReactNode }) {
  const router = useRouter();
  const t = useT();
  const client = useQueryClient();
  const [hidden, setHidden] = useState<string[]>([]);
  // A reminder is a nicety: if it cannot load, Home stays as it is.
  const query = useQuery({ queryKey: ['refill-suggestions'], queryFn: getRefillSuggestions, retry: false });
  const snooze = useMutation({
    mutationFn: (id: string) => saveRefill({ product_id: id, snooze: true }),
    onSuccess: () => void client.invalidateQueries({ queryKey: ['refill-suggestions'] }),
    onError: () => setHidden([]),
  });
  const suggestion = query.data?.items.find((s) => !hidden.includes(s.product_id));
  if (!suggestion) return <>{fallback}</>;
  const hide = () => setHidden((h) => [...h, suggestion.product_id]);

  return (
    <RefillHome
      {...frame}
      headline={cardTitle(suggestion)}
      art={<Scene xml={scenes.strips} width={196} height={196} />}
      marks={[]}
      detail={cardBody(suggestion)}
      reorder={{
        label: t('refillReorder', { price: rupees(suggestion.price_paise) }),
        onPress: () => {
          const { cart, addToCart } = useAppStore.getState();
          if (!cart.some((c) => c.product_id === suggestion.product_id)) {
            addToCart({ product_id: suggestion.product_id, name: suggestion.name, price_paise: suggestion.price_paise });
          }
          hide();
          router.push('/cart');
        },
      }}
      notNow={{ label: t('notNow'), onPress: () => { hide(); snooze.mutate(suggestion.product_id); } }}
      advice={NO_ADVICE}
    />
  );
}
