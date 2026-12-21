// S7-FE-05 · S7x-02 right: kite season banner + bike now / drone later. Motion S7-M6.
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { LinearTransition, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { Body, Caption, H2, theme, useMotion } from '@skydrop/ui-native';
import type { Quote } from '../lib/catalog';
import { useT } from '../lib/i18n';
import { clock } from './BatteryWaitView';

function Kite() {
  const { reduced, easing } = useMotion();
  const turn = useSharedValue(reduced ? 0 : -6);
  const curve = easing();
  useEffect(() => {
    turn.value = reduced ? 0 : -6;
    if (!reduced) turn.value = withRepeat(withTiming(6, { duration: 1000, easing: curve }), -1, true);
  }, [reduced, turn, curve]);
  const sway = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.value}deg` }] }));
  return (
    <Animated.View style={sway}>
      <Svg width={28} height={30} viewBox="0 0 24 26" fill="none" stroke={theme.colors.warningText} strokeWidth={2} strokeLinejoin="round">
        <Path d="M12 2l7 7-7 9-7-9z" />
        <Path d="M12 18c0 3 3 2 2 6" />
      </Svg>
    </Animated.View>
  );
}

// "19:30" today in IST, as an ISO time.
function afterToday(hhmm: string, minutes: number) {
  const day = new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10);
  return new Date(Date.parse(`${day}T${hhmm}:00+05:30`) + minutes * 60000).toISOString();
}

export function KiteChoice({ estimate }: { estimate: Quote['estimate'] }) {
  const t = useT();
  const { reduced } = useMotion();
  // Starts in the usual order, then the bike moves up (S7-M6).
  const [bikeFirst, setBikeFirst] = useState(reduced);
  useEffect(() => {
    const timer = setTimeout(() => setBikeFirst(true), reduced ? 0 : 250);
    return () => clearTimeout(timer);
  }, [reduced]);

  const until = estimate.kite_until;
  const air = estimate.drone_range_min;
  const bike = (
    <Option
      key="bike"
      selected
      title={'● ' + t('bikeNow')}
      sub={t('riderOption')}
      value={t('minuteRange', { range: (estimate.bike_range_min ?? estimate.eta_range_min).join('–') })}
    />
  );
  const drone = until && air ? (
    <Option
      key="drone"
      title={'◆ ' + t('droneAfter', { time: until })}
      sub={t('autoDrone')}
      value={`${clock(afterToday(until, air[0]))}–${clock(afterToday(until, air[1]))}`}
    />
  ) : null;

  return (
    <View style={{ gap: 14 }}>
      <View style={styles.banner} accessibilityRole="alert">
        <Kite />
        <View style={{ flex: 1, gap: 4 }}>
          <Body style={{ fontFamily: theme.fonts.bold }}>{t('kiteTitle')}</Body>
          <Body style={{ fontSize: 14 }}>{`${estimate.kite_message} ${t('kiteDanger')}`}</Body>
        </View>
      </View>
      <H2 style={{ fontSize: 16 }}>{t('howCome')}</H2>
      {bikeFirst ? [bike, drone] : [drone, bike]}
    </View>
  );
}

function Option({ title, sub, value, selected }: { title: string; sub: string; value: string; selected?: boolean }) {
  const { reduced } = useMotion();
  return (
    <Animated.View
      layout={reduced ? undefined : LinearTransition.duration(300)}
      style={[styles.option, selected && styles.selected]}
      accessible
      accessibilityState={{ selected: !!selected }}
    >
      <View style={{ flex: 1 }}>
        <Body style={{ fontFamily: theme.fonts.bold }}>{title}</Body>
        <Caption>{sub}</Caption>
      </View>
      <H2 style={{ fontSize: 18 }}>{value}</H2>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  banner: { flexDirection: 'row', gap: 12, padding: 14, borderRadius: theme.radius.card, borderWidth: 1, borderColor: theme.colors.warning, backgroundColor: theme.colors.warningTint },
  option: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: 18, borderWidth: 1, borderColor: theme.colors.border, backgroundColor: theme.colors.surface },
  selected: { borderWidth: 2, borderColor: theme.colors.warningText, backgroundColor: theme.hub.bikeTint },
});
