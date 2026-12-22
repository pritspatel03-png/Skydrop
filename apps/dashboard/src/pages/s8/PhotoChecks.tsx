// S8-FE-04 · S8x-04: delivery photo checks. A person decides.
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { motion } from 'motion/react';
import { api } from '../../lib/auth';
import { useReducedMotion } from '../../motion';
import { PageHeader, Status, panel } from './ui';
import { Empty } from '../../components/Scene';

export interface PhotoRow {
  id: string; order_id: string; result: string; reasons: string[]; decision: string | null;
  created_at: string; courier: string; place: string;
}
export interface PhotoDetail extends PhotoRow {
  url: string; captured_at: string;
  checks: { code: string; passed: boolean | null; value: number | null }[];
  earlier: (PhotoRow & { url: string }) | null;
}

const REASONS: Record<string, string> = {
  REUSED_PHOTO: 'Looks like an earlier photo',
  NO_PACKAGE: 'No package visible',
  FAR_FROM_DROP: 'Taken far from the drop point',
  TIME_MISMATCH: 'Time does not match arrival',
};
const CHECKS: Record<string, [string, (v: number) => string]> = {
  NO_PACKAGE: ['Package visible', (v) => `CLIP ${v.toFixed(2)}`],
  REUSED_PHOTO: ['Photo is new (not reused)', (v) => `${Math.round(((64 - v) / 64) * 100)}% match to nearest`],
  FAR_FROM_DROP: ['Taken near the drop point', (v) => `GPS ${v} m`],
  TIME_MISMATCH: ['Taken close to arrival time', (v) => `${Math.round(v)} min apart`],
};
const ist = (iso: string) => new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Kolkata' });

function Result({ result }: { result: string }) {
  const review = result === 'REVIEW';
  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${review ? 'bg-d-packingBg text-d-packing' : 'bg-d-deliveredBg text-d-delivered'}`}>
      {review ? 'Review' : 'OK'}
    </span>
  );
}

const fileUrl = (url: string) => (url.startsWith('/') ? `${import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000'}${url}` : url);

function Photo({ src, caption, note, from, similar }: { src: string; caption: string; note: string; from: number; similar?: boolean }) {
  const reduce = useReducedMotion();
  return (
    <motion.figure className="relative min-w-0" initial={reduce ? false : { x: from, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ duration: 0.2 }}>
      <img data-testid="photo" src={fileUrl(src)} alt={caption} className="h-[190px] w-full rounded-[10px] bg-d-raised object-cover" />
      {similar && (
        <motion.span aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[190px] rounded-[10px] border-2 border-d-hold bg-d-hold/20"
          initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: reduce ? 0 : 0.2 }} />
      )}
      <figcaption className="mt-1.5 text-xs text-d-muted">{caption}<span className="block text-[13px] text-d-text">{note}</span></figcaption>
    </motion.figure>
  );
}

function Detail({ photo, deciding, onDecide }: { photo: PhotoDetail; deciding?: boolean; onDecide: (d: 'looks_fine' | 'ask_rider') => void }) {
  const reduce = useReducedMotion();
  return (
    <>
      <div className="flex items-center justify-between gap-2">
        <h2 className="min-w-0 truncate font-head text-xl font-bold">{photo.order_id} photo check</h2>
        {photo.result === 'REVIEW' && !photo.decision && (
          <span className="shrink-0 rounded-full bg-d-packingBg px-2.5 py-1 text-xs font-bold text-d-packing">Needs review</span>
        )}
      </div>
      {/* S8-M4: one scan line across the photo as the checks arrive. */}
      <div key={photo.id} className="relative grid grid-cols-2 gap-2 overflow-hidden">
        <Photo src={photo.url} caption={`This delivery · ${ist(photo.captured_at)}`} note={photo.place} from={-24} />
        {photo.earlier && (
          <Photo src={photo.earlier.url} caption={`Earlier: ${photo.earlier.order_id}`} note="Very similar" from={24}
            similar={photo.reasons.includes('REUSED_PHOTO')} />
        )}
        {!reduce && (
          <motion.span aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-0.5 bg-d-link"
            initial={{ y: 0, opacity: 1 }} animate={{ y: 190, opacity: 0 }} transition={{ duration: 1.2, ease: 'linear' }} />
        )}
      </div>
      <ul>
        {photo.checks.map((c, i) => {
          const [label, format] = CHECKS[c.code];
          const tone = c.passed === null ? 'bg-d-raised text-d-muted' : c.passed ? 'bg-d-deliveredBg text-d-delivered' : 'bg-d-holdBg text-d-hold';
          return (
            <li key={`${photo.id}-${c.code}`} className="flex items-center gap-2.5 border-b border-d-rowLine py-2 text-sm">
              <motion.span aria-label={c.passed === null ? 'Not run' : c.passed ? 'Passed' : 'Failed'}
                className={`flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full text-xs font-bold ${tone}`}
                initial={reduce ? false : { scale: 0 }} animate={{ scale: 1 }} transition={{ delay: reduce ? 0 : i * 0.12 }}>
                {c.passed === null ? '–' : c.passed ? '✓' : '✕'}
              </motion.span>
              <span className="flex-1">{label}</span>
              <span className="text-xs text-d-muted">{c.value === null ? 'Not run' : format(c.value)}</span>
            </li>
          );
        })}
      </ul>
      <p className="rounded-xl border border-d-amberBorder bg-d-packingBg p-3 text-[13px] text-d-packing">
        A person decides. Never penalise the rider or customer automatically; ask the rider first.
      </p>
      <div className="grid grid-cols-2 gap-2">
        <button type="button" disabled={deciding} aria-pressed={photo.decision === 'looks_fine'} onClick={() => onDecide('looks_fine')}
          className="h-11 rounded-full border border-d-line text-[13px] font-bold aria-pressed:border-d-delivered">Looks fine</button>
        <button type="button" disabled={deciding} aria-pressed={photo.decision === 'ask_rider'} onClick={() => onDecide('ask_rider')}
          className="h-11 rounded-full bg-d-marigold text-[13px] font-bold text-ink">Ask rider</button>
      </div>
      {photo.decision && (
        <p role="status" className="text-center text-xs text-d-muted">
          Recorded: {photo.decision === 'looks_fine' ? 'looks fine' : 'ask the rider'}. Saved in the audit log.
        </p>
      )}
    </>
  );
}

export interface PhotoChecksViewProps {
  rows?: PhotoRow[];
  waiting: number;
  loading?: boolean;
  error?: unknown;
  retry?: () => void;
  selected: string | null;
  onSelect: (id: string) => void;
  detail?: PhotoDetail;
  detailError?: unknown;
  deciding?: boolean;
  onDecide: (d: 'looks_fine' | 'ask_rider') => void;
}

export function PhotoChecksView(p: PhotoChecksViewProps) {
  return (
    <div className="flex h-full min-h-0 flex-col lg:flex-row">
      <div className="min-w-0 flex-1 overflow-auto p-5">
        <PageHeader title="Delivery photo checks">
          {p.waiting > 0 && <span className="rounded-full bg-d-packingBg px-2.5 py-1 text-xs font-bold text-d-packing">{p.waiting} need review</span>}
        </PageHeader>
        <Status loading={p.loading} error={p.error} retry={p.retry} />
        {p.rows && p.rows.length === 0 && (
          <div className={`${panel} mt-3.5`}><Empty scene="carry-bag" title="No delivery photos yet" body="They appear after a rider or hub staff takes a handover photo." /></div>
        )}
        {p.rows && p.rows.length > 0 && (
          <table className={`${panel} mt-3.5 w-full text-left text-sm`}>
            <thead className="border-b border-d-line text-xs text-d-muted">
              <tr>{['Order', 'Rider / drone', 'Result', 'Reason'].map((h) => <th key={h} className="px-3 py-3">{h}</th>)}</tr>
            </thead>
            <tbody>
              {p.rows.map((r) => (
                <tr key={r.id} tabIndex={0} aria-selected={p.selected === r.id} onClick={() => p.onSelect(r.id)}
                  onKeyDown={(e) => { if (e.key === 'Enter') p.onSelect(r.id); }}
                  className="h-[46px] cursor-pointer border-b border-d-rowLine aria-selected:bg-d-placedBg">
                  <td className="max-w-44 truncate px-3 font-bold">{r.order_id}</td>
                  <td className="px-3">{r.courier}</td>
                  <td className="px-3"><Result result={r.result} /></td>
                  <td className="px-3 text-d-muted">{r.reasons.map((x) => REASONS[x] ?? x).join(', ') || '–'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      {p.selected && (
        <aside aria-label="Photo check" className="flex w-full flex-col gap-3 overflow-auto border-d-line bg-d-panel p-5 lg:w-[460px] lg:border-l">
          <Status loading={!p.detail && !p.detailError} error={p.detailError} />
          {p.detail && <Detail photo={p.detail} deciding={p.deciding} onDecide={p.onDecide} />}
        </aside>
      )}
    </div>
  );
}

export function PhotoChecks() {
  const client = useQueryClient();
  const [picked, setPicked] = useState<string | null>(null);
  const list = useQuery({
    queryKey: ['photos'],
    queryFn: () => api.get<{ items: PhotoRow[]; waiting_review: number }>('/api/v1/ops/delivery-photos'),
    refetchInterval: 15000,
  });
  const selected = picked ?? list.data?.items.find((r) => r.result === 'REVIEW' && !r.decision)?.id ?? null;
  const detail = useQuery({
    queryKey: ['photo', selected],
    enabled: Boolean(selected),
    queryFn: () => api.get<PhotoDetail>(`/api/v1/ops/delivery-photos/${selected}`),
  });
  const decide = useMutation({
    mutationFn: (decision: string) => api.request<PhotoDetail>(`/api/v1/ops/delivery-photos/${selected}/decision`, { method: 'POST', body: { decision } }),
    onSuccess: () => {
      setPicked(selected);
      void client.invalidateQueries({ queryKey: ['photos'] });
      void client.invalidateQueries({ queryKey: ['photo', selected] });
    },
  });
  return (
    <PhotoChecksView
      rows={list.data?.items} waiting={list.data?.waiting_review ?? 0} loading={list.isLoading}
      error={list.error} retry={() => void list.refetch()}
      selected={selected} onSelect={setPicked} detail={detail.data} detailError={detail.error ?? decide.error}
      deciding={decide.isPending} onDecide={(d) => decide.mutate(d)}
    />
  );
}
