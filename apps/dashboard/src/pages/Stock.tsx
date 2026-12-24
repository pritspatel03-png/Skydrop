// S4-FE-02 · RO-08: what will run out, when, and how much to order.
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { HubFilter } from '../components/Layout';
import { StockSide, StockView } from '../components/design/RO08';
import { Icon } from '../components/design/Svg';
import { api, useAuth } from '../lib/auth';
import { HUBS } from '../lib/insights';

type Item = {
  hub_id?: string;
  product_id: string;
  name: string;
  on_hand: number;
  forecast_7d: number;
  days_of_cover: number;
  suggested_restock: number;
  risk: string;
};
type StockData = {
  top10?: Pick<Item, 'hub_id' | 'name' | 'forecast_7d' | 'product_id'>[];
  items: Item[];
  metrics: { wape: number; baseline_wape: number };
};
function download(rows: Item[]) {
  const fields: (keyof Item)[] = [
    'hub_id',
    'name',
    'on_hand',
    'forecast_7d',
    'days_of_cover',
    'suggested_restock',
    'risk',
  ];
  const csv = [
    fields.join(','),
    ...rows.map((row) =>
      fields
        .map(
          (k) =>
            '"' +
            String(row[k])
              .replace(/^[=+@-]/, "'$&")
              .replaceAll('"', '""') +
            '"',
        )
        .join(','),
    ),
  ].join('\r\n');
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
  link.download = 'stock.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
const RISKS = [
  ['', 'All products'],
  ['stockout_risk', 'May run out'],
  ['low', 'Low'],
  ['ok', 'Enough'],
];
const date = (inDays: number, options: Intl.DateTimeFormatOptions) => new Date(Date.now() + inDays * 86400_000).toLocaleDateString('en-GB', { timeZone: 'Asia/Kolkata', ...options });
const hubName = (id?: string | null) => HUBS.find((h) => h.value === id)?.label ?? id ?? '';

export function Stock() {
  const hub = useAuth((s) => s.hubId);
  const [risk, setRisk] = useState('');
  const [picked, setPicked] = useState('');
  const q = useQuery({
    queryKey: ['stock', hub],
    queryFn: () => api.get<StockData>('/api/v1/insights/stock-forecast' + (hub ? '?hub_id=' + encodeURIComponent(hub) : '')),
  });
  const key = (i: { hub_id?: string; product_id: string }) => (i.hub_id ?? '') + i.product_id;
  const items = [...(q.data?.items ?? [])].sort((a, b) => a.days_of_cover - b.days_of_cover);
  const rows = items.filter((i) => !risk || i.risk === risk);
  const out = [...new Set(items.filter((i) => i.risk === 'stockout_risk').map((i) => i.name))];
  const top = q.data?.top10 ?? [...items].sort((a, b) => b.forecast_7d - a.forecast_7d).slice(0, 10);
  const item = rows.find((i) => key(i) === picked) ?? rows[0];
  const m = q.data?.metrics;

  return (
    <StockView
      tools={
        <>
          <select className="pick" aria-label="Stock level" value={risk} onChange={(e) => setRisk(e.target.value)}>
            {RISKS.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
                {q.data ? ` (${value ? items.filter((i) => i.risk === value).length : items.length})` : ''}
              </option>
            ))}
          </select>
          <HubFilter />
          <button className="ob whitespace-nowrap" style={{ gap: 8 }} disabled={!rows.length} onClick={() => download(rows)}>
            <Icon size={18} d="M12 3v12M7 10l5 5 5-5M4 16v4h16v-4" />
            Export CSV
          </button>
        </>
      }
      headline={
        q.isPending
          ? 'Loading the stock forecast…'
          : q.isError
            ? 'The stock forecast could not be loaded'
            : !out.length
              ? 'Nothing should run out this week'
              : out.length > 2
                ? `${out[0]}, ${out[1]} and ${out.length - 2} more may run out soon`
                : `${out.join(' and ')} may run out soon`
      }
      rows={rows.map((i) => ({
        id: key(i),
        name: i.name,
        sub: hub ? undefined : hubName(i.hub_id) || undefined,
        here: i.on_hand,
        week: i.forecast_7d,
        days: i.days_of_cover,
        restock: i.suggested_restock,
        risk: i.risk === 'stockout_risk',
      }))}
      chosen={item && key(item)}
      onPick={setPicked}
      ticks={[
        { day: 0, label: 'Today' },
        { day: 7, label: date(7, { weekday: 'short', day: 'numeric' }) },
        { day: 14, label: date(14, { day: 'numeric', month: 'short' }) },
      ]}
      foot={
        'Line: days until it is gone at the forecast pace.' +
        (m?.wape == null || m.baseline_wape == null ? '' : ` The forecast is usually ${Math.round(m.wape * 100)}% off, a simple average is ${Math.round(m.baseline_wape * 100)}% off.`)
      }
      empty={
        rows.length ? undefined : (
          <div style={{ padding: '24px 24px 40px', fontSize: 15, lineHeight: '22px' }} role={q.isError ? 'alert' : 'status'}>
            {q.isPending ? (
              ''
            ) : q.isError ? (
              <>
                <p className="dm">The numbers did not arrive.</p>
                <button className="lk" style={{ marginTop: 8 }} onClick={() => void q.refetch()}>
                  Try again
                </button>
              </>
            ) : (
              <p className="dm">No products here. Choose another hub or stock level.</p>
            )}
          </div>
        )
      }
      side={
        item && (
          <StockSide
            name={item.name}
            here={`${item.on_hand} left${item.hub_id || hub ? ' at ' + hubName(item.hub_id ?? hub) : ''}`}
            label="Most likely gone by"
            big={item.days_of_cover > 60 ? 'Over 60 days' : date(item.days_of_cover, { weekday: 'short', day: 'numeric', month: 'short' })}
            text={`It lasts about ${item.days_of_cover} days. The next 7 days need ${item.forecast_7d}.`}
            todo={[item.suggested_restock ? `Order ${item.suggested_restock} more. The hub decides, nothing is ordered from here.` : 'Nothing to order now.']}
            foot={
              <>
                <h3 className="j" style={{ marginBottom: 8, fontSize: 20, lineHeight: '28px', fontWeight: 600 }}>
                  Most needed, next 7 days
                </h3>
                <ol>
                  {top.map((i) => (
                    <li key={key(i)} className="n grid items-center gap-2.5" style={{ gridTemplateColumns: '140px 1fr 28px', height: 26 }}>
                      <span className="dm truncate" title={i.name}>
                        {i.name}
                      </span>
                      <span style={{ height: 8, borderRadius: 4, background: '#5B9BFF', width: `${(100 * i.forecast_7d) / Math.max(1, top[0].forecast_7d)}%` }} />
                      <b className="s text-right">{i.forecast_7d}</b>
                    </li>
                  ))}
                </ol>
              </>
            }
          />
        )
      }
    />
  );
}
