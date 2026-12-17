import { useQuery } from '@tanstack/react-query';
import { getFleetDrones } from '../lib/ops';
import { motion } from 'motion/react';
import { useReducedMotion } from '../motion';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { HealthBadge } from './HealthBadge';
import { KpiBar } from './KpiBar';
import { useAuth, logout } from '../lib/auth';

export function Layout() {
  const location = useLocation();
  const compact = ['/eta', '/fleet','/peak-time','/demand','/stock','/dispatch','/riders'].includes(location.pathname);
  const reduce = useReducedMotion();
  const user = useAuth((s) => s.user);
  const hubId = useAuth((s) => s.hubId);
  const hubs = useQuery({
    queryKey: ['fleet', null],
    queryFn: () => getFleetDrones(null),
    staleTime: 60000,
  });
  const setHub = useAuth((s) => s.setHub);

  return (
    <div className="flex h-full bg-d-bg text-d-text">
      <Sidebar />
      <div className="flex flex-1 flex-col min-w-0">
        <header
          className={
            compact
              ? 'flex items-center justify-end gap-2 px-5 pt-3 xl:absolute xl:top-[18px] xl:right-5 xl:z-10 xl:p-0'
              : 'flex items-center justify-between gap-4 border-b border-d-line bg-d-panel px-4 py-2'
          }
        >
          {!compact && <KpiBar />}
          <div className="flex items-center gap-3">
            <select
              className="rounded-button border border-d-line bg-d-raised px-2 py-1 text-sm text-d-text"
              value={hubId ?? ''}
              onChange={(e) => setHub(e.target.value || null)}
              title="Hub filter"
            >
              <option value="">All hubs</option>
              {[...new Set(hubs.data?.items.map((d) => d.hub_id))].sort().map((id) => (
                <option value={id} key={id}>
                  {id}
                </option>
              ))}
            </select>
            {!compact && (
              <>
                {' '}
                <a
                  href={`${import.meta.env.BASE_URL}model-card-demand.md`}
                  target="_blank"
                  rel="noreferrer"
                  title="All ML results are from simulated data — open the demand model card"
                  className="text-xs text-d-muted underline hover:text-d-text"
                >
                  About this data
                </a>
                <HealthBadge />
              </>
            )}
            <div className="flex items-center gap-2">
              <div className={compact ? 'sr-only' : 'text-right text-xs leading-tight'}>
                <div className="font-semibold">{user?.name ?? user?.phone ?? 'User'}</div>
                <div className="text-d-muted capitalize">{user?.role}</div>
              </div>
              <button
                onClick={() => logout()}
                className="rounded-button border border-d-line px-2 py-1 text-sm text-d-muted hover:bg-white/5 hover:text-d-text"
              >
                Logout
              </button>
            </div>
          </div>
        </header>
        <main className="flex-1 min-h-0 overflow-auto">
          <motion.div
            className="h-full"
            key={location.pathname.split('/')[1]}
            initial={reduce ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
          >
            <Outlet />
          </motion.div>
        </main>
      </div>
    </div>
  );
}
