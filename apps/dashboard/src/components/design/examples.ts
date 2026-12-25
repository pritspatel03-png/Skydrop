// Example content for the pitch pages. It is typed in, not measured, and the pages say so.
import type { Metric } from './RO12';
import type { ReasonsView } from './RO11';
import { scenes } from './scenes-ro13';

export const METRICS: Metric[] = [
  {
    title: 'A drone arrives in 10.8 min, a bike in 29.4',
    note: '3,120 orders, November. Drone adds 2 min for take-off and landing.',
    ours: [10.8, '10.8 min'],
    other: [29.4, '29.4 min'],
    modes: true,
    slide: {
      title: 'A drone arrives 18.6 minutes before a bike',
      note: 'Average of 3,120 delivered orders, November 2026. Drone 3.7 km, bike 5.9 km. The drone time adds 2 min for take-off and landing and 0.5 min to lower the box. Bike times use a traffic factor.',
    },
  },
  { title: 'A drone trip costs ₹36.95, a bike trip ₹54.75', note: 'Team estimates. ₹250 an hour for an operator who watches 5 drones.', ours: [36.95, '₹36.95'], other: [54.75, '₹54.75'], modes: true },
  { title: 'A drone trip makes 11.1 g of CO₂, a bike 206.5 g', note: '3 g a km by drone, 35 g by bike. Making the vehicles is not counted.', ours: [11.1, '11.1 g'], other: [206.5, '206.5 g'], modes: true },
  { title: '81 of 100 orders arrive inside our range', note: '1,940 orders, 6 to 19 Feb. Compared with a simple average.', ours: [81, '81'], other: [52, '52'] },
  { title: 'Our daily forecast is 9.8% off, a simple one 16.4%', note: 'Tested on 28 days the model had not seen.', ours: [9.8, '9.8%'], other: [16.4, '16.4%'] },
  { title: '6 stock-out days instead of 31', note: 'A replay of the same 8 weeks. Suppliers always deliver in 2 days.', ours: [6, '6 days'], other: [31, '31 days'] },
  { title: 'The API answers in 212 ms, under heavy load', note: '100 orders an hour and 30 drones on one laptop.', ours: [212, '212 ms'], other: [300, '300 ms goal'] },
];

export const REASONS: Parameters<typeof ReasonsView>[0] = {
  headline: 'The model added 51 orders for 14 January, mostly for Uttarayan',
  text: 'It said 191. 183 came in. In these two weeks 12 of 14 days landed inside the range.',
  weeks: [
    { title: 'Uttarayan week, 11 to 17 January', days: [[114.9, 131, 147.2, 126], [125.2, 142, 158.8, 149], [140.3, 158, 175.7, 163], [171.5, 191, 210.5, 183], [157.3, 176, 194.7, 181], [132.8, 150, 167.3, 139], [129.9, 147, 164.1, 151]] },
    { title: 'A usual week, 1 to 7 February', days: [[112.1, 128, 143.9, 121], [117.7, 134, 150.3, 139], [121.5, 138, 154.6, 156], [123.4, 140, 156.7, 133], [127.1, 144, 160.9, 150], [125.2, 142, 158.8, 121], [130.8, 148, 165.2, 158]] },
  ],
  chosen: [0, 3],
  signalsTitle: 'From a usual Thursday to the forecast',
  usual: { label: 'A usual Thursday', value: 140 },
  signals: [
    { label: 'The calendar says Uttarayan', value: 34 },
    { label: 'Schools are closed', value: 11 },
    { label: 'Orders were rising all week', value: 9 },
    { label: 'Cool and dry day', value: 3 },
    { label: 'Strong wind', value: -6 },
  ],
  result: { label: 'Forecast for 14 January', value: 191 },
  changesTitle: 'Biggest changes in January',
  changes: [
    { hub: 'Navrangpura', day: 'Thu 14 Jan', orders: 74, change: '+35%', why: 'Uttarayan, schools closed' },
    { hub: 'Maninagar', day: 'Thu 14 Jan', orders: 48, change: '+71%', why: 'Uttarayan, rising week' },
    { hub: 'Satellite', day: 'Thu 14 Jan', orders: 69, change: '+21%', why: 'Uttarayan, schools closed' },
    { hub: 'Navrangpura', day: 'Fri 15 Jan', orders: 68, change: '+21%', why: 'day after Uttarayan' },
    { hub: 'Satellite', day: 'Sat 16 Jan', orders: 63, change: '+9%', why: 'schools closed' },
  ],
  errors: [
    { label: 'Knows events and weather', pct: 9.8, color: '#5B9BFF' },
    { label: 'Does not know them', pct: 11.2, color: '#5D7FB5' },
    { label: 'Simple average', pct: 16.4, color: '#5C7294' },
  ],
};

/** The scenes of the demo and what each one writes to the log, in order. */
export const SCENES = [
  { id: 'order', art: scenes.order, title: 'Standard order', text: 'One drone, hub to locker', steps: ['Order packed', 'Drone launched', 'Locker delivery complete'] },
  { id: 'detour', art: scenes.detour, title: 'Airport detour', text: 'The route bends round the zone', steps: ['Restricted area found', 'Route worked out again', 'Airport passed'] },
  { id: 'wind', art: scenes.wind, title: 'Wind hold', text: 'Gusts rise, drones come home', steps: ['Wind above the limit', 'Take-offs stopped', 'Drones are home'] },
  { id: 'prescription', art: scenes.prescription, title: 'Prescription to cart', text: 'Photo, AI, pharmacist, pay', steps: ['Prescription received', 'Pharmacist checked it', 'Cart ready'] },
  { id: 'bikes', art: scenes.bikes, title: 'Drones off', text: 'Waiting orders move to bikes', steps: ['Flights stopped', 'Bike routes planned', 'Orders moved to bikes'] },
  { id: 'stockout', art: scenes.stockout, title: 'Stock-out', text: 'ORS runs low, two taps to restock', steps: ['ORS demand jumps', 'Hub is told', 'Restock asked for'] },
  { id: 'link', art: scenes.link, title: 'Lost link', text: 'The drone returns by itself', steps: ['Signal lost', 'Drone came home', 'Order given to a rider'] },
];
