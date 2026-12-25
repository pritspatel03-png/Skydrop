import { useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { logout, useAuth } from '../lib/auth';
import { sandbox } from '../lib/sandbox';
import { navItems } from '../nav';
import { Icon } from './design/Svg';

const icons: Record<string, string> = {
  '/sos': 'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z',
  '/today': 'M4 11l8-7 8 7v9H4zM10 20v-6h4v6',
  '/': 'M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14',
  '/orders': 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6',
  '/fleet': 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM12 9l3 3-3 3-3-3z',
  '/airspace': 'M4 8l7-4 9 5-2 10-10 1zM9 12.5h5',
  '/demand': 'M12 3l8 4.5v9L12 21l-8-4.5v-9zM14.5 12a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0',
  '/peak-time': 'M3 20h18M4 16c4 0 4-10 8-10s4 10 8 10M12 6v14',
  '/stock': 'M5 8h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2zM4 8l2-4h12l2 4M9 12h6',
  '/hub-planner': 'M12 21s-7-6-7-12a7 7 0 0 1 14 0c0 6-7 12-7 12zM12 6v6M9 9h6',
  '/rentals': 'M6 5h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM8 3v4M16 3v4M8 14h8',
  '/compare': 'M3 7h15M15 4l3 3-3 3M3 18h5v-4h5v4h8',
  '/eta': 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 7v5l3 3',
  '/demo/locker': 'M6 3h12a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM12 3v18M4 12h16M9 8h.01M17 8h.01M9 17h.01M17 17h.01',
  '/dispatch': 'M3 6h16l-4-4m4 4-4 4M21 18H5l4 4m-4-4 4-4',
  '/riders': 'M8.5 17a3 3 0 1 1-6 0 3 3 0 0 1 6 0M21.5 17a3 3 0 1 1-6 0 3 3 0 0 1 6 0M8.5 17h7L14 9h-3M14 9l1-3h3M4 11h5l2 3',
  '/photo-checks': 'M4 7h4l2-3h4l2 3h4v12H4zM12 9.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7',
  '/reasons': 'M3 20h18M6 15V9m6 6V4m6 11v-4',
  '/metrics': 'M5 4h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM12 16v4M8 20h8M10.5 7.5l4 2.5-4 2.5z',
  '/demo': 'M5 4h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM12 16v4M8 20h8M10.5 7.5l4 2.5-4 2.5z',
};

export function Sidebar({ current }: { current?: string }) {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const user = useAuth((s) => s.user);
  const location = useLocation();
  const pathname = current ?? location.pathname;
  function close() {
    setOpen(false);
    toggle.current?.focus();
  }
  // A page outside the short list still shows where you are.
  const shown = navItems.filter((i) => open || i.group !== 'more' || i.path === pathname);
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
      <nav aria-label="Main" className="ops-rail" data-open={open}>
        <Link to="/" className="rail-logo" aria-label="SkyDrop Ops" onClick={() => setOpen(false)}>
          <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
            <rect x="5" y="5" width="10" height="10" rx="1.5" transform="rotate(45 10 10)" fill="#fff" />
          </svg>
        </Link>
        <ul id="ops-nav">
          {shown.map((item, i) => (
            <li key={item.path} className={i && shown[i - 1].group !== item.group ? 'rail-gap ' + item.group : undefined}>
              <Link to={item.path} ref={item.path === pathname ? (el) => void el?.scrollIntoView?.({ block: 'nearest' }) : undefined} aria-current={item.path === pathname ? 'page' : undefined} aria-label={item.label} onClick={() => setOpen(false)}>
                <Icon d={icons[item.path]} size={22} width={1.9} />
                <span className="rail-label">{item.label}</span>
              </Link>
            </li>
          ))}
          {open && (
            <li className="rail-gap">
              <Link to="/preview/O01" onClick={() => setOpen(false)}>
                <Icon d="M3 5h18v12H3zM9 21h6" size={22} width={1.9} />
                <span className="rail-label">Preview screens</span>
              </Link>
            </li>
          )}
          {open && user && (
            <li>
              <button type="button" onClick={() => void logout()}>
                <Icon d="M11 4H4v16h7m-1-8h11m-5-5 5 5-5 5" size={22} width={1.9} />
                <span className="rail-label">{sandbox ? 'Exit' : 'Log out'}</span>
              </button>
            </li>
          )}
        </ul>
        <button
          ref={toggle}
          type="button"
          className="rail-toggle"
          aria-expanded={open}
          aria-controls="ops-nav"
          aria-label={open ? 'Hide labels' : 'Show labels'}
          onClick={() => setOpen(!open)}
        >
          <Icon d={open ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'} />
        </button>
      </nav>
    </div>
  );
}
