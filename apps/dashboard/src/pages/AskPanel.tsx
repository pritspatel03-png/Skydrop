// S7-FE-03: question in, table, bars and SQL out. Read-only. Motion S7-M9.
import { useEffect, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { motion } from 'motion/react';
import { ApiError } from '@skydrop/shared';
import { api } from '../lib/auth';
import { shake, useReducedMotion } from '../motion';

type Cell = string | number | boolean | null;
type Answer = {
  question: string; sql: string; columns: string[]; rows: Cell[][]; ms: number; explanation: string;
  chart: { type: string; x: string; y: string } | null;
};
const CHIPS = ['Stock-outs this week', 'Slowest drop points', 'Drone flights by hub'];
const title = (s: string) => s.replaceAll('_', ' ').replace(/^./, (c) => c.toUpperCase());

export function AskPanel({ close }: { close: () => void }) {
  const reduce = useReducedMotion();
  const client = useQueryClient();
  const [question, setQuestion] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const blockedBox = useRef<HTMLDivElement>(null);
  const history = useQuery({
    queryKey: ['copilot-history'],
    queryFn: () => api.get<{ items: { question: string }[] }>('/api/v1/ops/copilot/history'),
  });
  const ask = useMutation({
    mutationFn: (q: string) => api.post<Answer>('/api/v1/ops/copilot/ask', { question: q }),
    onSettled: () => client.invalidateQueries({ queryKey: ['copilot-history'] }),
  });
  const blocked = ask.error instanceof ApiError && ask.error.code === 'QUERY_BLOCKED';

  useEffect(() => input.current?.focus(), []);
  useEffect(() => {
    if (blocked) shake(blockedBox.current);
  }, [blocked, ask.error]);

  const submit = (q: string) => {
    if (q.trim().length < 3 || ask.isPending) return;
    setQuestion(q);
    ask.mutate(q.trim());
  };
  const a = ask.data;
  const y = a?.chart ? a.columns.indexOf(a.chart.y) : -1;
  const max = a && y >= 0 ? Math.max(...a.rows.map((r) => Number(r[y])), 0) || 1 : 1;
  const past = [...new Set((history.data?.items ?? []).map((h) => h.question))];

  return (
    <motion.aside
      aria-label="Ask your data"
      className="fixed inset-y-0 right-0 z-30 lg:z-20 w-full overflow-auto border-l border-d-line bg-d-panel p-[18px] sm:w-[500px] lg:relative"
      initial={reduce ? false : { x: 500 }}
      animate={{ x: 0 }}
      transition={{ type: 'spring', duration: 0.28, bounce: 0.1 }}
      onKeyDown={(e) => e.key === 'Escape' && close()}
    >
      <div className="flex items-center gap-2">
        <h2 className="font-head text-lg font-bold">Ask your data</h2>
        <span className="ml-auto rounded-full bg-d-raised px-2.5 py-1 text-xs font-bold text-d-muted">Read-only</span>
        <button aria-label="Close" className="min-h-12 min-w-12 rounded-lg text-d-muted" onClick={close}>×</button>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit(question);
        }}
      >
        <input
          ref={input}
          list="past-questions"
          aria-label="Your question"
          placeholder="Ask about orders, stock, flights or weather"
          maxLength={300}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          className="mt-2 min-h-12 w-full rounded-xl border border-d-link bg-d-raised px-3.5 text-sm"
        />
        <datalist id="past-questions">
          {past.map((q) => <option key={q} value={q} />)}
        </datalist>
      </form>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {CHIPS.map((c) => (
          <button key={c} className="min-h-12 rounded-full border border-d-line px-2.5 text-xs" disabled={ask.isPending} onClick={() => submit(c)}>
            {c}
          </button>
        ))}
      </div>

      {ask.isPending && <p role="status" className="mt-4 text-sm text-d-muted">Working out the answer…</p>}
      {blocked && (
        <div ref={blockedBox} role="alert" className="mt-4 rounded-[10px] border border-d-errorBorder bg-d-errorBg px-3 py-2.5 text-[13px] text-d-errorText">
          <b>Blocked:</b> only read-only questions are allowed ({String((ask.error as ApiError).details?.reason ?? 'NOT_SELECT')}).
        </div>
      )}
      {ask.isError && !blocked && <p role="alert" className="mt-4 text-sm text-d-hold">{ask.error.message}</p>}

      {a && (
        <div key={a.sql + a.ms} className="fade-in mt-4 space-y-3 text-sm">
          <p>{a.explanation}</p>
          {a.rows.length > 0 && (
            <div className="max-h-72 overflow-auto">
              <table className="w-full text-left text-[13px]">
                <thead className="text-xs text-d-muted">
                  <tr>{a.columns.map((c) => <th key={c} className="border-b border-d-line px-2 py-2">{title(c)}</th>)}</tr>
                </thead>
                <tbody>
                  {a.rows.map((row, i) => (
                    <motion.tr
                      key={i}
                      className="border-b border-d-rowLine"
                      initial={reduce ? false : { opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: reduce ? 0 : Math.min(i, 12) * 0.04 }}
                    >
                      {row.map((v, n) => <td key={n} className="px-2 py-2 tabular-nums">{v == null ? '—' : String(v)}</td>)}
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {a.chart && (
            <div aria-hidden="true" className="space-y-1.5 text-xs">
              {a.rows.slice(0, 10).map((r, i) => (
                <div key={i} className="grid grid-cols-[120px_1fr] items-center gap-2">
                  <span className="truncate">{String(r[0])}</span>
                  <span className="flex items-center gap-2">
                    <motion.span
                      className="h-3 rounded bg-d-link"
                      initial={reduce ? false : { width: 0 }}
                      animate={{ width: `${(Number(r[y]) / max) * 75}%` }}
                      transition={{ duration: reduce ? 0 : 0.5 }}
                    />
                    {String(r[y])}
                  </span>
                </div>
              ))}
            </div>
          )}
          <details className="rounded-[10px] border border-d-line bg-d-bg px-3 py-2.5">
            <summary className="cursor-pointer text-[13px] font-semibold text-d-muted">SQL (read-only, {a.ms} ms)</summary>
            <pre className="mt-2 whitespace-pre-wrap font-mono text-xs text-d-muted">{a.sql}</pre>
          </details>
        </div>
      )}
    </motion.aside>
  );
}
