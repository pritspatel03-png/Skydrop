// S3-UI-01 StaffingCard: one 4-hour block's suggested drones/operators.
export interface StaffingBlock {
  from: string; to: string; forecast_orders: number;
  suggested_drones: number; suggested_operators: number; peak?: boolean;
}

export function StaffingCard({ block }: { block: StaffingBlock }) {
  return (
    <div
      className="rounded-xl bg-d-raised p-3"
      style={block.peak ? { border: '1px solid #FFC24D', background: '#2B2210' } : undefined}
    >
      <div className="text-[12px] font-semibold text-d-muted">{block.from}–{block.to}</div>
      <div className="text-[18px] font-bold text-d-text">
        {block.suggested_drones} drones · {block.suggested_operators} ops
      </div>
      <div className="text-[12px] text-d-muted">~{block.forecast_orders} orders</div>
    </div>
  );
}
