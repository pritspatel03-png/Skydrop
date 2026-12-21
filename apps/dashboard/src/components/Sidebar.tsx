import { NavLink, Link } from 'react-router-dom';
import { navItems } from '../nav';

const icons: Record<string, string> = {
  '/': 'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2z M9 3v16M15 5v16',
  '/dispatch': 'M3 6h16l-4-4m4 4-4 4M21 18H5l4 4m-4-4 4-4',
  '/demo': 'M6 3l14 9-14 9z',
  '/metrics': 'M3 3h18v14H3zM12 17v4M8 21h8M6 13l4-5 4 3 4-5',
  '/reasons': 'M3 20h18M6 15V9m6 6V4m6 11v-4',
  '/orders': 'M5 3h14v18H5zM8 8h8m-8 4h5m-5 4h8',
  '/demo/locker': 'M4 3h16v18H4zM4 12h16M10 7h4M10 16h4',
  '/riders':
    'M9 16a4 4 0 1 1-8 0 4 4 0 0 1 8 0M23 16a4 4 0 1 1-8 0 4 4 0 0 1 8 0M5 16l5-8h6l3 8M10 8l3 8H5M8 5h4M16 8l-1-4h3',
  '/demand': 'M12 3l8 4.5v9L12 21l-8-4.5v-9Z',
  '/peak-time': 'M3 20h18M5 14l5-6 4 4 5-8',
  '/stock': 'M3 4h18v5H3zM5 9v11h14V9M10 13h4',
  '/eta': 'M21 13a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 13l4-5M10 1h4',
  '/prescriptions': 'M5 3h14v18H5zM9 10h6M12 7v6M9 17h6',
  '/fleet': 'M12 2l9 4v6q0 6-9 10-9-4-9-10V6zM8 12l3 3 5-6',
  '/today': 'M4 5h16v15H4zM4 10h16M8 3v4M16 3v4',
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
      <Link
        to="/preview/O01"
        title="Explore simulated dashboard"
        className="mb-5 flex justify-center"
      >
        <span
          aria-label="SkyDrop"
          className="grid size-10 place-items-center rounded-xl bg-[#7C6CF2]"
        >
          <span className="size-2.5 rotate-45 rounded-sm bg-white" />
        </span>
      </Link>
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
