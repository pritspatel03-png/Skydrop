import { useState, useRef } from 'react';
import { logout, useAuth } from '../lib/auth';
import { sandbox } from '../lib/sandbox';
import { NavLink, Link } from 'react-router-dom';
import { navItems } from '../nav';

const icons: Record<string, string> = {
  '/': 'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2z M9 3v16M15 5v16',
  '/dispatch': 'M3 6h16l-4-4m4 4-4 4M21 18H5l4 4m-4-4 4-4',
  '/demo': 'M6 3l14 9-14 9z',
  '/sos': 'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z',
  '/rentals': 'M4 5h16v15H4zM4 10h16M8 3v4M16 3v4M8 15h8',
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
  '/compare': 'M5 21h4M7 21V8l6-4h6M17 4v17',
  '/hub-planner': 'M12 21s-7-6-7-12a7 7 0 0 1 14 0c0 6-7 12-7 12zM12 6v6M9 9h6',
  '/photo-checks': 'M3 7h4l2-3h6l2 3h4v13H3zM12 10a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7',
  '/settings':
    'M3 7h5m4 0h9M3 17h10m4 0h4M12 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0M17 17a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
};
export function Sidebar() {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const user = useAuth((s) => s.user);
  function close() {
    setOpen(false);
    toggle.current?.focus();
  }
  return (
    <div
      className="rail-slot"
      onKeyDown={(e) => {
        if (e.key === 'Escape' && open) close();
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      {open && <div className="rail-mask" aria-hidden="true" onPointerDown={close} />}
      <nav aria-label="Operations" className="ops-rail" data-open={open}>
        <button
          ref={toggle}
          type="button"
          aria-expanded={open}
          aria-controls="ops-nav"
          aria-label={open ? 'Collapse sidebar' : 'Expand sidebar'}
          title={open ? 'Collapse sidebar' : 'Expand sidebar'}
          className="rail-toggle"
          onClick={() => setOpen(!open)}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            aria-hidden="true"
          >
            <rect x="2.5" y="4" width="19" height="16" rx="3" />
            <path d="M9 4v16" />
            <path d={open ? 'M16 9l-3 3 3 3' : 'M14 9l3 3-3 3'} />
          </svg>
          {open && <strong>SkyDrop Ops</strong>}
        </button>
        <ul id="ops-nav">
          {navItems.map((item) => (
            <li key={item.path}>
              <NavLink
                to={item.path}
                onClick={() => setOpen(false)}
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
                {open && <span>{item.label}</span>}
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="rail-foot">
          <Link
            to="/preview/O01"
            aria-label="Preview screens"
            title="Preview screens"
            onClick={() => setOpen(false)}
          >
            <span className="rail-mark" aria-hidden="true" />
            {open && 'Preview screens'}
          </Link>
          {user && (
            <button
              type="button"
              onClick={() => void logout()}
              aria-label={sandbox ? 'Exit' : 'Logout'}
              title={sandbox ? 'Exit' : 'Logout'}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                aria-hidden="true"
              >
                <path d="M11 4H4v16h7m-1-8h11m-5-5 5 5-5 5" />
              </svg>
              {open && (sandbox ? 'Exit' : 'Log out')}
            </button>
          )}
        </div>
      </nav>
    </div>
  );
}
