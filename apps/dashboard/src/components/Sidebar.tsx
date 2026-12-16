import { NavLink } from 'react-router-dom';
import { navItems } from '../nav';
import { Logo } from './Logo';

export function Sidebar() {
  return (
    <nav className="w-56 shrink-0 bg-d-panel border-r border-d-line text-d-text h-full p-3 overflow-y-auto">
      <div className="flex items-center gap-2 px-2 py-3">
        <Logo variant="mark" tone="light" size={32} />
        <span className="font-head text-lg font-extrabold">SkyDrop</span>
      </div>
      <ul className="space-y-1">
        {navItems.map((item) => (
          <li key={item.path}>
            <NavLink
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) =>
                `block rounded-button px-3 py-2 text-sm ${
                  isActive ? 'bg-d-marigold/15 text-d-marigold font-semibold' : 'text-d-muted hover:bg-white/5 hover:text-d-text'
                }`
              }
            >
              {item.label}
              {item.sprint && <span aria-hidden className="ml-1 text-[10px] text-d-muted/60">· S{item.sprint}</span>}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
