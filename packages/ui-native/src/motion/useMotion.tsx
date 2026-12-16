import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { Easing, useReducedMotion } from 'react-native-reanimated';
import { theme } from '../theme';

// MOTION-01: one motion system. Tokens come from packages/shared tokens.json.
const M = theme.motion;
type DurationName = keyof typeof M.duration;
type EasingName = keyof typeof M.easing;
type SpringName = keyof typeof M.spring;

export const durations = M.duration;
const easings: Record<EasingName, ReturnType<typeof Easing.bezier>> = {
  standard: Easing.bezier(M.easing.standard[0], M.easing.standard[1], M.easing.standard[2], M.easing.standard[3]),
  decelerate: Easing.bezier(M.easing.decelerate[0], M.easing.decelerate[1], M.easing.decelerate[2], M.easing.decelerate[3]),
  accelerate: Easing.bezier(M.easing.accelerate[0], M.easing.accelerate[1], M.easing.accelerate[2], M.easing.accelerate[3]),
};

// In-app/demo override so motion can be shown on a phone that has animations off,
// and reduced mode tested without changing phone settings. Kept in memory
// (no storage dependency); resets on reload, which is fine for demos.
export type MotionPref = 'system' | 'on' | 'reduced';
const MotionContext = createContext<{ pref: MotionPref; setPref: (p: MotionPref) => void }>({
  pref: 'system',
  setPref: () => {},
});

export function MotionProvider({ children }: { children: ReactNode }) {
  const [pref, setPref] = useState<MotionPref>('system');
  const value = useMemo(() => ({ pref, setPref }), [pref]);
  return <MotionContext.Provider value={value}>{children}</MotionContext.Provider>;
}

export function useMotionPref() {
  return useContext(MotionContext);
}

export function useMotion() {
  const osReduced = useReducedMotion();
  const { pref } = useContext(MotionContext);
  const reduced = pref === 'reduced' ? true : pref === 'on' ? false : osReduced;
  return {
    reduced,
    d: (name: DurationName) => M.duration[name],
    easing: (name: EasingName = 'standard') => easings[name],
    spring: (name: SpringName = 'sheet') => M.spring[name],
    timing: (name: DurationName = 'base', easing: EasingName = 'standard') => ({
      duration: reduced ? 0 : M.duration[name],
      easing: easings[easing],
    }),
  };
}
