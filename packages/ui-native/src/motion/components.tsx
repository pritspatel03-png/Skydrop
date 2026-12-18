import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Pressable, Text, View, type StyleProp, type ViewStyle, type TextStyle, type PressableProps } from 'react-native';
import Animated, {
  useSharedValue, useAnimatedStyle, withTiming, withSpring, withRepeat, withSequence, withDelay,
  cancelAnimation, interpolateColor, runOnJS, FadeIn, FadeOut, SlideInDown, SlideInUp, SlideOutUp, SlideOutDown, LinearTransition,
} from 'react-native-reanimated';
import { useMotion, durations } from './useMotion';
import { haptics } from './haptics';

// ---------------------------------------------------------------------------
// MOTION-01 primitives. Each reads useMotion(), has a reduced variant (duration 0
// / no transform), and takes testID + onDone where it makes sense.
// ---------------------------------------------------------------------------

// M3 — press-to-scale with a light haptic.
export function PressScale({ children, style, onPress, scaleTo = 0.96, ...rest }:
  PressableProps & { children: ReactNode; style?: StyleProp<ViewStyle>; scaleTo?: number }) {
  const { reduced, d } = useMotion();
  const s = useSharedValue(1);
  const anim = useAnimatedStyle(() => ({ transform: [{ scale: s.value }] }));
  return (
    <Pressable
      {...rest}
      onPressIn={() => { if (!reduced) s.value = withTiming(scaleTo, { duration: d('fast') }); haptics.light(); }}
      onPressOut={() => { s.value = withTiming(1, { duration: d('fast') }); }}
      onPress={onPress}
    >
      <Animated.View style={[anim, style]}>{children}</Animated.View>
    </Pressable>
  );
}

// M4 / S3-M5 / S2-M9 — shake when `trigger` changes (e.g. a wrong value).
export function Shake({ trigger, children, style, onDone, testID }:
  { trigger: unknown; children: ReactNode; style?: StyleProp<ViewStyle>; onDone?: () => void; testID?: string }) {
  const { reduced } = useMotion();
  const x = useSharedValue(0);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (reduced) { onDone?.(); return; }
    x.value = withSequence(
      withTiming(-8, { duration: 50 }), withTiming(8, { duration: 50 }),
      withTiming(-6, { duration: 50 }), withTiming(6, { duration: 50 }),
      withTiming(0, { duration: 50 }, (f) => { if (f && onDone) runOnJS(onDone)(); }),
    );
  }, [trigger]); // eslint-disable-line react-hooks/exhaustive-deps
  const anim = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  return <Animated.View testID={testID} style={[anim, style]}>{children}</Animated.View>;
}

// M7 and friends — pop in on mount (scale 0.6→1 overshoot).
export function Pop({ children, style, delay = 0, testID }:
  { children: ReactNode; style?: StyleProp<ViewStyle>; delay?: number; testID?: string }) {
  const { reduced } = useMotion();
  const s = useSharedValue(reduced ? 1 : 0.6);
  const o = useSharedValue(reduced ? 1 : 0);
  useEffect(() => {
    if (reduced) { s.value = 1; o.value = 1; return; }
    s.value = withDelay(delay, withSpring(1, { damping: 10, stiffness: 220 }));
    o.value = withDelay(delay, withTiming(1, { duration: durations.fast }));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const anim = useAnimatedStyle(() => ({ opacity: o.value, transform: [{ scale: s.value }] }));
  return <Animated.View testID={testID} style={[anim, style]}>{children}</Animated.View>;
}

// S1-M2 / S2-M1 — value that "rolls" when it changes (slide up + fade).
export function RollingNumber({ value, style, testID }:
  { value: string | number; style?: StyleProp<TextStyle>; testID?: string }) {
  const { reduced } = useMotion();
  return (
    <Animated.Text
      key={String(value)}
      testID={testID}
      entering={reduced ? undefined : SlideInDown.duration(durations.fast)}
      style={style}
    >
      {value}
    </Animated.Text>
  );
}

// M10 / S3-M11 — count a number up to its target.
export function CountUp({ to, from = 0, format = (n) => String(Math.round(n)), style, duration, testID }:
  { to: number; from?: number; format?: (n: number) => string; style?: StyleProp<TextStyle>; duration?: number; testID?: string }) {
  const { reduced } = useMotion();
  const [n, setN] = useState(reduced ? to : from);
  useEffect(() => {
    if (reduced) { setN(to); return; }
    const dur = Math.max(1, duration ?? durations.big);
    const start = Date.now();
    let raf = 0;
    const tick = () => {
      const t = Math.min(1, (Date.now() - start) / dur);
      setN(from + (to - from) * (1 - Math.pow(1 - t, 3))); // easeOutCubic
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to, from, reduced, duration]);
  return <Text testID={testID} style={style}>{format(n)}</Text>;
}

// M5 / S3-M1 / S2-M7 — pulsing ring/border. count=0 loops forever.
export function Pulse({ children, style, color = '#1659D6', count = 0, testID }:
  { children?: ReactNode; style?: StyleProp<ViewStyle>; color?: string; count?: number; testID?: string }) {
  const { reduced } = useMotion();
  const p = useSharedValue(0);
  useEffect(() => {
    if (reduced) return;
    p.value = withRepeat(withTiming(1, { duration: durations.pulse }), count === 0 ? -1 : count, false);
    return () => cancelAnimation(p);
  }, [reduced, count]); // eslint-disable-line react-hooks/exhaustive-deps
  const ring = useAnimatedStyle(() => ({
    opacity: 1 - p.value,
    transform: [{ scale: 1 + p.value * 0.6 }],
  }));
  return (
    <View style={style} testID={testID}>
      {!reduced ? (
        <Animated.View
          pointerEvents="none"
          style={[{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderRadius: 999, borderWidth: 2, borderColor: color }, ring]}
        />
      ) : null}
      {children}
    </View>
  );
}

// M9 — shimmer skeleton block.
export function Shimmer({ style, testID }: { style?: StyleProp<ViewStyle>; testID?: string }) {
  const { reduced } = useMotion();
  const x = useSharedValue(-1);
  useEffect(() => {
    if (reduced) return;
    x.value = withRepeat(withTiming(1, { duration: durations.shimmer }), -1, false);
    return () => cancelAnimation(x);
  }, [reduced]); // eslint-disable-line react-hooks/exhaustive-deps
  const anim = useAnimatedStyle(() => ({ opacity: 0.4 + (0.5 * (1 - Math.abs(x.value))) }));
  return <Animated.View testID={testID} style={[{ backgroundColor: '#E6E1D8', borderRadius: 8 }, style, !reduced && anim]} />;
}

// S1-M5 / S2-M6 / toast — banner that slides in from top or bottom.
export function SlideBanner({ children, from = 'top', style, testID }:
  { children: ReactNode; from?: 'top' | 'bottom'; style?: StyleProp<ViewStyle>; testID?: string }) {
  const { reduced } = useMotion();
  const enter = from === 'top' ? SlideInUp : SlideInDown;
  const exit = from === 'top' ? SlideOutUp : SlideOutDown;
  return (
    <Animated.View
      testID={testID}
      entering={reduced ? undefined : enter.duration(durations.base)}
      exiting={reduced ? undefined : exit.duration(durations.base)}
      style={style}
    >
      {children}
    </Animated.View>
  );
}

// S1-M3 — stagger the first N children in.
export function StaggerItem({ index, children, step = 40, max = 6, style }:
  { index: number; children: ReactNode; step?: number; max?: number; style?: StyleProp<ViewStyle> }) {
  const { reduced } = useMotion();
  return (
    <Animated.View
      entering={reduced ? undefined : FadeIn.duration(durations.base).delay(Math.min(index, max) * step)}
      style={style}
    >
      {children}
    </Animated.View>
  );
}

// M6 / S2-M2 — bar whose width (0..1) and colour animate.
export function AnimatedBar({ progress, color, trackColor = '#EFEAE1', height = 6, style, testID }:
  { progress: number; color: string; trackColor?: string; height?: number; style?: StyleProp<ViewStyle>; testID?: string }) {
  const { reduced, d } = useMotion();
  const p = useSharedValue(progress);
  const c = useSharedValue(1);
  useEffect(() => { p.value = reduced ? progress : withTiming(progress, { duration: d('base') }); }, [progress, reduced]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { c.value = reduced ? 1 : withTiming(1, { duration: d('base') }); }, [color, reduced]); // eslint-disable-line react-hooks/exhaustive-deps
  const fill = useAnimatedStyle(() => ({
    width: `${Math.max(0, Math.min(1, p.value)) * 100}%`,
    backgroundColor: interpolateColor(c.value, [0, 1], [color, color]),
  }));
  return (
    <View testID={testID} style={[{ height, borderRadius: height / 2, backgroundColor: trackColor, overflow: 'hidden' }, style]}>
      <Animated.View style={[{ height, borderRadius: height / 2 }, fill]} />
    </View>
  );
}

// S3-M3 / S2-M5 — collapse height to 0 + fade out (then call onDone).
export function Collapse({ children, collapsed, height, style, onDone, testID }:
  { children: ReactNode; collapsed: boolean; height: number; style?: StyleProp<ViewStyle>; onDone?: () => void; testID?: string }) {
  const { reduced, d } = useMotion();
  const h = useSharedValue(1);
  useEffect(() => {
    const to = collapsed ? 0 : 1;
    if (reduced) { h.value = to; if (collapsed) onDone?.(); return; }
    h.value = withTiming(to, { duration: d('base') }, (f) => { if (f && collapsed && onDone) runOnJS(onDone)(); });
  }, [collapsed]); // eslint-disable-line react-hooks/exhaustive-deps
  const anim = useAnimatedStyle(() => ({ height: h.value * height, opacity: h.value, overflow: 'hidden' }));
  return <Animated.View testID={testID} style={[anim, style]}>{children}</Animated.View>;
}

// S3-M6 — scan line sweeping top→bottom over a box of the given height.
export function ScanLine({ height, color = '#1659D6', style, testID }:
  { height: number; color?: string; style?: StyleProp<ViewStyle>; testID?: string }) {
  const { reduced } = useMotion();
  const y = useSharedValue(0);
  useEffect(() => {
    if (reduced) return;
    y.value = withRepeat(withTiming(1, { duration: 1400 }), -1, true);
    return () => cancelAnimation(y);
  }, [reduced]); // eslint-disable-line react-hooks/exhaustive-deps
  const anim = useAnimatedStyle(() => ({ transform: [{ translateY: y.value * (height - 2) }] }));
  if (reduced) return null;
  return (
    <Animated.View
      testID={testID}
      pointerEvents="none"
      style={[{ position: 'absolute', left: 0, right: 0, height: 2, backgroundColor: color }, anim, style]}
    />
  );
}

// M5 / S2-M3 — marker that glides to a normalised position (left/top 0..1) with heading.
export function GlideMarker({ left, top, heading = 0, children, style, testID }:
  { left: number; top: number; heading?: number; children: ReactNode; style?: StyleProp<ViewStyle>; testID?: string }) {
  const { reduced, d } = useMotion();
  const l = useSharedValue(left);
  const t = useSharedValue(top);
  const r = useSharedValue(heading);
  useEffect(() => {
    l.value = reduced ? left : withTiming(left, { duration: d('big') });
    t.value = reduced ? top : withTiming(top, { duration: d('big') });
  }, [left, top, reduced]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (reduced) {
      r.value = heading;
      return;
    }
    // Take the shortest arc, including when the heading crosses north.
    const current = r.value;
    const delta = (((heading - current + 180) % 360) + 360) % 360 - 180;
    r.value = withTiming(current + delta, { duration: d('base') });
  }, [heading, reduced]); // eslint-disable-line react-hooks/exhaustive-deps
  const anim = useAnimatedStyle(() => ({
    position: 'absolute',
    left: `${l.value * 100}%`,
    top: `${t.value * 100}%`,
    transform: [{ rotate: `${r.value}deg` }],
  }));
  return <Animated.View testID={testID} style={[anim, style]}>{children}</Animated.View>;
}

// Layout presets (M1 and list changes).
export const enterFadeUp = FadeIn.duration(durations.base);
export const enterSlideDown = SlideInDown.duration(durations.base);
export const exitFade = FadeOut.duration(durations.fast);
export const layoutLinear = LinearTransition.duration(durations.base);

// M2 — spring preset for @gorhom/bottom-sheet (or any spring config) from tokens.
export const sheetSpring = { damping: 18, stiffness: 220, mass: 1 };
