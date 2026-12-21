// S7-FE-07 · S7x-05: risk chip and "why" panel. A check for a person; it never blocks or cancels. Motion S7-M11.
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { motion } from 'motion/react';
import { confirmRisk, getOpsOrder, type RiskLevel } from '../lib/ops';
import { useReducedMotion } from '../motion';

export const ACTIONS: Record<string, string> = {
  CALL_TO_CONFIRM: 'Call to confirm',
  ASK_PREPAY: 'Ask to prepay',
  NONE: '—',
};
const REASONS: Record<string, string> = {
  NEW_USER: 'New user (first order)',
  CASH_ON_DELIVERY: 'Demo payment (like cash)',
  PIN_TEXT_MISMATCH: 'Map pin far from typed address',
  LATE_NIGHT: 'Late night',
  REPEAT_CANCELLATIONS: 'Cancelled orders before',
  UNUSUAL_VALUE: 'Unusual order value',
  MANY_ORDERS_TODAY: 'Many orders today',
  UNUSUAL_PATTERN: 'Unusual ordering pattern',
};
const TONE: Record<RiskLevel, string> = {
  high: 'bg-d-holdBg text-d-hold',
  medium: 'bg-d-packingBg text-d-packing',
  low: 'bg-d-deliveredBg text-d-delivered',
};
const NAME: Record<RiskLevel, string> = { high: 'High risk', medium: 'Medium', low: 'Low' };

export function RiskChip({ level, confirmed }: { level?: RiskLevel | null; confirmed?: boolean }) {
  const reduce = useReducedMotion();
  if (!level) return <span className="text-d-muted">—</span>;
  return (
    <motion.span
      key={confirmed ? 'confirmed' : level}
      className={`inline-block whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold ${confirmed ? TONE.low : TONE[level]}`}
      initial={reduce ? false : confirmed ? { scale: 0.8 } : level === 'high' ? { boxShadow: '0 0 0 0 currentColor' } : false}
      animate={confirmed || level !== 'high' ? { scale: 1 } : { boxShadow: '0 0 0 6px transparent' }}
      transition={{ duration: confirmed ? 0.2 : 0.6 }}
    >
      {confirmed ? '✓ Confirmed' : NAME[level]}
    </motion.span>
  );
}

export function RiskPanel({ id }: { id: string }) {
  const reduce = useReducedMotion();
  const client = useQueryClient();
  const order = useQuery({ queryKey: ['ops-order', id], queryFn: () => getOpsOrder(id) });
  const confirm = useMutation({
    mutationFn: () => confirmRisk(id),
    onSuccess: (next) => {
      client.setQueryData(['ops-order', id], next);
      client.invalidateQueries({ queryKey: ['ops-orders'] });
    },
  });
  if (order.isLoading) return <p role="status" className="mt-3 text-sm text-d-muted">Loading risk…</p>;
  if (order.isError) return <p role="alert" className="mt-3 text-sm text-d-hold">Could not load the risk score.</p>;
  const risk = order.data?.risk;
  if (!risk) return <p className="mt-3 text-sm text-d-muted">This order has no risk score.</p>;

  return (
    <section className="mt-3 space-y-3 text-d-text">
      <p className="text-[13px] text-d-muted">
        {order.data!.items_count} {order.data!.items_count === 1 ? 'item' : 'items'} · {order.data!.hub_name} · ••• {order.data!.phone_last4}
      </p>
      <p className="flex items-center gap-2 text-sm">
        <RiskChip level={risk.level} confirmed={risk.confirmed} /> score {risk.score.toFixed(2)}
      </p>
      {risk.details.length > 0 && (
        <div className="rounded-xl bg-d-raised p-3">
          <h3 className="mb-1.5 text-sm font-bold">Why</h3>
          {risk.details.map((r, i) => (
            <div key={r.code} className="grid grid-cols-[1fr_120px_44px] items-center gap-2 py-1 text-[13px]">
              <span>{REASONS[r.code] ?? r.code}</span>
              <span className="h-2.5 rounded-full bg-d-bg" aria-hidden="true">
                <motion.span
                  className="block h-full rounded-full bg-d-marigold"
                  initial={reduce ? false : { width: 0 }}
                  animate={{ width: `${Math.min(100, r.points * 2)}%` }}
                  transition={{ duration: reduce ? 0 : 0.5, delay: reduce ? 0 : i * 0.06 }}
                />
              </span>
              <span className="text-right tabular-nums text-d-packing">{r.points ? `+${r.points}%` : ''}</span>
            </div>
          ))}
        </div>
      )}
      {risk.suggested_action !== 'NONE' && (
        <p className="rounded-xl border border-d-line bg-d-packingBg p-3 text-sm text-d-packing">
          <b>Suggested:</b> {ACTIONS[risk.suggested_action].toLowerCase()} before dispatch. This is a check, not a block;
          never cancel automatically.
        </p>
      )}
      {!risk.confirmed && risk.level !== 'low' && (
        <button
          className="min-h-12 w-full rounded-full border border-d-line px-4 text-[13px] font-semibold"
          disabled={confirm.isPending}
          onClick={() => confirm.mutate()}
        >
          Mark confirmed
        </button>
      )}
      {confirm.isError && <p role="alert" className="text-xs text-d-hold">Could not save. Try again.</p>}
      <p className="text-xs text-d-muted">Model {risk.model_version} · trained on simulated orders · see ml/reports/risk.md</p>
    </section>
  );
}
