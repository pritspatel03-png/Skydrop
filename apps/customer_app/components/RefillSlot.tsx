// The home screen's refill reminder: fetch, show one, reorder or snooze it.
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { theme } from '@skydrop/ui-native';
import { getRefillSuggestions, saveRefill, NO_ADVICE } from '../lib/refill';
import { useAppStore } from '../lib/store';
import { RefillCard } from './RefillCard';

let enteredOn = ''; // slide in at most once a day

export function RefillSlot() {
  const router = useRouter();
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
  const today = new Date().toDateString();
  const [animateIn] = useState(() => enteredOn !== today);
  useEffect(() => {
    if (suggestion) enteredOn = today;
  }, [suggestion, today]);

  if (!suggestion) return null;
  const hide = () => setHidden((h) => [...h, suggestion.product_id]);
  return (
    <View style={{ gap: 8 }}>
      <RefillCard
        key={suggestion.product_id}
        suggestion={suggestion}
        animateIn={animateIn}
        onNotNow={() => { hide(); snooze.mutate(suggestion.product_id); }}
        onReorder={() => {
          const { cart, addToCart } = useAppStore.getState();
          if (!cart.some((c) => c.product_id === suggestion.product_id)) {
            addToCart({ product_id: suggestion.product_id, name: suggestion.name, price_paise: suggestion.price_paise });
          }
          hide();
          router.push('/cart');
        }}
      />
      <Text style={{ fontFamily: theme.fonts.regular, fontSize: 12, lineHeight: 18, color: theme.colors.muted }}>{NO_ADVICE}</Text>
    </View>
  );
}
