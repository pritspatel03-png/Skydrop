import { useReducedMotion } from './index';

// BRAND-01 B-M1: rotor-spin loader (web). Four propellers spin (0.45s linear),
// the whole drone hovers ±3px (1.6s). Reduced motion → static mark + "Loading…".
// Replaces generic dashboard spinners; honours the in-app motion override.

const ROTORS: [number, number][] = [
  [21, 21], [79, 21], [21, 79], [79, 79],
];
const VIOLET = '#7C6CF2';

export function DroneLoader({ size = 56, label = 'Loading…' }: { size?: number; label?: string }) {
  const reduced = useReducedMotion();
  return (
    <div data-testid="drone-loader" className="flex flex-col items-center gap-3 text-d-muted">
      <svg width={size} height={size} viewBox="0 0 100 100" role="img" aria-label="Loading">
        <g className={reduced ? undefined : 'b-hover'}>
          {/* arms */}
          <g stroke={VIOLET} strokeWidth={9} strokeLinecap="round">
            <path d="M33 33L67 67M67 33L33 67" />
          </g>
          {/* rotor rings + spinning props */}
          {ROTORS.map(([cx, cy], i) => (
            <g key={i}>
              <circle cx={cx} cy={cy} r={15} fill="none" stroke={VIOLET} strokeWidth={6} opacity={0.5} />
              <g className={reduced ? undefined : 'b-rotor'}>
                <line x1={cx - 13} y1={cy} x2={cx + 13} y2={cy} stroke={VIOLET} strokeWidth={4} strokeLinecap="round" />
                <line x1={cx} y1={cy - 13} x2={cx} y2={cy + 13} stroke={VIOLET} strokeWidth={4} strokeLinecap="round" />
              </g>
            </g>
          ))}
        </g>
      </svg>
      <span className="text-[13px]">{label}</span>
    </div>
  );
}
