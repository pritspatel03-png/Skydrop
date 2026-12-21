// S3-UI-01 small dashboard tiles/chips: KpiTile, MetricChip, ScopeSwitch.
import type { ReactNode } from 'react';

export function KpiTile({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="rounded-xl border border-d-line bg-d-panel p-[14px]">
      <div className="text-[12px] text-d-muted">{label}</div>
      <div className="text-[26px] font-bold tabular-nums leading-tight text-d-text">{value}</div>
    </div>
  );
}

export function MetricChip({ label, value, good }: { label: string; value: ReactNode; good?: boolean }) {
  return (
    <span className="inline-flex h-8 items-center gap-2 rounded-2xl bg-d-raised px-3 text-[13px]">
      <span className="text-d-muted">{label}</span>
      <span className={good ? 'font-bold text-d-delivered' : 'font-bold text-d-text'}>{value}</span>
    </span>
  );
}

export function ScopeSwitch<T extends string>({ options, value, onChange }: {
  options: { value: T; label: string }[]; value: T; onChange: (v: T) => void;
}) {
  return (
    <div className="inline-flex flex-wrap min-h-[40px] items-center gap-1 rounded-[10px] bg-d-panel p-1">
      {options.map((o) => (
        <button
          key={o.value} aria-pressed={o.value === value}
          onClick={() => onChange(o.value)}
          className={`h-[30px] rounded-lg px-3 text-[13px] font-semibold ${
            o.value === value ? 'bg-d-raised text-d-text' : 'text-d-muted hover:text-d-text'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
