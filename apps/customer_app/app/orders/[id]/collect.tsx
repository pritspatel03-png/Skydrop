import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Pressable } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import QRCode from 'react-native-qrcode-svg';
import { Screen, Button, theme } from '@skydrop/ui-native';
import { getOrder, getHandoff, rateOrder } from '../../../lib/orders';
import { useOrderSocket, type OrderMsg } from '../../../lib/useOrderSocket';

export default function Collect() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const order = useQuery({ queryKey: ['order', id], queryFn: () => getOrder(id!), enabled: !!id });
  const handoff = useQuery({
    queryKey: ['handoff', id],
    // Only fetch once the drone is on the way; earlier the API returns 409.
    queryFn: () => getHandoff(id!),
    enabled: !!id && !!order.data && ['in_flight', 'arrived', 'delivered'].includes(order.data.status),
  });

  const [delivered, setDelivered] = useState(false);
  const [stars, setStars] = useState(0);
  const [rated, setRated] = useState(false);

  const onMessage = (m: OrderMsg) => {
    if (m.type === 'order_status' && m.status === 'delivered') {
      setDelivered(true);
      void order.refetch();
    }
  };
  useOrderSocket(id!, onMessage, () => order.refetch());

  useEffect(() => {
    if (order.data?.status === 'delivered') setDelivered(true);
  }, [order.data?.status]);

  if (order.isLoading) return <Screen><ActivityIndicator /></Screen>;
  if (!order.data) return <Screen><Text style={styles.err}>Could not load this order.</Text></Screen>;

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

  if (delivered) {
    return (
      <Screen>
        <Text style={styles.success}>Collected 🎉</Text>
        <Text style={styles.sub}>
          {order.data.delivered_at ? `Delivered at ${new Date(order.data.delivered_at).toLocaleTimeString()}` : 'Thank you!'}
        </Text>
        {!rated ? (
          <View style={styles.rateBox}>
            <Text style={styles.rateLabel}>Rate your delivery</Text>
            <View style={styles.stars}>
              {[1, 2, 3, 4, 5].map((n) => (
                <Pressable key={n} onPress={() => setStars(n)}>
                  <Text style={styles.star}>{n <= stars ? '★' : '☆'}</Text>
                </Pressable>
              ))}
            </View>
            <Button label="Send rating" onPress={submitRating} disabled={stars < 1} />
          </View>
        ) : (
          <Text style={styles.sub}>Thanks for the feedback!</Text>
        )}
        <Text style={styles.simNote}>Simulated data</Text>
      </Screen>
    );
  }

  if (!ready) {
    return (
      <Screen>
        <Text style={styles.title}>Collection code</Text>
        <Text style={styles.sub}>Code will appear when the drone is on the way.</Text>
        <Text style={styles.simNote}>Simulated data</Text>
      </Screen>
    );
  }

  return (
    <Screen>
      <Text style={styles.title}>Show this at the locker</Text>
      {handoff.isLoading || !handoff.data ? (
        <ActivityIndicator />
      ) : (
        <>
          <Text style={styles.otp}>{handoff.data.otp}</Text>
          <View style={styles.qrWrap}>
            <QRCode value={handoff.data.qr_payload} size={180} />
          </View>
          {handoff.data.locker_slot && <Text style={styles.slot}>Slot {handoff.data.locker_slot}</Text>}
          <Text style={styles.safety}>Stay 5 m away until the drone leaves.</Text>
        </>
      )}
      <Text style={styles.simNote}>Simulated data</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 22, fontWeight: '700', color: theme.colors.text, marginBottom: 8 },
  sub: { color: theme.colors.text, opacity: 0.6, marginTop: 4 },
  err: { color: theme.colors.error },
  otp: { fontSize: 56, fontWeight: '800', letterSpacing: 8, textAlign: 'center', color: theme.colors.primary, marginVertical: 16 },
  qrWrap: { alignItems: 'center', padding: 16, backgroundColor: '#fff', borderRadius: 16, alignSelf: 'center' },
  slot: { textAlign: 'center', marginTop: 12, fontSize: 18, fontWeight: '600', color: theme.colors.text },
  safety: { textAlign: 'center', marginTop: 16, color: theme.colors.warning, fontWeight: '600' },
  success: { fontSize: 32, fontWeight: '800', color: theme.colors.success, textAlign: 'center', marginTop: 24 },
  rateBox: { marginTop: 32, alignItems: 'center', gap: 12 },
  rateLabel: { color: theme.colors.text, fontWeight: '600' },
  stars: { flexDirection: 'row', gap: 6 },
  star: { fontSize: 40, color: theme.colors.accent },
  simNote: { textAlign: 'center', color: theme.colors.text, opacity: 0.4, marginTop: 'auto', fontSize: 12 },
});
