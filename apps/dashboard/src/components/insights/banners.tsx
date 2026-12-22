// S3-UI-01 JobWarningBanner + DarkEmptyState.
import type { ReactNode } from 'react';
import { Empty, type SceneName } from '../Scene';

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

export function DarkEmptyState({ title, body, action, scene = 'drone-side' }: { title: string; body: string; action?: ReactNode; scene?: SceneName }) {
  return <Empty scene={scene} title={title} body={body} action={action} />;
}
