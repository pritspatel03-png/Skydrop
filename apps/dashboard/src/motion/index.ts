// MOTION-01 (web): dashboard motion helpers, all behind prefers-reduced-motion
// plus an in-app override, using the Web Animations API. Transform/opacity only
// (no layout shift) except where a motion explicitly needs size.
import { useEffect, useState } from 'react';

export type MotionPref = 'system' | 'on' | 'reduced';
let override: MotionPref = 'system';
const listeners = new Set<() => void>();

export function setMotionPref(p: MotionPref) {
  override = p;
  listeners.forEach((l) => l());
}

export function prefersReduced(): boolean {
  if (override === 'reduced') return true;
  if (override === 'on') return false;
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(prefersReduced);
  useEffect(() => {
    const update = () => setReduced(prefersReduced());
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    mq.addEventListener('change', update);
    listeners.add(update);
    return () => { mq.removeEventListener('change', update); listeners.delete(update); };
  }, []);
  return reduced;
}

// S2-M8 — flash a changed/new table row.
export function flashRow(el: Element | null, color = 'rgba(91,155,255,0.25)') {
  if (!el || prefersReduced() || !('animate' in el)) return;
  (el as HTMLElement).animate(
    [{ backgroundColor: color }, { backgroundColor: 'transparent' }],
    { duration: 1500, easing: 'ease-out' },
  );
}

// M7 / S2-M9 — pop an element (success, digit).
export function pop(el: Element | null) {
  if (!el || prefersReduced() || !('animate' in el)) return;
  (el as HTMLElement).animate(
    [{ transform: 'scale(0.6)', opacity: 0 }, { transform: 'scale(1.08)' }, { transform: 'scale(1)', opacity: 1 }],
    { duration: 250, easing: 'ease-out' },
  );
}

// S2-M9 — shake a wrong input.
export function shake(el: Element | null) {
  if (!el || prefersReduced() || !('animate' in el)) return;
  (el as HTMLElement).animate(
    [-8, 8, -5, 5, 0].map((x) => ({ transform: `translateX(${x}px)` })),
    { duration: 250, easing: 'ease-in-out' },
  );
}

// S3-M10 / M8 — draw an SVG path (line chart, route).
export function drawLine(path: SVGPathElement | null, duration = 600) {
  if (!path) return;
  const len = path.getTotalLength();
  path.style.strokeDasharray = String(len);
  if (prefersReduced()) { path.style.strokeDashoffset = '0'; return; }
  path.style.strokeDashoffset = String(len);
  path.animate([{ strokeDashoffset: len }, { strokeDashoffset: 0 }], { duration, easing: 'ease-out', fill: 'forwards' });
}
