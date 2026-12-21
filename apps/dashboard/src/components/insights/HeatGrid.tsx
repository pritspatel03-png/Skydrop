// S3-UI-01 HeatGrid: 7x24 weekday x hour heat cells on the O02 colour scale.
import { Fragment, useState } from 'react';
import tokens from '@skydrop/shared/tokens';
// Patang peak-hour ramp. Preserve the muted blues at low demand.
function heatColor(v: number) {
  const d = tokens.dashboard;
  const stops = [d.raised, d.placedBg, d.link, d.packing, d.marigold];
  const levels = [0, 0.21, 0.655, 0.86, 1];
  const t = Math.max(0, Math.min(1, v));
  const i = Math.max(
    1,
    levels.findIndex((level) => level >= t),
  );
  const pct = (100 * (t - levels[i - 1])) / (levels[i] - levels[i - 1]);
  return 'color-mix(in srgb, ' + stops[i - 1] + ', ' + stops[i] + ' ' + pct + '%)';
}

const ROWS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function HeatGrid({ values }: { values: number[][] }) {
  const [sel, setSel] = useState<{ r: number; c: number } | null>(null);
  return (
    <div>
      <div className="grid gap-[3px]" style={{ gridTemplateColumns: '36px repeat(24, 1fr)' }}>
        {ROWS.map((row, r) => (
          <Fragment key={row}>
            <div className="pr-2 text-right text-[12px] leading-[22px] text-d-muted">{row}</div>
            {Array.from({ length: 24 }, (_, c) => {
              const v = values[r]?.[c] ?? 0;
              const on = sel?.r === r && sel?.c === c;
              return (
                <button
                  key={`${r}-${c}`}
                  onClick={() => setSel({ r, c })}
                  onMouseEnter={()=>setSel({r,c})} onFocus={()=>setSel({r,c})}
                  aria-label={row+' '+c+':00 · '+Math.round(v*100)+'%'}
                  title={`${row} ${c}:00 — ${Math.round(v * 100)}%`}
                  className="h-[22px] rounded"
                  style={{
                    background: heatColor(v),
                    outline: on ? '2px solid var(--d-text,#E8EEF7)' : undefined,
                  }}
                />
              );
            })}
          </Fragment>
        ))}
        <div />
        {Array.from({ length: 24 }, (_, h) => (
          <div key={h} className="text-center text-[12px] text-d-muted">
            {h % 3 === 0 ? h : ''}
          </div>
        ))}
      </div>
      {sel && (
        <div className="mt-2 text-[13px] text-d-muted">
          {ROWS[sel.r]} {sel.c}:00 — intensity {Math.round((values[sel.r]?.[sel.c] ?? 0) * 100)}%
        </div>
      )}
    </div>
  );
}
