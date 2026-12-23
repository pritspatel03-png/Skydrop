import { preview } from '../../../visual/seed';
import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import QRCode from 'react-native-qrcode-svg';
import { Screen, theme } from '@skydrop/ui-native';
import { Art } from '@skydrop/ui-native/src/art';
import { useT } from '../../../lib/i18n';
import { CollectCode, RateView } from '../../../components/design/RC08';
import { getOrder, getHandoff, rateOrder } from '../../../lib/orders';
import { useOrderSocket, type OrderMsg } from '../../../lib/useOrderSocket';

export default function Collect() {
  const router = useRouter();
  const t = useT();
  const { id: routeId } = useLocalSearchParams<{ id: string }>();
  const id = preview() ? 'ord_2417' : routeId;
  const order = useQuery({ queryKey: ['order', id], queryFn: () => getOrder(id!), enabled: !!id });
  const handoff = useQuery({
    queryKey: ['handoff', id],
    // Only fetch once the drone is on the way; earlier the API returns 409.
    queryFn: () => getHandoff(id!),
    enabled:
      !!id && !!order.data && ['in_flight', 'arrived', 'delivered'].includes(order.data.status),
  });

  const [delivered, setDelivered] = useState(false);
  const [stars, setStars] = useState(0);
  const [rated, setRated] = useState(false);

  const onMessage = (m: OrderMsg) => {
    if (m.type === 'order_status') {
      if (m.status === 'delivered') setDelivered(true);
      void order.refetch();
    }
  };
  useOrderSocket(id!, onMessage, () => order.refetch());

  useEffect(() => {
    if (order.data?.status === 'delivered') setDelivered(true);
  }, [order.data?.status]);

  if (order.isLoading)
    return (
      <Screen>
        <ActivityIndicator />
      </Screen>
    );
  if (!order.data)
    return (
      <Screen>
        <Text style={styles.err}>{t('loadOrderError')}</Text>
      </Screen>
    );

  const ready = ['in_flight', 'arrived', 'delivered'].includes(order.data.status);

  async function submitRating() {
    if (stars < 1) return;
    try {
      await rateOrder(id!, stars);
      setRated(true);
    } catch {
      setRated(true); // already rated or not allowed; hide the control either way
    }
  }

  const ground = order.data.mode === 'bike' || order.data.mode === 'walk';
  const back = () => router.back();

  if (delivered) {
    return (
      <RateView
        title={t('howDidItGo')}
        sub={
          order.data.delivered_at
            ? t('collectedAt', { time: hhmm(order.data.delivered_at) })
            : t('thankYou')
        }
        stars={stars}
        onStars={setStars}
        starsText={stars ? t('starsOf', { n: stars }) : undefined}
        thanks={rated ? t('thanksFeedback') : undefined}
        primary={
          rated
            ? undefined
            : {
                label: stars ? t('sendStars', { n: stars }) : t('sendRating'),
                disabled: stars < 1,
                onPress: submitRating,
              }
        }
        footnote={t('simulated')}
      />
    );
  }

  if (!ready) {
    return (
      <CollectCode
        onBack={back}
        art={
          <View style={styles.art}>
            <Art name={ground ? 'bike-rider' : 'locker-front'} width={220} />
          </View>
        }
        title={t('codeTitle')}
        sub={`${order.data.drop_point.name}. ${t(ground ? 'codeLater' : 'codeLaterDrone')}. ${order.data.status_label}`}
        action={{
          label: t('trackOrder'),
          onPress: () => router.replace({ pathname: '/orders/[id]/track', params: { id: id! } }),
        }}
        footnote={t('simulated')}
      />
    );
  }

  const data = handoff.data;
  const slot = data?.locker_slot;
  return (
    <CollectCode
      onBack={back}
      art={
        <View style={styles.art}>
          <Art name={ground ? 'bike-rider' : 'locker-front'} width={220} />
          {slot && !ground ? <Text style={styles.slot}>{slot}</Text> : null}
        </View>
      }
      title={
        ground
          ? t('showRider')
          : slot && order.data.status === 'arrived'
            ? t('inDoor', { slot })
            : t('showAtLocker')
      }
      sub={ground ? t('shareOnReceive') : `${t('scanOrEnter')} ${t('stayBack')}`}
      loading={
        handoff.isLoading || !data ? (
          <ActivityIndicator color={theme.colors.primary} style={styles.spinner} />
        ) : undefined
      }
      code={
        data
          ? {
              label: t(ground ? 'yourCode' : 'typeCode'),
              digits: data.otp,
              hint: ground ? undefined : t('orSquare'),
              square: ground ? undefined : (
                <View testID="qr">
                  <QRCode value={data.qr_payload} size={156} />
                </View>
              ),
            }
          : undefined
      }
      until={
        data?.expires_at ? { title: t('worksUntil', { time: hhmm(data.expires_at) }) } : undefined
      }
      footnote={t('simulated')}
    />
  );
}

const hhmm = (iso: string) =>
  new Date(iso).toLocaleTimeString('en-GB', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
  });

const styles = StyleSheet.create({
  err: { color: theme.colors.error },
  art: { height: 340, alignItems: 'center', justifyContent: 'center', gap: 8 },
  slot: { fontFamily: theme.fonts.heading, fontSize: 24, color: theme.colors.primary },
  spinner: { marginTop: 40 },
});
