import { preview } from '../../../visual/seed';
import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import QRCode from 'react-native-qrcode-svg';
import { BackButton, Card, Caption, H2, Screen, Button, DeliveredDrop, theme } from '@skydrop/ui-native';
import { getOrder, getHandoff, rateOrder } from '../../../lib/orders';
import { useOrderSocket, type OrderMsg } from '../../../lib/useOrderSocket';

export default function Collect() {
  const router=useRouter();
  const { id: routeId } = useLocalSearchParams<{ id: string }>();
  const id = preview() ? 'ord_2417' : routeId;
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
    if (m.type === 'order_status') {
      if(m.status==='delivered') setDelivered(true);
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

  const ground = order.data.mode === 'bike' || order.data.mode === 'walk';
  if (delivered) {
    return (
      <Screen>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <DeliveredDrop>
            <Text style={styles.sub}>
              {order.data.delivered_at ? `Collected at ${new Date(order.data.delivered_at).toLocaleTimeString()}` : 'Thank you!'}
            </Text>
            {!rated ? (
              <View style={styles.rateBox}>
                <Text style={styles.rateLabel}>Rate your delivery</Text>
                <View style={styles.stars}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Pressable key={n} onPress={() => setStars(n)} hitSlop={6} accessibilityLabel={`${n} stars`}>
                      <Text style={[styles.star, { color: n <= stars ? theme.colors.accent : '#E3DED4' }]}>★</Text>
                    </Pressable>
                  ))}
                </View>
                <Button label="Send rating" onPress={submitRating} disabled={stars < 1} />
              </View>
            ) : (
              <Text style={styles.sub}>Thanks for the feedback!</Text>
            )}
          </DeliveredDrop>
        </View>
        <Text style={styles.simNote}>Simulated data</Text>
      </Screen>
    );
  }

  if (!ready) {
    return (
      <Screen>
        <View style={{gap:14}}>
          <BackButton onPress={()=>router.back()}/>
          <Text style={styles.title}>Collection code</Text>
          <Caption>{order.data.drop_point.name}</Caption>
          <Card style={{alignItems:'center',gap:16,paddingVertical:30}}>
            <View style={{backgroundColor:theme.colors.surfaceAlt,borderRadius:60,padding:26}}>
              <Ionicons name="lock-closed-outline" size={54} color={theme.colors.primary}/>
            </View>
            <H2 style={{textAlign:'center',maxWidth:280}}>Code will appear when the {ground?'delivery':'drone'} is on the way</H2>
            <Caption>{order.data.status_label}</Caption>
            <View style={{flexDirection:'row',gap:10}}>
              {[0,1,2,3].map(i=><View key={i} style={{backgroundColor:theme.colors.sand,width:46,height:56,borderRadius:14}}/>)}
            </View>
          </Card>
        </View>
        <View style={{flex:1}}/>
        <Button variant="secondary" label="Track order" onPress={()=>router.replace({pathname:'/orders/[id]/track',params:{id:id!}})}/>
        <Text style={styles.simNote}>Simulated data</Text>
      </Screen>
    );
  }

  return (
    <Screen>
      <Text style={styles.title}>{ground ? 'Show this code to your rider' : 'Show this at the locker'}</Text>
      <Text style={styles.sub}>{ground ? 'Share only when you receive your order.' : 'Scan the QR or enter the 4-digit code.'}</Text>
      {handoff.isLoading || !handoff.data ? (
        <ActivityIndicator color={theme.colors.primary} style={{ marginTop: 40 }} />
      ) : (
        <View style={{ alignItems: 'center', gap: 18, marginTop: 24 }}>
          <View style={styles.codeRow}>
            {handoff.data.otp.split('').map((d, i) => (
              <View key={i} style={styles.codeBox}><Text style={styles.codeDigit}>{d}</Text></View>
            ))}
          </View>
          {!ground && <>
          <View style={styles.qrWrap} testID="qr">
            <QRCode value={handoff.data.qr_payload} size={180} />
          </View>
          {handoff.data.locker_slot && (
            <View style={styles.slotChip}><Text style={styles.slotText}>Locker {handoff.data.locker_slot}</Text></View>
          )}
          <View style={styles.safetyCard}>
            <Text style={styles.safety}>Stay 5 m away until the drone leaves.</Text>
          </View>
          </>}
        </View>
      )}
      <View style={{ flex: 1 }} />
      <Text style={styles.simNote}>Simulated data</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontFamily: theme.fonts.heading, fontSize: 24, color: theme.colors.ink },
  sub: { fontFamily: theme.fonts.regular, color: theme.colors.muted, marginTop: 4 },
  err: { color: theme.colors.error },
  codeRow: { flexDirection: 'row', gap: 10 },
  codeBox: { width: 56, height: 68, borderRadius: 14, backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: '#E3DED4', alignItems: 'center', justifyContent: 'center' },
  codeDigit: { fontFamily: theme.fonts.bold, fontSize: 30, color: theme.colors.ink },
  qrWrap: { padding: 16, backgroundColor: '#fff', borderRadius: 20, borderWidth: 1, borderColor: theme.colors.border },
  slotChip: { backgroundColor: theme.colors.surfaceAlt, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 14 },
  slotText: { fontFamily: theme.fonts.bold, fontSize: 16, color: theme.colors.primary },
  safetyCard: { backgroundColor: '#FFF1D6', borderRadius: 16, paddingHorizontal: 16, paddingVertical: 12, alignSelf: 'stretch' },
  safety: { textAlign: 'center', color: '#8A5300', fontFamily: theme.fonts.semibold, fontSize: 14 },
  tick: { width: 76, height: 76, borderRadius: 38, backgroundColor: theme.colors.success, alignItems: 'center', justifyContent: 'center' },
  success: { fontFamily: theme.fonts.headingX, fontSize: 32, color: theme.colors.ink },
  rateBox: { marginTop: 24, alignItems: 'center', gap: 12 },
  rateLabel: { fontFamily: theme.fonts.semibold, color: theme.colors.ink },
  stars: { flexDirection: 'row', gap: 8 },
  star: { fontSize: 40 },
  simNote: { textAlign: 'center', color: theme.colors.muted, marginTop: 16, fontSize: 12 },
});
