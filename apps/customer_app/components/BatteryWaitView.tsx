// S7-FE-05 · S7x-02 left: a packed order waiting for a charged drone. Motion S7-M5.
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { BatteryCharging } from 'lucide-react-native';
import { BackButton, Body, Caption, Card, H1, H2, Screen, theme, useMotion } from '@skydrop/ui-native';
import type { BatteryWait } from '../lib/orders';
import { useT } from '../lib/i18n';

export const clock = (iso: string) =>
  new Date(iso).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Kolkata' });

export function BatteryWaitView({ id, wait, onBack }: { id: string; wait: BatteryWait; onBack: () => void }) {
  const t = useT();
  const { timing } = useMotion();
  const [kept, setKept] = useState(false);
  const charged = wait.battery_pct >= wait.needed_pct;

  const level = useSharedValue(0);
  useEffect(() => {
    level.value = withTiming(Math.min(100, wait.battery_pct), timing('big'));
  }, [level, wait.battery_pct, timing]);
  const fill = useAnimatedStyle(() => ({ width: `${level.value}%` }));

  const steps = [t('stepPacked'), t('stepWaitingDrone'), t('stepInFlight'), t('stepArrived')];

  return (
    <Screen>
      <View style={styles.header}>
        <BackButton onPress={onBack} />
        <H1 style={{ fontSize: 24 }}>{t('orderTitle', { id: id.slice(-6).toUpperCase() })}</H1>
      </View>

      <Card style={{ gap: 4 }}>
        <Caption>{t('arrives')}</Caption>
        <H1 style={styles.window}>{`${clock(wait.arrive_from)}–${clock(wait.arrive_to)}`}</H1>
        <Caption>{t('includesWait', { n: wait.wait_min })}</Caption>
      </Card>

      <View style={styles.steps}>
        {steps.map((label, i) => (
          <View key={label} style={{ flex: 1, gap: 6 }}>
            <View
              style={[
                styles.bar,
                i === 0 && { backgroundColor: theme.colors.success },
                i === 1 && styles.barNow,
              ]}
            />
            <Caption style={[styles.stepText, i < 2 && { color: theme.colors.ink }, i === 1 && { fontFamily: theme.fonts.bold }]}>
              {label}
            </Caption>
          </View>
        ))}
      </View>

      <View style={styles.battery} accessibilityLiveRegion="polite">
        <BatteryCharging size={28} color={charged ? theme.colors.success : theme.hub.droneText} />
        <View style={{ flex: 1, gap: 8 }}>
          <Body style={{ fontFamily: theme.fonts.bold }}>{t('batteryWaitTitle')}</Body>
          <Body style={{ fontSize: 14 }}>
            {t('batteryWaitBody', {
              drone: wait.drone_name,
              have: wait.battery_pct,
              need: wait.needed_pct,
              time: clock(wait.takeoff_at),
            })}
          </Body>
          <View
            style={styles.gauge}
            accessibilityRole="progressbar"
            accessibilityLabel={t('batteryBar', { have: wait.battery_pct, need: wait.needed_pct })}
          >
            <Animated.View style={[styles.gaugeFill, charged && { backgroundColor: theme.colors.success }, fill]} />
            <View style={[styles.tick, { left: `${Math.min(99, wait.needed_pct)}%` }]} />
          </View>
        </View>
      </View>

      {!kept && (
        <Card style={styles.bikeRow}>
          <Body style={{ flex: 1, fontSize: 14 }}>
            {t('bikeFaster')}{' '}
            <Body style={{ fontSize: 14, fontFamily: theme.fonts.bold }}>
              {t('minuteRange', { range: wait.bike_range_min.join('–') })}
            </Body>
          </Body>
          <Pressable accessibilityRole="button" onPress={() => setKept(true)} style={styles.keep}>
            <Body style={{ fontSize: 14, fontFamily: theme.fonts.semibold }}>{t('keepDrone')}</Body>
          </Pressable>
        </Card>
      )}

      <View style={{ flex: 1 }} />
      <Caption style={{ textAlign: 'center' }}>{t('reserveNote')}</Caption>
      <H2 style={styles.sim}>{t('simulatedData')}</H2>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 14 },
  window: { fontSize: 30 },
  steps: { flexDirection: 'row', gap: 12, marginVertical: 18, alignItems: 'flex-start' },
  bar: { height: 6, borderRadius: 3, backgroundColor: theme.colors.sand },
  barNow: { backgroundColor: theme.colors.accent },
  stepText: { fontSize: 12 },
  battery: { flexDirection: 'row', gap: 12, padding: 14, borderRadius: theme.radius.card, backgroundColor: theme.hub.droneTint, marginBottom: 14 },
  gauge: { height: 8, borderRadius: 4, backgroundColor: theme.colors.surface },
  gaugeFill: { height: 8, borderRadius: 4, backgroundColor: theme.modes.drone },
  tick: { position: 'absolute', top: -3, width: 2, height: 14, backgroundColor: theme.colors.ink },
  bikeRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  keep: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 14, borderRadius: 24, borderWidth: 1, borderColor: theme.colors.borderStrong },
  sim: { textAlign: 'center', fontSize: 12, marginTop: 8, color: theme.colors.muted },
});
