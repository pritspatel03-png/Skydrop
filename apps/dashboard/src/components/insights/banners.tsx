// S3-UI-01 JobWarningBanner + DarkEmptyState.
import type { ReactNode } from 'react';

export function JobWarningBanner({ message, canRun, onRun }: { message: string; canRun?: boolean; onRun?: () => void }) {
  return (
    <div
      className="flex items-center justify-between gap-3 rounded-xl px-4 py-3 text-[14px]"
      style={{ background: '#2B2210', border: '1px solid #FFC24D', color: '#FFE3A3' }}
    >
      <span>{message}</span>
      {canRun && (
        <button
          onClick={onRun}
          className="rounded-button border border-[#FFC24D] px-3 py-1 text-[13px] font-semibold text-[#FFE3A3] hover:bg-white/5"
        >
          Run now
        </button>
      )}
    </div>
  );
}

export function DarkEmptyState({ title, body, action }: { title: string; body: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 py-16 text-center">
      <div className="h-[120px] w-[120px] rounded-full bg-d-raised" />
      <h3 className="font-head text-[22px] text-d-text">{title}</h3>
      <p className="max-w-sm text-[15px] leading-[22px] text-d-muted">{body}</p>
      {action}
    </div>
  );
}
