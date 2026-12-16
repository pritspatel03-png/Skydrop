import { StyleSheet, View, type ViewProps } from 'react-native';
import Animated, { FadeIn, SlideInDown } from 'react-native-reanimated';
import { theme } from './theme';
import { useMotion } from './motion/useMotion';
import { durations } from './motion/useMotion';

// Presentational bottom sheet: rounded top, grab handle, soft shadow. No drag
// gesture yet. M2: springs up on mount (fade when reduce-motion is on).
export function Sheet({ style, children, ...rest }: ViewProps) {
  const { reduced } = useMotion();
  return (
    <Animated.View
      entering={reduced ? FadeIn.duration(durations.fast) : SlideInDown.springify().damping(18).stiffness(220).mass(1)}
      style={[styles.sheet, style]}
      {...rest}
    >
      <View style={styles.handle} />
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  sheet: {
    backgroundColor: theme.colors.surface,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: theme.space(2.5),
    paddingTop: 10,
    paddingBottom: theme.space(3.5),
    gap: 12,
    shadowColor: '#0E1B2C',
    shadowOpacity: 0.14,
    shadowRadius: 40,
    shadowOffset: { width: 0, height: -16 },
    elevation: 16,
  },
  handle: {
    width: 40,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#E3DED4',
    alignSelf: 'center',
  },
});
