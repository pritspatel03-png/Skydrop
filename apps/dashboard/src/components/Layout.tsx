import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { HealthBadge } from './HealthBadge';

export function Layout() {
  return (
    <div className="flex h-full bg-background text-text">
      <Sidebar />
      <div className="flex flex-1 flex-col min-w-0">
        <header className="flex items-center justify-between border-b bg-white px-4 py-3">
          {/* KPI slot (filled in S2-FE-07) */}
          <div id="kpi-slot" className="flex-1 text-sm text-text/50">
            KPIs — coming in Sprint 2
          </div>
          <div className="flex items-center gap-4">
            <HealthBadge />
            {/* User menu placeholder (real auth in S2-FE-01) */}
            <div className="h-8 w-8 rounded-full bg-text/10" title="User menu (Sprint 2)" />
          </div>
        </header>
        <main className="flex-1 min-h-0 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
