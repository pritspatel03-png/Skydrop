// Sidebar items. Each has a route and the sprint it is built in (for placeholders).
export interface NavItem {
  label: string;
  path: string;
  sprint?: string;
}

export const navItems: NavItem[] = [
  { label: 'Live map', path: '/' },
  { label: 'SOS', path: '/sos' },
  { label: 'Today', path: '/today' },
  { label: 'Orders', path: '/orders' },
  { label: 'Demand', path: '/demand' },
  { label: 'Peak time', path: '/peak-time' },
  { label: 'Fleet & safety', path: '/fleet' },
  { label: 'Airspace', path: '/airspace' },
  { label: 'Dispatch', path: '/dispatch' },
  { label: 'Stock', path: '/stock' },
  { label: 'Rentals', path: '/rentals' },
  { label: 'ETA', path: '/eta' },
  { label: 'Forecast reasons', path: '/reasons' },
  { label: 'Pitch metrics', path: '/metrics' },
  { label: 'Demo control', path: '/demo' },
  { label: 'Riders', path: '/riders' },
  { label: 'Drone vs bike', path: '/compare' },
  { label: 'Hub planner', path: '/hub-planner' },
  { label: 'Photo checks', path: '/photo-checks' },
  { label: 'Locker (demo)', path: '/demo/locker' },
];
