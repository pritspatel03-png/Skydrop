import { useEffect, type ReactNode } from 'react';
import { Text, View } from 'react-native';
import Animated, {
  Easing, runOnJS, useAnimatedStyle, useSharedValue, withDelay, withSpring, withTiming,
} from 'react-native-reanimated';
import { useMotion } from './useMotion';
import { haptics } from './haptics';
import { Logo } from '../Logo';
import { theme } from '../theme';

// BRAND-01 B-M4: delivered drop. The mark flies in from the top-right along an
// arc (500ms), the drop lands on the pin with a one-bounce spring (damping 14),
// then the confirmation card (children) rises. Reduced motion → instant + haptic.
export function DeliveredDrop({ children, label = 'Delivered' }: { children?: ReactNode; label?: string }) {
  const { reduced } = useMotion();
  const tx = useSharedValue(reduced ? 0 : 120);
  const ty = useSharedValue(reduced ? 0 : -120);
  const rot = useSharedValue(reduced ? 0 : -20);
  const drop = useSharedValue(reduced ? 1 : 0);
  const cardO = useSharedValue(reduced ? 1 : 0);
  const cardY = useSharedValue(reduced ? 0 : 14);

  useEffect(() => {
    if (reduced) { haptics.success(); return; }
    const ease = { duration: 500, easing: Easing.out(Easing.cubic) };
    tx.value = withTiming(0, ease);
    ty.value = withTiming(0, ease);
    rot.value = withTiming(0, ease);
    drop.value = withDelay(500, withSpring(1, { damping: 14, stiffness: 180 }, (f) => { if (f) runOnJS(haptics.success)(); }));
    cardO.value = withDelay(680, withTiming(1, { duration: 250 }));
    cardY.value = withDelay(680, withTiming(0, { duration: 250 }));
  }, [reduced, cardO, cardY, drop, rot, tx, ty]);

  const markStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: tx.value }, { translateY: ty.value }, { rotate: `${rot.value}deg` }],
  }));
  const dropStyle = useAnimatedStyle(() => ({ transform: [{ scale: drop.value }] }));
  const cardStyle = useAnimatedStyle(() => ({ opacity: cardO.value, transform: [{ translateY: cardY.value }] }));

  return (
    <View style={{ alignItems: 'center', gap: 12 }}>
      <Animated.View style={markStyle}><Logo variant="mark" tone="dark" size={72} /></Animated.View>
      <Animated.View style={[{
        width: 72, height: 72, borderRadius: 36, backgroundColor: '#2BA84A',
        alignItems: 'center', justifyContent: 'center',
      }, dropStyle]}>
        <Text style={{ color: '#fff', fontSize: 34 }}>✓</Text>
      </Animated.View>
      <Text style={{ fontSize: 28, fontWeight: '800', color: theme.colors.text, fontFamily: theme.fonts.heading }}>{label}</Text>
      {children ? <Animated.View style={[{ width: '100%', alignItems: 'center' }, cardStyle]}>{children}</Animated.View> : null}
    </View>
  );
}
