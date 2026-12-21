import { useQuery } from '@tanstack/react-query';
import { getFleetDrones } from '../lib/ops';
import { motion } from 'motion/react';
import { useReducedMotion } from '../motion';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';

import { useAuth } from '../lib/auth';

export function Layout() {
  const location = useLocation();
  const reduce = useReducedMotion();
  return (
    <div data-route={location.pathname} className="night flex h-full bg-d-bg text-d-text">
      <Sidebar />
      <div className="flex flex-1 flex-col min-w-0">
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

export function HubFilter() {
  const hubId = useAuth((s) => s.hubId);
  const hubs = useQuery({
    queryKey: ['fleet', null],
    queryFn: () => getFleetDrones(null),
    staleTime: 60000,
  });
  const setHub = useAuth((s) => s.setHub);

  return (
    <select
      aria-label="Hub filter"
      className="hub-filter"
      value={hubId ?? ''}
      onChange={(e) => setHub(e.target.value || null)}
    >
      <option value="">All hubs</option>
      {[...new Set(hubs.data?.items.map((d) => d.hub_id))].sort().map((id) => (
        <option key={id} value={id}>
          {id.replace(/^hub_/, '').replace(/^./, (c) => c.toUpperCase())}
        </option>
      ))}
    </select>
  );
}
