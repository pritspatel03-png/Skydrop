import { useCallback, useRef, useState } from 'react';
import Animated, {
  runOnJS, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue, type SharedValue,
} from 'react-native-reanimated';
import { useMotion } from './useMotion';
import { DroneLoader } from './DroneLoader';

// BRAND-01 B-M3: pull-to-refresh drone. Overscroll distance 0→64px scales the
// drone 0.6→1; releasing past the threshold refreshes (rotors keep spinning via
// DroneLoader) then it rises out. Overscroll is an iOS effect; under reduced
// motion (and as the Android fallback) screens use a native RefreshControl.
const THRESHOLD = 64;

export function useDronePull(onRefresh: () => Promise<unknown> | void) {
  const { reduced } = useMotion();
  const pull = useSharedValue(0);
  const [refreshing, setRefreshing] = useState(false);
  const busy = useRef(false);

  const trigger = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    setRefreshing(true);
    try { await onRefresh(); } finally { busy.current = false; setRefreshing(false); }
  }, [onRefresh]);

  // Trigger lives inside the worklet (onEndDrag) so it fires reliably — a plain
  // onScrollEndDrag prop is ignored once a Reanimated scroll handler is attached.
  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (e) => {
      const y = e.contentOffset.y;
      pull.value = y < 0 ? Math.min(1, -y / THRESHOLD) : 0;
    },
    onEndDrag: (e) => {
      if (e.contentOffset.y <= -THRESHOLD) runOnJS(trigger)();
    },
  });

  return { reduced, pull, refreshing, scrollHandler, trigger };
}

export function DronePullIndicator({ pull, refreshing }: { pull: SharedValue<number>; refreshing: boolean }) {
  const style = useAnimatedStyle(() => ({
    opacity: refreshing ? 1 : pull.value,
    transform: [
      { translateY: refreshing ? 8 : -56 + pull.value * 56 },
      { scale: 0.6 + (refreshing ? 0.4 : pull.value * 0.4) },
    ],
  }));
  return (
    <Animated.View
      pointerEvents="none"
      style={[{ position: 'absolute', top: 0, left: 0, right: 0, alignItems: 'center', zIndex: 10 }, style]}
    >
      <DroneLoader size={40} label="" />
    </Animated.View>
  );
}
