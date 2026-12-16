import { useEffect } from 'react';
import { Text, View } from 'react-native';
import Animated, {
  Easing, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming, cancelAnimation,
} from 'react-native-reanimated';
import { useMotion } from './useMotion';

// BRAND-01 B-M1: rotor-spin loader (React Native). Four propellers spin
// (0.45s linear loop); the whole drone hovers ±3px (1.6s). Composed from Views
// so no extra SVG dependency is needed. Reduced motion → static mark + label.

const VIOLET = '#7C6CF2';
const ROTORS: [number, number][] = [
  [0.21, 0.21], [0.79, 0.21], [0.21, 0.79], [0.79, 0.79],
];

function Prop({ s, reduced }: { s: number; reduced: boolean }) {
  const spin = useSharedValue(0);
  useEffect(() => {
    if (reduced) return;
    spin.value = withRepeat(withTiming(360, { duration: 450, easing: Easing.linear }), -1, false);
    return () => cancelAnimation(spin);
  }, [reduced, spin]);
  const style = useAnimatedStyle(() => ({ transform: [{ rotate: `${spin.value}deg` }] }));
  const bar = { position: 'absolute' as const, backgroundColor: VIOLET, borderRadius: s * 0.02 };
  return (
    <Animated.View style={[{ width: s * 0.26, height: s * 0.26, alignItems: 'center', justifyContent: 'center' }, style]}>
      <View style={[bar, { width: s * 0.26, height: s * 0.045 }]} />
      <View style={[bar, { width: s * 0.045, height: s * 0.26 }]} />
    </Animated.View>
  );
}

export function DroneLoader({ size = 56, label = 'Loading…' }: { size?: number; label?: string }) {
  const { reduced } = useMotion();
  const hover = useSharedValue(0);
  useEffect(() => {
    if (reduced) return;
    hover.value = withRepeat(
      withSequence(
        withTiming(3, { duration: 800, easing: Easing.inOut(Easing.ease) }),
        withTiming(-3, { duration: 800, easing: Easing.inOut(Easing.ease) }),
      ), -1, true);
    return () => cancelAnimation(hover);
  }, [reduced, hover]);
  const hoverStyle = useAnimatedStyle(() => ({ transform: [{ translateY: hover.value }] }));

  const s = size;
  const ring = s * 0.3;
  return (
    <View testID="drone-loader" style={{ alignItems: 'center', gap: 12 }}>
      <Animated.View style={[{ width: s, height: s }, hoverStyle]}>
        {/* arms */}
        <View style={{ position: 'absolute', left: s * 0.33, top: s * 0.49, width: s * 0.34, height: s * 0.06, backgroundColor: VIOLET, borderRadius: s * 0.03, transform: [{ rotate: '45deg' }] }} />
        <View style={{ position: 'absolute', left: s * 0.33, top: s * 0.49, width: s * 0.34, height: s * 0.06, backgroundColor: VIOLET, borderRadius: s * 0.03, transform: [{ rotate: '-45deg' }] }} />
        {ROTORS.map(([fx, fy], i) => (
          <View key={i} style={{ position: 'absolute', left: fx * s - ring / 2, top: fy * s - ring / 2, width: ring, height: ring, alignItems: 'center', justifyContent: 'center' }}>
            <View style={{ position: 'absolute', width: ring, height: ring, borderRadius: ring / 2, borderWidth: s * 0.055, borderColor: VIOLET, opacity: 0.5 }} />
            <Prop s={ring} reduced={reduced} />
          </View>
        ))}
      </Animated.View>
      <Text style={{ fontSize: 13, color: '#6B7A90' }}>{label}</Text>
    </View>
  );
}
