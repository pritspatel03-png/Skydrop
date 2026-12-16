// S3-UI-01 HeatGrid: 7x24 weekday x hour heat cells on the O02 colour scale.
import { Fragment, useState } from 'react';
import { heatColor } from '../../lib/heatScale';

const ROWS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function HeatGrid({ values }: { values: number[][] }) {
  const [sel, setSel] = useState<{ r: number; c: number } | null>(null);
  return (
    <div>
      <div className="grid gap-[3px]" style={{ gridTemplateColumns: 'auto repeat(24, 1fr)' }}>
        <div />
        {Array.from({ length: 24 }, (_, h) => (
          <div key={h} className="text-center text-[12px] text-d-muted">{h % 3 === 0 ? h : ''}</div>
        ))}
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
                  title={`${row} ${c}:00 — ${Math.round(v * 100)}%`}
                  className="h-[22px] rounded"
                  style={{ background: heatColor(v), outline: on ? '2px solid var(--d-text,#E8EEF7)' : undefined }}
                />
              );
            })}
          </Fragment>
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
