// S3-UI-01 HourSlider: play button + hour track + "0 … 40 orders/h" legend.
import { useEffect } from 'react';
import { heatColor } from '../../lib/heatScale';

export function HourSlider({
  hour,
  playing,
  onHour,
  onTogglePlay,
}: {
  hour: number;
  playing: boolean;
  onHour: (h: number) => void;
  onTogglePlay: () => void;
}) {
  // Advance an hour per 700ms while playing; reduce-motion users just see the step.
  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => onHour((hour + 1) % 24), 700);
    return () => clearInterval(id);
  }, [playing, hour, onHour]);

  return (
    <div className="hour-slider flex items-center gap-3">
      <button
        onClick={onTogglePlay}
        aria-label={playing ? 'Pause' : 'Play'}
        className="flex h-11 w-11 items-center justify-center rounded-full bg-d-marigold text-[18px] text-ink"
      >
        {playing ? '❚❚' : '▶'}
      </button>
      <span className="w-20 font-head text-[20px] font-bold tabular-nums text-d-text">
        {hour % 12 || 12} {hour >= 12 ? 'PM' : 'AM'}
      </span>
      <input
        aria-label="Demand hour"
        type="range"
        min={0}
        max={23}
        value={hour}
        onChange={(e) => onHour(Number(e.target.value))}
        className="h-1 min-w-0 flex-1 accent-d-marigold"
      />
      <span className="flex items-center gap-2 text-[12px] text-d-muted">
        0
        <span
          className="h-3 w-24 rounded-full"
          style={{
            background: `linear-gradient(90deg, ${heatColor(0)}, ${heatColor(0.5)}, ${heatColor(1)})`,
          }}
        />
        40 orders/h
      </span>
    </div>
  );
}
