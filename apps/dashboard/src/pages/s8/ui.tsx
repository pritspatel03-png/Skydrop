// Sprint 8 dashboard parts shared by the three pages (COMPONENTS-SPRINT8.md).
import { useEffect, useState, type ReactNode } from 'react';

export const panel = 'rounded-xl border border-d-line bg-d-panel';
export const field = 'h-[38px] w-full rounded-lg border border-d-line bg-d-raised px-2.5 text-sm';
export const chip = 'rounded-lg bg-d-raised px-2.5 py-1.5 text-xs font-bold text-d-muted';
export const pill = 'h-9 rounded-full border border-d-line bg-d-panel px-3.5 text-[13px] font-semibold';

export function PageHeader({ title, note, children }: { title: string; note?: ReactNode; children?: ReactNode }) {
  return (
    <header className="flex min-h-9 flex-wrap items-center gap-3">
      <h1 className="font-head text-xl font-bold">{title}</h1>
      <span className={chip}>Simulated data</span>
      {note}
      <div className="ml-auto flex gap-3">{children}</div>
    </header>
  );
}

function useOnline() {
  const [online, setOnline] = useState(() => navigator.onLine);
  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    return () => { window.removeEventListener('online', update); window.removeEventListener('offline', update); };
  }, []);
  return online;
}

/** Loading, offline and error states. Returns null when there is nothing to say. */
export function Status({ loading, error, retry }: { loading?: boolean; error?: unknown; retry?: () => void }) {
  const online = useOnline();
  if (!online) return <p role="status" className="py-6 text-center text-d-packing">You are offline. These numbers may be out of date.</p>;
  if (error) {
    return (
      <div role="alert" className="flex flex-col items-center gap-3 py-6 text-d-errorText">
        <p>{(error as Error).message || 'Could not load this page.'}</p>
        {retry && <button type="button" className={pill} onClick={retry}>Try again</button>}
      </div>
    );
  }
  if (loading) return <p role="status" className="py-6 text-center text-d-muted">Loading…</p>;
  return null;
}

/** Fits lng/lat points into a box, keeping distances true at city scale. */
export function projector(points: [number, number][], width: number, height: number, pad = 40) {
  const k = Math.cos(((points[0]?.[1] ?? 23) * Math.PI) / 180);
  const xs = points.map((p) => p[0] * k);
  const ys = points.map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const scale = Math.min((width - 2 * pad) / (x1 - x0 || 0.01), (height - 2 * pad) / (y1 - y0 || 0.01));
  const offX = (width - (x1 - x0) * scale) / 2;
  const offY = (height - (y1 - y0) * scale) / 2;
  return {
    xy: ([lng, lat]: [number, number]): [number, number] => [offX + (lng * k - x0) * scale, height - offY - (lat - y0) * scale],
    pxPerKm: scale / 111.32,
  };
}
