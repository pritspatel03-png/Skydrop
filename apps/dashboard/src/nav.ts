// Rail items in the design's order. `more` items show only when the labels are open.
export interface NavItem {
  label: string;
  path: string;
  group: 'now' | 'plan' | 'learn' | 'more';
}

export const navItems: NavItem[] = [
  { label: 'SOS', path: '/sos', group: 'now' },
  { label: 'Today', path: '/today', group: 'now' },
  { label: 'Live map', path: '/', group: 'now' },
  { label: 'Orders', path: '/orders', group: 'now' },
  { label: 'Fleet and safety', path: '/fleet', group: 'now' },
  { label: 'Airspace', path: '/airspace', group: 'now' },
  { label: 'Demand', path: '/demand', group: 'plan' },
  { label: 'Peak time', path: '/peak-time', group: 'plan' },
  { label: 'Stock forecast', path: '/stock', group: 'plan' },
  { label: 'Hub planner', path: '/hub-planner', group: 'plan' },
  { label: 'Rentals', path: '/rentals', group: 'plan' },
  { label: 'Drone vs bike', path: '/compare', group: 'learn' },
  { label: 'Delivery time accuracy', path: '/eta', group: 'learn' },
  { label: 'Locker simulator', path: '/demo/locker', group: 'learn' },
  { label: 'Dispatch', path: '/dispatch', group: 'more' },
  { label: 'Riders', path: '/riders', group: 'more' },
  { label: 'Photo checks', path: '/photo-checks', group: 'more' },
  { label: 'Forecast reasons', path: '/reasons', group: 'more' },
  { label: 'Pitch metrics', path: '/metrics', group: 'more' },
  { label: 'Demo control', path: '/demo', group: 'more' },
];
