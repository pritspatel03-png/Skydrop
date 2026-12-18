import { NavLink } from 'react-router-dom';
import { navItems } from '../nav';

const icons: Record<string, string> = {
  '/': 'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2z M9 3v16M15 5v16',
  '/dispatch': 'M3 6h16l-4-4m4 4-4 4M21 18H5l4 4m-4-4 4-4',
  '/demo': 'M6 3l14 9-14 9z',
  '/metrics': 'M3 3h18v14H3zM12 17v4M8 21h8M6 13l4-5 4 3 4-5',
  '/reasons': 'M3 20h18M6 15V9m6 6V4m6 11v-4',
  '/orders': 'M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10M8 4l9 5',
  '/demo/locker': 'M4 3h16v18H4zM4 12h16M10 7h4M10 16h4',
  '/riders':
    'M9 16a4 4 0 1 1-8 0 4 4 0 0 1 8 0M23 16a4 4 0 1 1-8 0 4 4 0 0 1 8 0M5 16l5-8h6l3 8M10 8l3 8H5M8 5h4M16 8l-1-4h3',
  '/demand': 'M3 20V4M3 20h18M7 15l5-6 4 3 5-8',
  '/peak-time': 'M4 20V12h3v8zM11 20V4h3v16zM18 20V8h3v12z',
  '/stock': 'M3 4h18v5H3zM5 9v11h14V9M10 13h4',
  '/eta': 'M21 13a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 13l4-5M10 1h4',
  '/prescriptions': 'M5 3h14v18H5zM9 10h6M12 7v6M9 17h6',
  '/fleet': 'M12 2l9 4v6q0 6-9 10-9-4-9-10V6zM8 12l3 3 5-6',
  '/airspace': 'M2 11l20-9-9 20-2-9z',
  '/settings':
    'M3 7h5m4 0h9M3 17h10m4 0h4M12 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0M17 17a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
};
export function Sidebar() {
  return (
    <nav
      aria-label="Operations"
      className="w-[72px] shrink-0 border-r border-d-line bg-d-panel h-full overflow-y-auto py-4"
    >
      <div className="mb-5 flex justify-center">
        <span
          aria-label="SkyDrop"
          className="grid size-10 place-items-center rounded-xl bg-[#7969f5]"
        >
          <span className="size-2.5 rotate-45 rounded-sm bg-white" />
        </span>
      </div>
      <ul className="space-y-1">
        {navItems.map((item) => (
          <li key={item.path}>
            <NavLink
              to={item.path}
              end
              aria-label={item.label}
              title={item.label}
              className={({ isActive }) =>
                'mx-auto flex h-12 w-12 items-center justify-center rounded-xl motion-safe:transition-colors ' +
                (isActive
                  ? 'bg-d-raised ring-1 ring-inset ring-d-link text-d-text'
                  : 'text-d-muted hover:bg-d-raised hover:text-d-text')
              }
            >
              <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  d={icons[item.path]}
                  stroke="currentColor"
                  fill="none"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
