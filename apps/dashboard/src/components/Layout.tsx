import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { HealthBadge } from './HealthBadge';
import { KpiBar } from './KpiBar';
import { useAuth, logout } from '../lib/auth';

export function Layout() {
  const user = useAuth((s) => s.user);
  const hubId = useAuth((s) => s.hubId);
  const setHub = useAuth((s) => s.setHub);

  return (
    <div className="flex h-full bg-background text-text">
      <Sidebar />
      <div className="flex flex-1 flex-col min-w-0">
        <header className="flex items-center justify-between gap-4 border-b bg-white px-4 py-2">
          <KpiBar />
          <div className="flex items-center gap-3">
            <select
              className="rounded-button border px-2 py-1 text-sm"
              value={hubId ?? ''}
              onChange={(e) => setHub(e.target.value || null)}
              title="Hub filter"
            >
              <option value="">All hubs</option>
              {/* Hub list is seeded; dispatcher can type-filter by id for now. */}
            </select>
            <HealthBadge />
            <div className="flex items-center gap-2">
              <div className="text-right text-xs leading-tight">
                <div className="font-semibold">{user?.name ?? user?.phone ?? 'User'}</div>
                <div className="text-text/50 capitalize">{user?.role}</div>
              </div>
              <button onClick={() => logout()} className="rounded-button border px-2 py-1 text-sm hover:bg-background">
                Logout
              </button>
            </div>
          </div>
        </header>
        <main className="flex-1 min-h-0 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
