import { useEffect, useRef, useState } from 'react';
import { prefersReduced } from './index';

// M10 / S3-M11 — count a KPI up to its value. Instant when reduce-motion is on.
export function CountUp({ to, duration = 600, format = (n) => String(Math.round(n)) }:
  { to: number; duration?: number; format?: (n: number) => string }) {
  const [n, setN] = useState(to);
  const from = useRef(to);
  useEffect(() => {
    const start = from.current;
    from.current = to;
    if (prefersReduced() || start === to) { setN(to); return; }
    const t0 = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - t0) / duration);
      setN(start + (to - start) * (1 - Math.pow(1 - t, 3)));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to, duration]);
  return <>{format(n)}</>;
}
