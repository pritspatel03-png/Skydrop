// Sidebar items. Each has a route and the sprint it is built in (for placeholders).
export interface NavItem {
  label: string;
  path: string;
  sprint?: string;
}

export const navItems: NavItem[] = [
  { label: 'Live map', path: '/' },
  { label: 'Orders', path: '/orders' },
  { label: 'Locker (demo)', path: '/demo/locker' },
  {label:'Dispatch',path:'/dispatch'},
  { label: 'Riders', path: '/riders', sprint: '4' },
  { label: 'Demand', path: '/demand', sprint: '3' },
  { label: 'Peak time', path: '/peak-time', sprint: '3' },
  { label: 'Stock', path: '/stock', sprint: '4' },
  { label: 'ETA', path: '/eta', sprint: '5' },
  { label: 'Prescriptions', path: '/prescriptions', sprint: '5' },
  { label: 'Fleet & safety', path: '/fleet', sprint: '5' },
  { label: 'Airspace', path: '/airspace', sprint: '4' },
  { label: 'Settings', path: '/settings', sprint: '2' },
];
