import { NavLink } from 'react-router-dom';
import { navItems } from '../nav';

export function Sidebar() {
  return (
    <nav className="w-56 shrink-0 bg-text text-white h-full p-3 overflow-y-auto">
      <div className="text-xl font-bold px-2 py-3">SkyDrop</div>
      <ul className="space-y-1">
        {navItems.map((item) => (
          <li key={item.path}>
            <NavLink
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) =>
                `block rounded-button px-3 py-2 text-sm ${
                  isActive ? 'bg-primary text-white' : 'text-white/80 hover:bg-white/10'
                }`
              }
            >
              {item.label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
