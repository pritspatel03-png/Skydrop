// S3 motions for the hub app, all reduce-motion safe.
import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated } from 'react-native';

export function useReduceMotion(): boolean {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    let alive = true;
    AccessibilityInfo.isReduceMotionEnabled().then((v) => alive && setReduce(v));
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduce);
    return () => { alive = false; sub.remove(); };
  }, []);
  return reduce;
}

/** S3-M1 border pulse (NEW order card). Static when reduce motion is on. */
export function usePulse(active: boolean): Animated.Value {
  const v = useRef(new Animated.Value(0)).current;
  const reduce = useReduceMotion();
  useEffect(() => {
    if (!active || reduce) { v.setValue(0); return; }
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(v, { toValue: 1, duration: 700, useNativeDriver: false }),
      Animated.timing(v, { toValue: 0, duration: 700, useNativeDriver: false }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [active, reduce, v]);
  return v;
}

/** S3-M5 shake (weight error). Resolves after one shake; no-op under reduce motion. */
export function useShake(): { x: Animated.Value; shake: () => void } {
  const x = useRef(new Animated.Value(0)).current;
  const reduce = useReduceMotion();
  const shake = () => {
    if (reduce) return;
    Animated.sequence([-8, 8, -5, 5, 0].map((to) =>
      Animated.timing(x, { toValue: to, duration: 50, useNativeDriver: true }))).start();
  };
  return { x, shake };
}
