import { preview } from '../visual/seed';
import Animated, { FadeIn } from 'react-native-reanimated';
import { haptics, useMotion, Field, ModeBadge, theme } from '@skydrop/ui-native';
import { Scene } from '@skydrop/ui-native/src/art';
import { useState } from 'react';
import { Switch, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { formatPaise, ApiError } from '@skydrop/shared';
import { useAppStore } from '../lib/store';
import { quoteCart, createOrder } from '../lib/catalog';
import { uuidv4 } from '../lib/uuid';
import { useT } from '../lib/i18n';

import { api } from '../lib/api';
import { payByCard } from '../lib/card';
import {
  CheckoutChoose,
  CheckoutConfirming,
  CheckoutDeclined,
  OptionRow,
} from '../components/design/RC06';
import { scenes } from '../components/design/scenes-rc06';

// One Idempotency-
// Key per checkout attempt, reused across retries.
export default function Checkout() {
  const router = useRouter();
  const t = useT();
  const drop = useAppStore((s) => s.defaultDropPoint);
  const cart = useAppStore((s) => s.cart);
  const rxId = useAppStore((s) => s.rxId);
  const clearCart = useAppStore((s) => s.clearCart);

  const { reduced } = useMotion();
  const [complete, setComplete] = useState(false);
  const [card, setCard] = useState(
    preview('C09', 'S5x-01--choose', 'S5x-01--confirming', 'S5x-01--declined'),
  );
  const [locked, setLocked] = useState(false);
  const [confirming, setConfirming] = useState(preview('S5x-01--confirming'));
  const [priority, setPriority] = useState(false);
  const [notes, setNotes] = useState('');
  const [noteOpen, setNoteOpen] = useState(false);
  const [busy, setBusy] = useState(preview('S5x-01--confirming'));
  const [error, setError] = useState<string | null>(
    preview('S5x-01--declined') ? t('paymentError') : null,
  );
  const [idempotencyKey] = useState(() => uuidv4());

  const items = cart.map((c) => ({ product_id: c.product_id, qty: c.qty }));
  const { data: quote, isFetching } = useQuery({
    queryKey: ['quote', drop?.id, cart.map((c) => `${c.product_id}:${c.qty}`).join(','), priority],
    enabled: !!drop && cart.length > 0,
    queryFn: () => quoteCart({ drop_point_id: drop!.id, items, priority }),
  });

  const place = async () => {
    if (!drop || busy) return;
    setBusy(true);
    setError(null);
    try {
      setLocked(true);
      const order = await createOrder(
        {
          drop_point_id: drop.id,
          items,
          priority,
          prescription_file_id: quote?.needs_prescription ? rxId : null,
          payment_method: card ? 'card' : 'demo',
          notes: notes || null,
        },
        idempotencyKey,
      );
      if (order.payment.method === 'card' && order.payment.status !== 'paid') {
        await payByCard(order.id);
        setConfirming(true);
        let paid = false;
        for (let attempt = 0; attempt < 15; attempt++) {
          await new Promise((resolve) => setTimeout(resolve, 2000));
          const current = await api.get<{ payment: { status: string } }>(
            `/api/v1/orders/${order.id}`,
          );
          if (current.payment.status === 'paid') {
            paid = true;
            break;
          }
        }
        if (!paid) {
          setError(t('paymentPending'));
          return;
        }
      }
      if (order.payment.method === 'card') {
        setComplete(true);
        haptics.success();
        await new Promise((resolve) => setTimeout(resolve, reduced ? 150 : 450));
      }
      clearCart();
      router.replace(`/orders/${order.id}/track`);
    } catch (e) {
      haptics.error();
      if (e instanceof ApiError && e.code === 'STOCK_CHANGED') {
        setError(t('errStockChanged'));
        setTimeout(() => router.replace('/cart'), 1200);
      } else if (e instanceof ApiError) {
        setError(e.message);
      } else {
        setError(t(card ? 'paymentError' : 'errPlaceOrder'));
      }
    } finally {
      setConfirming(false);
      setBusy(false);
    }
  };

  const total = quote ? formatPaise(quote.total_paise) : undefined;
  const frame = {
    title: t('payTitle'),
    amount: total,
    banner: card ? t('testStripe') : t('testMode'),
    onBack: () => router.back(),
  };
  const body =
    confirming || complete ? (
      <CheckoutConfirming
        {...frame}
        heading={t(complete ? 'stepPaid' : 'payWaitTitle')}
        sub={t('payWaitSub')}
        steps={[
          { label: t('stepOrder'), done: true },
          { label: t('stepCard'), done: true },
          { label: t('stepPaid'), value: complete ? undefined : t('stepWaiting'), done: complete },
        ]}
      />
    ) : error && locked && card ? (
      <CheckoutDeclined
        {...frame}
        heading={t('payNotDone')}
        sub={error}
        primary={{
          label: total ? t('retryCardTotal', { total }) : t('retryCard'),
          disabled: !quote || busy || isFetching,
          onPress: place,
        }}
        footnote={t('pharmacistNote')}
      />
    ) : (
      <CheckoutChoose
        {...frame}
        title={t('checkout')}
        amount={undefined}
        total={total}
        rows={cart.map((i): [string, string] => [
          `${i.name} × ${i.qty}`,
          formatPaise(i.price_paise * i.qty),
        ])}
        delivery={quote ? [t('sumDelivery'), formatPaise(quote.delivery_fee_paise)] : undefined}
        extraRows={
          quote && quote.priority_fee_paise > 0
            ? [[t('sumPriority'), formatPaise(quote.priority_fee_paise)]]
            : undefined
        }
        loading={quote ? undefined : <ActivityIndicator color={theme.colors.primary} />}
        place={{
          art: <Scene xml={scenes.locker} width={54} height={60} />,
          name: drop?.name ?? t('noDropPoint'),
          mode: <ModeBadge mode={quote?.estimate.mode ?? 'drone'} />,
          time: quote
            ? t('arrivesIn', {
                min: quote.estimate.eta_range_min?.join('–') ?? quote.estimate.drone_eta_min,
              })
            : '—',
        }}
        onChange={() => router.push('/drop-point')}
        methods={[
          {
            key: 'card',
            name: t('card'),
            sub: t('cardTest'),
            art: <Scene xml={scenes.card} width={76} height={51.5} />,
            on: card,
            disabled: locked,
            onPress: () => setCard(true),
          },
          {
            key: 'demo',
            name: t('demoShort'),
            sub: t('demoShortSub'),
            art: <Scene xml={scenes.demoReceipt} width={44} height={61} />,
            on: !card,
            disabled: locked,
            onPress: () => setCard(false),
          },
        ]}
        options={
          <>
            <OptionRow
              icon="time"
              label={`${t('priorityDelivery')} · ${
                quote?.priority_fee_paise
                  ? t('priorityFee', { fee: formatPaise(quote.priority_fee_paise) })
                  : t('fasterHandling')
              }`}
              right={
                <Switch
                  accessibilityLabel={t('priorityDelivery')}
                  disabled={locked}
                  value={priority}
                  onValueChange={setPriority}
                  trackColor={{ true: theme.colors.accent }}
                />
              }
            />
            {noteOpen ? (
              <Field
                label={t('notesLabel')}
                value={notes}
                onChangeText={setNotes}
                placeholder={t('notesPlaceholder')}
                maxLength={200}
                multiline
                autoFocus
              />
            ) : (
              <OptionRow icon="note" label={t('notesLabel')} onPress={() => setNoteOpen(true)} />
            )}
          </>
        }
        error={error ?? undefined}
        cta={{
          label:
            locked && card
              ? t('retryCard')
              : busy
                ? t('sending')
                : total
                  ? t('payTotal', { total })
                  : t('pay'),
          disabled: !quote || busy || isFetching,
          onPress: place,
        }}
        footnote={t('pharmacistNote')}
      />
    );

  return (
    <Animated.View
      key={confirming || complete ? 'confirming' : error && locked && card ? 'declined' : 'choose'}
      entering={reduced ? undefined : FadeIn.duration(150)}
      style={{ flex: 1 }}
    >
      {body}
    </Animated.View>
  );
}
