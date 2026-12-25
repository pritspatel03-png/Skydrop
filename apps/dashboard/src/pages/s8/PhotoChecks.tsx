// S8-FE-04 · S8x-04: delivery photo checks. A person decides, and the first action is to ask the rider.
import { useEffect, useMemo, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { motion } from 'motion/react';
import { api } from '../../lib/auth';
import { useReducedMotion } from '../../motion';
import { Icon } from '../../components/design/Svg';
import { Status } from './ui';
import { Empty } from '../../components/Scene';

export interface PhotoRow {
  id: string; order_id: string; result: string; reasons: string[]; decision: string | null;
  thumbnail_url?: string; created_at: string; courier: string; place: string;
}
export interface PhotoDetail extends PhotoRow {
  similarity?: number | null; url: string; captured_at: string;
  checks: { code: string; passed: boolean | null; value: number | null }[];
  earlier: (PhotoRow & { url: string }) | null;
}
type Decision = 'looks_fine' | 'ask_rider';
type Mode = 'Slide' | 'Side by side' | 'Overlay';
const MODES: Mode[] = ['Slide', 'Side by side', 'Overlay'];
const DAY = 86400000;

// Plain words first; the model's own numbers sit under "Details of each check".
export const REASONS: Record<string, string> = {
  REUSED_PHOTO: 'Same as an earlier photo',
  NO_PACKAGE: 'No package seen',
  FAR_FROM_DROP: 'Far from the drop point',
  TIME_MISMATCH: 'Not taken at arrival',
};
const ORDER = ['REUSED_PHOTO', 'NO_PACKAGE', 'FAR_FROM_DROP', 'TIME_MISMATCH'];
const SCORES: Record<string, (v: number) => string> = {
  NO_PACKAGE: (v) => `CLIP score ${v.toFixed(2)}`,
  REUSED_PHOTO: (v) => `${v} of 64 hash bits differ`,
  FAR_FROM_DROP: (v) => `GPS ${v} m from the drop point`,
  TIME_MISMATCH: (v) => `${Math.round(v)} min from arrival`,
};

const when = (iso: string, o: Intl.DateTimeFormatOptions) => new Date(iso).toLocaleString('en-IN', { ...o, timeZone: 'Asia/Kolkata' });
const clock = (iso: string) => when(iso, { hour: '2-digit', minute: '2-digit', hour12: false });
const dayName = (iso: string) => when(iso, { weekday: 'short', day: 'numeric', month: 'short' }).replace(',', '');
const fileUrl = (url: string) => (url.startsWith('/api/') ? `${import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000'}${url}` : url);
const short = (id: string) => id.replace(/^SD-/, '');
const firstName = (courier: string) => courier.split(' (')[0] || 'the rider';

function daysAgo(photo: PhotoDetail) {
  if (!photo.earlier) return null;
  return Math.max(0, Math.round((new Date(photo.created_at).getTime() - new Date(photo.earlier.created_at).getTime()) / DAY));
}

function headline(photo: PhotoDetail) {
  const failed = ORDER.find((code) => photo.checks.some((c) => c.code === code && c.passed === false));
  if (failed === 'REUSED_PHOTO') {
    const d = daysAgo(photo);
    return `Almost the same as a photo from ${d === null ? 'earlier' : d === 0 ? 'earlier today' : d === 1 ? 'yesterday' : `${d} days ago`}`;
  }
  if (failed === 'NO_PACKAGE') return 'No package seen in this photo';
  if (failed === 'FAR_FROM_DROP') return 'Taken far from the drop point';
  if (failed === 'TIME_MISMATCH') return 'Taken a long time after arrival';
  return 'This photo looks right';
}

function checkRows(photo: PhotoDetail) {
  const rows = ORDER.flatMap((code) => {
    const c = photo.checks.find((x) => x.code === code);
    if (!c) return [];
    const value =
      c.passed === null || c.value === null ? 'Not run'
        : code === 'REUSED_PHOTO' ? `${Math.round(photo.similarity != null ? photo.similarity * 100 : ((64 - c.value) / 64) * 100)}% alike`
        : code === 'NO_PACKAGE' ? (c.passed ? 'yes' : 'no')
        : code === 'FAR_FROM_DROP' ? `${c.value} m`
        : clock(photo.captured_at);
    const label = { REUSED_PHOTO: 'New photo', NO_PACKAGE: 'Our label is visible', FAR_FROM_DROP: 'Near the drop point', TIME_MISMATCH: 'Taken after arrival' }[code]!;
    return [{ code, label, value, passed: c.passed, score: c.value === null ? 'Not run' : SCORES[code](c.value) }];
  });
  return [...rows.filter((r) => r.passed === false), ...rows.filter((r) => r.passed !== false)];
}

function Thumb({ row, selected, onPick, large }: { row: PhotoRow; selected: boolean; onPick: () => void; large?: boolean }) {
  const img = row.thumbnail_url ? fileUrl(row.thumbnail_url) : undefined;
  const reason = row.reasons.length ? REASONS[row.reasons[0]] ?? row.reasons[0] : 'Fine';
  return (
    <button type="button" aria-pressed={selected} aria-label={`${row.order_id}, ${row.reasons.length ? reason : 'fine'}`} onClick={onPick} className={large ? 'photo-large' : 'photo-small'}>
      <span className="picture">{img && <img alt="" src={img} />}</span>
      {large ? (
        <>
          <b className="n">{short(row.order_id)}</b>
          <span style={{ gridColumn: '1 / -1' }}>{reason}</span>
        </>
      ) : (
        <span className="dm n block truncate" style={{ fontSize: 12, lineHeight: '20px' }}>{short(row.order_id)}</span>
      )}
    </button>
  );
}

function Compare({ photo, viaKey, placeholder, now }: { photo: PhotoDetail; viaKey: boolean; placeholder?: boolean; now?: string }) {
  const reduce = useReducedMotion();
  const [mode, setMode] = useState<Mode>('Slide');
  const [position, setPosition] = useState(50);
  const pair = photo.earlier;
  const earlierLabel = pair ? `Earlier, ${pair.order_id}, ${dayName(pair.created_at)}` : '';
  const thisLabel = `This delivery, ${dayName(photo.created_at) === dayName(now ?? new Date().toISOString()) ? 'today' : dayName(photo.created_at)} ${clock(photo.created_at)}`;
  return (
    // Next photo: no delay by keyboard, a 120 ms fade by mouse (S8-M4).
    <motion.section key={photo.id} aria-label="Compare" className="min-w-0" initial={viaKey ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.12 }}>
      <header className="flex items-center justify-between" style={{ height: 36 }}>
        <h2 className="j n min-w-0 truncate" style={{ fontSize: 20, fontWeight: 700 }}>{photo.order_id}</h2>
        {pair && (
          <div role="radiogroup" aria-label="Compare by" className="seg" style={{ gridAutoColumns: 'auto', minWidth: 0 }}>
            {MODES.map((m) => (
              <button key={m} type="button" role="radio" aria-checked={m === mode} style={{ padding: '0 14px' }} onClick={() => setMode(m)}>{m}</button>
            ))}
          </div>
        )}
      </header>
      <div className="photo-stage">
        <img alt="This delivery" src={fileUrl(photo.url)} className="h-full min-w-0 flex-1 object-cover" />
        {pair && mode === 'Side by side' && <img alt="Earlier delivery" src={fileUrl(pair.url)} className="order-first h-full min-w-0 flex-1 object-cover" />}
        {pair && mode === 'Slide' && (
          <img alt="Earlier delivery" src={fileUrl(pair.url)} className="absolute inset-0 h-full w-full object-cover" style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }} />
        )}
        {pair && mode === 'Overlay' && (
          <motion.img key="overlay" alt="Earlier delivery" src={fileUrl(pair.url)} className="absolute inset-0 h-full w-full object-cover"
            initial={reduce ? { opacity: 0 } : { x: '-100%', opacity: 1 }}
            animate={reduce ? { opacity: 0.5 } : { x: ['-100%', '0%', '0%'], opacity: [1, 1, 0.5] }}
            transition={reduce ? { duration: 0.15 } : { duration: 0.45, times: [0, 0.667, 1], ease: [0.2, 0, 0, 1] }} />
        )}
        {pair && mode === 'Slide' && (
          <div aria-hidden className="pointer-events-none absolute inset-y-0 w-[3px] -translate-x-1/2 bg-white" style={{ left: `${position}%` }}>
            <span className="absolute left-1/2 top-1/2 grid size-[52px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-ink"><Icon d="M8 7l-5 5 5 5M16 7l5 5-5 5" size={26} width={2.6} /></span>
          </div>
        )}
        {pair && mode !== 'Side by side' && mode !== 'Overlay' && (
          <input type="range" min={0} max={100} aria-label="Drag to compare" value={position} onChange={(e) => setPosition(Number(e.target.value))}
            className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0" />
        )}
        {pair && <span className="tag left-4 top-4">{earlierLabel}</span>}
        <span className="tag right-4 top-4">{thisLabel}</span>
        {placeholder && <span className="tag bottom-4 left-4" style={{ fontWeight: 400 }}>Placeholder pictures</span>}
      </div>
      {pair && (
        <p style={{ marginTop: 16, fontSize: 15, lineHeight: '22px' }}>
          {photo.checks.some((c) => c.code === 'REUSED_PHOTO' && c.passed === false)
            ? `Same door, same bag, same angle?${mode === 'Slide' ? ' Drag the handle to check it yourself.' : ''}`
            : 'The photo from the last delivery here, for comparison.'}
        </p>
      )}
      {pair && mode !== 'Side by side' && (
        <div className="dm n grid grid-cols-2" style={{ marginTop: 22, gap: 16, fontSize: 13 }}>
          {[[pair.url, `Earlier. Rider ${firstName(pair.courier)}, ${pair.place}`], [photo.url, `This delivery. Rider ${firstName(photo.courier)}, ${photo.place}`]].map(([src, cap]) => (
            <figure key={cap}>
              <img alt="" src={fileUrl(src)} className="w-full object-cover" style={{ height: 148, borderRadius: 8, objectPosition: '50% 79%' }} />
              <figcaption style={{ marginTop: 8 }}>{cap}</figcaption>
            </figure>
          ))}
        </div>
      )}
      <p className="dm" style={{ marginTop: 16, fontSize: 12 }}>Faces are blurred before a photo is stored.</p>
    </motion.section>
  );
}

const LINE = '1px solid #24344D';

function Findings({ photo, deciding, onDecide }: { photo: PhotoDetail; deciding?: boolean; onDecide: (d: Decision) => void }) {
  const rows = checkRows(photo);
  const [open, setOpen] = useState(false);
  return (
    <aside aria-label="What we found" className="flex min-h-0 flex-col" style={{ background: '#111C2E' }}>
      <div className="min-h-0 flex-1 overflow-auto" style={{ padding: '64px 24px 16px' }}>
        <h2 className="j" style={{ minHeight: 148, marginRight: -4, fontSize: 30, lineHeight: '37px', fontWeight: 600 }}>{headline(photo)}</h2>
        <ul style={{ marginTop: 28 }}>
          {rows.map((r) => (
            <li key={r.code} className="flex items-center" style={{ gap: 12, height: 52, borderTop: LINE, fontSize: 14 }}>
              <span role="img" aria-label={r.passed === null ? 'Not run' : r.passed ? 'Passed' : 'Failed'}>
                <Icon d={r.passed === null ? 'M6 12h12' : r.passed ? 'M5 12.5l4.5 4.5L19 7.5' : 'M6 6l12 12M18 6L6 18'} width={2.6} color={r.passed === null ? '#9FB0C7' : r.passed ? '#3DD68C' : '#FF6B6E'} />
              </span>
              <span className="flex-1" style={{ fontWeight: r.passed === false ? 700 : 400 }}>{r.label}</span>
              <span className={r.passed === false ? 's n' : 'dm n'}>{r.value}</span>
            </li>
          ))}
        </ul>
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="dm flex items-center" style={{ height: 36, margin: '14px 0 0 -6px', gap: 6 }}>
          <Icon d={open ? 'M6 9l6 6 6-6' : 'M9 6l6 6-6 6'} size={16} />
          Details of each check
        </button>
        {open && (
          <ul className="dm" style={{ marginTop: 4, fontSize: 12, lineHeight: '20px' }}>
            {rows.map((r) => <li key={r.code}>{r.label}: {r.score}</li>)}
          </ul>
        )}
      </div>
      <div className="flex-none" style={{ padding: '20px 24px 12px', borderTop: LINE }}>
        <p style={{ minHeight: 64, fontSize: 15, lineHeight: '22px' }}>A person decides. Ask the rider first, there may be a simple reason.</p>
        <button type="button" disabled={deciding} aria-pressed={photo.decision === 'ask_rider'} onClick={() => onDecide('ask_rider')} className="mb w-full" style={{ marginTop: 20, height: 52, borderRadius: 12, fontSize: 16 }}>
          Ask {firstName(photo.courier)}
        </button>
        <button type="button" disabled={deciding} aria-pressed={photo.decision === 'looks_fine'} onClick={() => onDecide('looks_fine')} className="ob w-full" style={{ marginTop: 12, height: 48, borderRadius: 12, fontSize: 15 }}>
          Looks fine
        </button>
        {photo.decision && (
          <p role="status" style={{ marginTop: 10, fontSize: 13 }}>
            Recorded: {photo.decision === 'looks_fine' ? 'looks fine' : 'asked the rider'}. Saved in the audit log.
          </p>
        )}
        <p className="dm" style={{ marginTop: 12, fontSize: 12 }}>Keys: 1 looks fine, 2 ask, arrows for next</p>
      </div>
    </aside>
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
  onDecide: (d: Decision) => void;
  /** Dev gallery only: stamps the drawn stand-in pictures. */
  placeholder?: boolean;
  /** Fixes "today" for fixtures and tests. */
  now?: string;
}

export function PhotoChecksView(p: PhotoChecksViewProps) {
  const [showAll, setShowAll] = useState(false);
  const viaKey = useRef(false);
  const { toCheck, fine } = useMemo(() => ({
    toCheck: (p.rows ?? []).filter((r) => r.result === 'REVIEW' && !r.decision),
    fine: (p.rows ?? []).filter((r) => !(r.result === 'REVIEW' && !r.decision)),
  }), [p.rows]);
  const sequence = useMemo(() => [...toCheck, ...fine].map((r) => r.id), [toCheck, fine]);
  const pick = (id: string, key = false) => { viaKey.current = key; p.onSelect(id); };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.metaKey || e.ctrlKey || e.altKey || t.tagName === 'INPUT' || t.tagName === 'TEXTAREA') return;
      if (e.key === '1' || e.key === '2') {
        if (p.detail && !p.deciding) p.onDecide(e.key === '1' ? 'looks_fine' : 'ask_rider');
        return;
      }
      const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (!step || !sequence.length) return;
      e.preventDefault();
      const next = sequence[Math.min(sequence.length - 1, Math.max(0, sequence.indexOf(p.selected ?? '') + step))];
      if (next !== p.selected) pick(next, true);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const shownFine = showAll ? fine : fine.slice(0, 6);
  return (
    <div className="op photos">
      <nav aria-label="Photos" className="flex min-h-0 flex-col overflow-auto" style={{ background: '#0E192A', padding: '18px 0' }}>
        <h1 className="j" style={{ padding: '0 24px', fontSize: 20, lineHeight: '28px', fontWeight: 700 }}>
          {!p.rows ? 'Photo checks' : toCheck.length === 0 ? 'Nothing to check' : `${toCheck.length} photo${toCheck.length === 1 ? '' : 's'} to check`}
        </h1>
        <Status loading={p.loading} error={p.error} retry={p.retry} />
        {p.rows && p.rows.length === 0 && <Empty compact scene="carry-bag" title="No delivery photos yet" body="They appear after a rider or hub staff takes a handover photo." />}
        <div className="grid" style={{ marginTop: 18, gap: 8 }}>
          {toCheck.map((r) => <Thumb key={r.id} large row={r} selected={p.selected === r.id} onPick={() => pick(r.id)} />)}
        </div>
        {fine.length > 0 && (
          <>
            <h2 style={{ margin: '24px 24px 16px', fontSize: 14, lineHeight: '20px', fontWeight: 600 }}>Fine, nothing to do</h2>
            <div className="grid" style={{ gridTemplateColumns: 'repeat(3, 68px)', gap: '12px 4px', padding: '0 24px' }}>
              {shownFine.map((r) => <Thumb key={r.id} row={r} selected={p.selected === r.id} onPick={() => pick(r.id)} />)}
            </div>
            {fine.length > 6 && (
              <button type="button" onClick={() => setShowAll(!showAll)} className="lk self-start" style={{ height: 32, margin: '32px 24px 0' }}>
                {showAll ? 'Show fewer' : `All ${(p.rows ?? []).length} today`}
              </button>
            )}
          </>
        )}
        <p className="mt-auto" style={{ padding: '18px 24px 0' }}><span className="sim">Simulated data</span></p>
      </nav>
      <div className="min-h-0 min-w-0 overflow-auto" style={{ padding: '18px 24px 12px' }}>
        {p.selected && <Status loading={!p.detail && !p.detailError} error={p.detailError} />}
        {p.detail && <Compare key={p.detail.id} photo={p.detail} viaKey={viaKey.current} placeholder={p.placeholder} now={p.now} />}
      </div>
      {p.detail && <Findings photo={p.detail} deciding={p.deciding} onDecide={p.onDecide} />}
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
  const selected = picked ?? list.data?.items.find((r) => r.result === 'REVIEW' && !r.decision)?.id ?? list.data?.items[0]?.id ?? null;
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
