import { useReducedMotion } from '../motion';

export function RoutePreview() {
  const reduced = useReducedMotion();
  const flight = 'M225 620 L510 302 L665 342';
  const bike = 'M632 690 V447 H510 V302 H335';
  return (
    <svg
      className="absolute inset-0 w-full h-full bg-[#0e1828]"
      role="img"
      aria-label="Simulated drone and bike routes"
      viewBox="0 0 1000 800"
      preserveAspectRatio="none"
    >
      <defs>
        <filter id="halo" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
      </defs>
      <path d="M400 -50 C372 200 495 420 420 850" stroke="#0c2338" strokeWidth="44" fill="none" />
      <path
        d="M0 130H1000 M0 447H1000 M0 690H1000 M170 0V800 M632 0V800 M840 0V800 M0 790L1000 275"
        stroke="#1c2b41"
        strokeWidth="11"
      />
      <path d="M0 302H1000 M100 0V800 M510 0V800 M732 0V800" stroke="#17263c" strokeWidth="6" />
      <g fill="none" strokeWidth="3.5">
        {[flight, bike].map((d, i) => (
          <g key={d} stroke={i ? '#ffc843' : '#a89aff'} strokeDasharray={i ? 'none' : '10 7'}>
            <path d={d} strokeWidth="8" filter="url(#halo)" opacity=".55" />
            <path d={d} />
          </g>
        ))}
      </g>
      {[225, 632].map((x, i) => (
        <path
          key={x}
          transform={'translate(' + x + ' ' + (i ? 690 : 620) + ')'}
          d="M0 -18L16 -9V9L0 18L-16 9V-9Z"
          fill="#e8eef7"
        />
      ))}
      {[
        [510, 447],
        [510, 302],
        [335, 302],
      ].map(([x, y]) => (
        <circle key={x + y} cx={x} cy={y} r="10" stroke="#ffca37" strokeWidth="2" fill="#0e1828" />
      ))}
      <rect x="134" y="316" width="20" height="20" rx="5" fill="#35d5a4" />
      <g transform={reduced ? 'translate(460 358)' : undefined}>
        {!reduced && (
          <animateMotion
            path={flight}
            dur="13s"
            repeatCount="indefinite"
            keyPoints="0;1;0"
            keyTimes="0;0.5;1"
            calcMode="linear"
          />
        )}
        <rect
          x="-11"
          y="-11"
          width="22"
          height="22"
          rx="4"
          transform="rotate(45)"
          stroke="#070d16"
          strokeWidth="2"
          fill="#9d90ff"
        />
      </g>
      <g transform={reduced ? 'translate(580 447)' : undefined}>
        {!reduced && (
          <animateMotion
            path={bike}
            dur="21s"
            repeatCount="indefinite"
            keyPoints="0;1;0"
            keyTimes="0;0.5;1"
            calcMode="linear"
          />
        )}
        <circle r="14" stroke="#070d16" strokeWidth="3" fill="#ffc843" />
      </g>
    </svg>
  );
}
