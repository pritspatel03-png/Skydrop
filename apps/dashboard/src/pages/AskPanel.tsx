// S7-FE-03: question in, table, bars and SQL out. Read-only.
import { type RefObject, useEffect, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ApiError } from '@skydrop/shared';
import { Answered, Asked, AskView, Refused } from '../components/design/S7x04';
import { api } from '../lib/auth';

type Cell = string | number | boolean | null;
type Answer = {
  question: string; sql: string; columns: string[]; rows: Cell[][]; ms: number; explanation: string;
  chart: { type: string; x: string; y: string } | null;
};
type Turn = { id: number; question: string; answer?: Answer; error?: Error };
const IDEAS = ['Which items ran out this week?', 'Which drop points are slowest?'];
const SAFE_IDEA = 'How many orders were cancelled this week?';
const title = (s: string) => s.replaceAll('_', ' ').replace(/^./, (c) => c.toUpperCase()).replace(/ pct$/, ' %');

function Reply({ answer: a }: { answer: Answer }) {
  const y = a.chart ? a.columns.indexOf(a.chart.y) : -1;
  const max = Math.max(...a.rows.map((r) => Number(r[y]) || 0), 0) || 1;
  return (
    <Answered
      text={a.explanation}
      columns={a.columns.map((c, i) => ({ label: title(c), bar: i === y, right: i !== y && a.rows.length > 0 && a.rows.every((r) => r[i] == null || typeof r[i] === 'number') }))}
      rows={a.rows.map((r) => ({ cells: r.map((v) => (v == null ? '—' : String(v))), share: (Number(r[y]) || 0) / max }))}
      sql={a.sql}
      ms={a.ms}
    />
  );
}

export function AskPanel({ input }: { input: RefObject<HTMLInputElement> }) {
  const client = useQueryClient();
  const [question, setQuestion] = useState('');
  const [turns, setTurns] = useState<Turn[]>([]);
  const end = useRef<HTMLDivElement>(null);
  const history = useQuery({
    queryKey: ['copilot-history'],
    queryFn: () => api.get<{ items: { question: string }[] }>('/api/v1/ops/copilot/history'),
  });
  const settle = (id: number, result: Partial<Turn>) => setTurns((all) => all.map((t) => (t.id === id ? { ...t, ...result } : t)));
  const ask = useMutation({
    mutationFn: (t: Turn) => api.post<Answer>('/api/v1/ops/copilot/ask', { question: t.question }),
    onSuccess: (answer, t) => settle(t.id, { answer }),
    onError: (error, t) => settle(t.id, { error }),
    onSettled: () => client.invalidateQueries({ queryKey: ['copilot-history'] }),
  });
  useEffect(() => {
    end.current?.scrollIntoView?.({ block: 'nearest' });
  }, [turns]);

  const submit = (q: string) => {
    if (q.trim().length < 3 || ask.isPending) return;
    const turn = { id: Date.now(), question: q.trim() };
    setTurns((all) => [...all, turn]);
    setQuestion('');
    ask.mutate(turn);
  };

  return (
    <AskView
      ideas={IDEAS}
      onAsk={submit}
      busy={ask.isPending}
      value={question}
      onChange={setQuestion}
      input={input}
      past={[...new Set((history.data?.items ?? []).map((h) => h.question))]}
    >
      {!turns.length && (
        <p style={{ fontSize: 15, lineHeight: '23px' }}>Ask in your own words. You get the answer, the rows behind it and the SQL that found them.</p>
      )}
      {turns.map((t, i) => {
        const blocked = t.error instanceof ApiError && t.error.code === 'QUERY_BLOCKED' ? t.error : null;
        return (
          <div key={t.id} style={i ? { marginTop: 18 } : undefined}>
            <Asked first={!i}>{t.question}</Asked>
            {t.answer ? (
              <Reply answer={t.answer} />
            ) : blocked ? (
              <Refused
                text={blocked.details.reason === 'NOT_SELECT' ? 'I can only read data, not change it.' : 'I cannot answer that from the data I may read.'}
                idea={SAFE_IDEA}
                onAsk={submit}
                busy={ask.isPending}
              />
            ) : t.error ? (
              <p role="alert" className="bad" style={{ marginTop: 14, fontSize: 15, lineHeight: '23px' }}>
                {t.error.message}{' '}
                <button type="button" className="lk" onClick={() => submit(t.question)}>
                  Ask again
                </button>
              </p>
            ) : (
              <p className="dm" style={{ marginTop: 14, fontSize: 15 }}>
                Working out the answer…
              </p>
            )}
          </div>
        );
      })}
      <div ref={end} />
    </AskView>
  );
}
