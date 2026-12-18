import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  Easing, runOnJS, useAnimatedStyle, useSharedValue, withDelay, withTiming,
} from 'react-native-reanimated';
import { useMotion } from './useMotion';
import { Logo, type LogoTone } from '../Logo';

// BRAND-01 B-M2: splash lift-off. Overlay that continues from the native splash
// (same mark, same background): props spin-up hold → drone lifts 24px & scales
// to 0.9 while the drop detaches and falls → the overlay cross-fades out.
// ≤900ms; reduced motion → cross-fade only. JS overlay (no expo-splash-screen).
export function SplashLiftOff({
  backgroundColor, dropColor = '#FF9F1C', tone = 'light', onDone,
}: { backgroundColor: string; dropColor?: string; tone?: LogoTone; onDone: () => void }) {
  const { reduced } = useMotion();
  const markY = useSharedValue(0);
  const markScale = useSharedValue(1);
  const dropY = useSharedValue(0);
  const dropOpacity = useSharedValue(1);
  const containerOpacity = useSharedValue(1);

  useEffect(() => {
    const finish = (f?: boolean) => { if (f) runOnJS(onDone)(); };
    if (reduced) {
      containerOpacity.value = withTiming(0, { duration: 150 }, finish);
      return;
    }
    markY.value = withDelay(300, withTiming(-24, { duration: 350, easing: Easing.out(Easing.cubic) }));
    markScale.value = withDelay(300, withTiming(0.9, { duration: 350, easing: Easing.out(Easing.cubic) }));
    dropY.value = withDelay(300, withTiming(16, { duration: 300 }));
    dropOpacity.value = withDelay(300, withTiming(0, { duration: 300 }));
    containerOpacity.value = withDelay(650, withTiming(0, { duration: 200 }, finish));
  }, [reduced, containerOpacity, dropOpacity, dropY, markScale, markY, onDone]);

  const cStyle = useAnimatedStyle(() => ({ opacity: containerOpacity.value }));
  const mStyle = useAnimatedStyle(() => ({ transform: [{ translateY: markY.value }, { scale: markScale.value }] }));
  const dStyle = useAnimatedStyle(() => ({ opacity: dropOpacity.value, transform: [{ translateY: dropY.value }] }));

  return (
    <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.center, { backgroundColor }, cStyle]}>
      <Animated.View style={mStyle}><Logo variant="mark" tone={tone} size={96} /></Animated.View>
      <Animated.View style={[{ width: 10, height: 10, borderRadius: 5, marginTop: 10, backgroundColor: dropColor }, dStyle]} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({ center: { alignItems: 'center', justifyContent: 'center' } });
