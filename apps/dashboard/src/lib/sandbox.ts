import { ApiClient, ApiError } from '@skydrop/shared';
import { gridDisk, latLngToCell } from 'h3-js';
import { samplePhotos } from '../pages/s8/Gallery';
export const sandbox =
  location.pathname === '/sandbox' || location.pathname.startsWith('/sandbox/');

// Every transport method dispatches through request. Unknown calls fail locally.
export class SampleClient extends ApiClient {
  constructor() {
    super({ baseUrl: 'https://sandbox.invalid', getToken: () => null });
  }
  async request<T>(path: string, options: Parameters<ApiClient['request']>[1] = {}): Promise<T> {
    return structuredClone(
      sample(path, options.method ?? 'GET', (options.body as Record<string, unknown>) ?? {}),
    ) as T;
  }
}

const hubs = ['Navrangpura', 'Satellite', 'Maninagar', 'Bopal'];
const hub = (i: number) => 'hub_' + hubs[i % 4].toLowerCase();
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const time = (min: number) => new Date(Date.now() + 60000 * min).toISOString();
const drones = range(8).map((i) => ({
  id: 'Garud-' + (i + 1),
  name: 'Garud-' + (i + 1),
  hub_id: hub(Math.floor(i / 2)),
  status: [
    'in_flight_out',
    'idle',
    'returning',
    'charging',
    'idle',
    'maintenance',
    'idle',
    'charging',
  ][i],
  battery_pct: [71, 88, 46, 23, 92, 100, 64, 37][i],
  health: i === 5 ? 'maintenance' : 'ok',
  flights_today: [9, 7, 11, 8, 5, 0, 6, 9][i],
  current_flight_id: i === 0 || i === 2 ? 'F-' + i : null,
  current_order_id: i === 0 ? 'SD-2417' : i === 2 ? 'SD-2415' : null,
  location: { lat: 23.025 + Math.sin(i) * 0.036, lng: 72.57 + Math.cos(i) * 0.054 },
  alt_m: i === 0 || i === 2 ? 55 : 0,
  next_maintenance_due_at: time((i + 1) * 600),
  range_km: 8,
}));
const orders = range(42).map((i) => {
  const status =
    [
      'in_flight',
      'packing',
      'in_flight',
      'on_hold',
      'ready',
      'accepted',
      'paid',
      'placed',
      'arrived',
      'packing',
    ][i] ?? 'delivered';
  return {
    id: 'SD-' + (2417 - i),
    hub_id: hub(Math.floor(i / 2)),
    hub_name: hubs[Math.floor(i / 2) % 4],
    status,
    created_at: time(-4 - i * 3),
    age_min: 4 + 3 * i,
    priority: i % 7 === 1,
    drop_point_name: ['Riverfront', 'University Gate', 'Lake Road'][i % 3],
    total_weight_g: 300 + i * 20,
    drone_id: drones.find((d) => d.current_order_id === 'SD-' + (2417 - i))?.id ?? null,
    hold_reason: status === 'on_hold' ? 'Waiting for pharmacist' : null,
    eta_at: time(4 + i),
    mode: i === 0 || i === 2 ? 'drone' : (['bike', 'drone', 'bike', 'walk'][i % 4] as string),
    phone_last4: String(1042 + ((i * 1373) % 8900)),
    new_user: i === 4 || i % 11 === 6,
    payment_method: i % 3 === 1 ? 'demo' : 'stripe',
    risk_level: i === 4 ? 'high' : i === 9 ? 'medium' : 'low',
    risk_confirmed: false,
    suggested_action: i === 4 || i === 9 ? 'CALL_TO_CONFIRM' : 'NONE',
  };
});
const safety = {
  active_holds: [{ id: '1', type: 'manual', hub_id: hub(2), reason: 'Roof repair' }],
  kite_mode: { enabled: false },
  thresholds: { wind_mps: 10, gust_mps: 13, rain_mm_h: 2, temp_c: 45, visibility_km: 1 },
  weather: { wind_mps: 6.4, gust_mps: 9.2, rain_mm_h: 0.4, temp_c: 31, visibility_km: 6 },
};
const rentals = () => {
  const on = (n: number) => new Date(Date.now() + n * 86400_000).toISOString().slice(0, 10);
  const stay = (id: string, from: number, days: number, status: string) => ({ kind: 'booking', booking_id: id, from: on(from), to: on(from + days), ends_cleaning: on(from + days + 1), status });
  const unit = (tag: string, item_id: string, item: string, blocks: object[], late = false) => ({ tag, item_id, item, status: 'ready', late, blocks });
  const item = (item_id: string, name: string, n: number, days: number, profit_paise: number, on_time_pct: number) => ({ item_id, item: name, rentals: n, days_rented: days, profit_paise, on_time_pct });
  return {
    today: on(0),
    units: [
      unit('TK-01', 'toolkit', 'Hand-tool kit', [stay('RN-0111', -9, 7, 'late'), stay('RN-0121', 1, 6, 'paid')], true),
      unit('TK-02', 'toolkit', 'Hand-tool kit', [stay('RN-0107', -12, 3, 'closed'), stay('RN-0127', 12, 6, 'paid')]),
      unit('BP-01', 'bp', 'BP monitor', [stay('RN-0106', -9, 2, 'closed'), stay('RN-0119', -1, 6, 'checked_out')]),
      unit('CR-01', 'crutches', 'Crutches', [stay('RN-0115', -4, 6, 'checked_out')]),
      unit('CA-01', 'calculator', 'Scientific calculator', [stay('RN-0125', 9, 6, 'reserved')]),
      unit('PJ-02', 'projector', 'Mini projector', [stay('RN-0108', -3, 2, 'damage_review'), { kind: 'repair', booking_id: null, from: on(1), to: on(5), ends_cleaning: on(5), status: null }]),
      unit('TN-01', 'tent2', 'Two-person tent', [stay('RN-0114', -8, 3, 'closed'), stay('RN-0128', 6, 6, 'paid')]),
    ],
    damage: [{
      id: 'RN-0108', item: { name: 'Mini projector' }, tag: 'PJ-02', status: 'damage_review', from: on(-3), to: on(-1),
      money: { paid: 465800, rent: 60000, delivery: 2900, pickup: 2900, deposit: 400000, late_fee: 0 }, damage: null, suggestion: { amount: 250000, note: 'Cracked lens' }, photos: [],
    }],
    stats: [item('bp', 'BP monitor', 8, 52, 96000, 100), item('projector', 'Mini projector', 4, 9, 210000, 75)],
  };
};
const ago = (s: number) => new Date(Date.now() - s * 1000).toISOString();
const sos = (id: string, item: string, first_name: string, label: string, status: string, sent: number, progress: number, owner: string, hub: string, events: [number, string][]) => ({
  id, kind: 'public', status, reason: null, demo: true, item: { name: item }, sent_at: ago(sent), progress_at: ago(progress), hub_name: hub, first_name,
  call_choice: 'someone_calling', owner: { name: owner, hub }, place: { lat: 23.0256, lng: 72.5603, label, accuracy_m: 12 }, vehicles: [] as object[], drone: null as object | null,
  events: events.map(([s, what]) => ({ at: ago(s), what, actor: 'system' })),
});
const sosRows = [
  {
    ...sos('SOS-0031', 'AED', 'Meena', 'Law Garden', 'on_the_way', 72, 8, 'Asha', 'Navrangpura', [[72, 'received'], [59, 'acknowledged'], [40, 'packed'], [31, 'assigned'], [8, 'moving']]),
    drone: { id: 'd3', name: 'Garud-3', battery_pct: 71 },
    vehicles: [
      { kind: 'drone', name: 'Garud-3', status: 'moving', goes_to: 'drop', stale: false, position: { lat: 23.0325, lng: 72.5622 }, destination: { lat: 23.0257, lng: 72.562 }, updated_at: null },
      { kind: 'rider', name: 'Imran', status: 'moving', goes_to: 'caller', stale: false, position: { lat: 23.0345, lng: 72.5605 }, destination: { lat: 23.0256, lng: 72.5603 }, updated_at: null },
    ],
  },
  sos('SOS-0030', 'First-aid kit', 'Jignesh', 'Kankaria Gate', 'arrived', 460, 96, 'Ravi', 'Maninagar', [[460, 'received'], [440, 'acknowledged'], [96, 'rider_arrived']]),
  sos('SOS-0029', 'Foil blanket', 'Hetal', 'Paldi', 'closed', 9000, 8000, 'Ravi', 'Paldi', []),
  sos('SOS-0025', 'AED', 'Nirav', 'Vastrapur', 'cannot_deliver', 20000, 19000, 'Asha', 'Vastrapur', []),
];
const photo = (id: string) => ({ ...samplePhotos.detail, ...photoRows.find((r) => r.id === id) });
const photoRows = samplePhotos.rows.map((r) => ({ ...r }));
const costs = {
  version: 4, drone_cost_per_km_inr: 3.5, drone_fixed_cost_per_flight_inr: 15, operator_cost_per_hour_inr: 250, drones_per_operator: 5,
  bike_cost_per_delivery_inr: 40, bike_cost_per_km_inr: 2.5, bike_co2_g_per_km: 35, drone_co2_g_per_km: 3, traffic_factor_by_hour: { '19': 1.6 },
};
const trip = {
  drone: { eta_min: 9.2, distance_km: 4.1, cost_inr: 37.02, co2_g: 12.3 },
  bike: { eta_min: 27, distance_km: 6.3, cost_inr: 55.75, co2_g: 220.5 },
  savings: { minutes: 17.8, cost_inr: 18.73, co2_g: 208.2 },
};
const square = (lng: number, lat: number, r: number) => ({
  type: 'Polygon',
  coordinates: [[[lng - r, lat - r], [lng + r, lat - r], [lng + r, lat + r], [lng - r, lat + r], [lng - r, lat - r]]],
});
const zones = [
  { id: 'zn_1', name: 'Airport (red)', zone_type: 'red', at: square(72.63, 23.08, 0.03) },
  { id: 'zn_2', name: 'Airport, max 60 m', zone_type: 'yellow', at: square(72.63, 23.08, 0.055) },
  { id: 'zn_3', name: 'Festival ground', zone_type: 'temporary', at: square(72.54, 23.045, 0.007) },
].map(({ at, id, ...z }) => ({
  type: 'Feature', id, geometry: at,
  properties: { ...z, note: null, is_seed: z.zone_type !== 'temporary', active_from: z.zone_type === 'temporary' ? time(-120) : null, active_to: z.zone_type === 'temporary' ? time(180) : null },
}));
const kite = {
  enabled: false, date_from: '2027-01-10', date_to: '2027-01-17', blocked_hours: [{ from: '07:00', to: '19:30' }],
  allowed_drop_point_ids: [] as string[], message: 'Kite season: drones only before 7 AM and after 7:30 PM.',
  version: 1, active_now: false, blocked_until: null, moved_to_bike_today: 0, waiting_for_battery: 0,
};
const modes = {
  drones_enabled: true,
  bike_batch_max: 3,
  walk_max_km: 1,
  replan_interval_s: 60,
  affected_orders: 0,
};
const cityHourly = [
  2, 1, 1, 1, 2, 3, 4, 5, 8, 11, 12, 10, 9, 8, 10, 12, 15, 19, 26, 32, 27, 18, 11, 5,
];
const products = [
  'Paracetamol 650 mg',
  'ORS sachet',
  'Dolo 650',
  'Cetirizine 10 mg',
  'Vitamin C',
  'Pantoprazole 40',
  'Insulin pen needles',
  'Amlodipine 5 mg',
  'Metformin 500',
  'Glucometer strips',
];
const riskDetail = (o: (typeof orders)[number]) => ({
  id: o.id,
  created_at: o.created_at,
  items_count: 3,
  hub_name: o.hub_name,
  phone_last4: o.phone_last4,
  risk: {
    score: o.risk_level === 'high' ? 0.71 : o.risk_level === 'medium' ? 0.46 : 0.12,
    level: o.risk_level,
    details: o.risk_level === 'low' ? [] : [{ code: 'NEW_USER', points: 22 }, { code: 'PIN_TEXT_MISMATCH', points: 19 }].slice(o.risk_level === 'high' ? 0 : 1),
    suggested_action: o.suggested_action,
    confirmed: o.risk_confirmed,
    model_version: 'risk_v1',
  },
});
function sample(path: string, method: string, body: Record<string, unknown>) {
  const url = new URL(path, 'https://sandbox.invalid'),
    p = url.pathname.replace(/^\/api\/v1\//, ''),
    q = url.searchParams;
  const id = q.get('hub_id'),
    matches = (x: { hub_id: string }) => !id || x.hub_id === id;
  const fleet = drones.filter(matches),
    local = orders.filter(matches);
  const [, resource, key, action] = p.split('/');
  const hourly = id
    ? cityHourly.map((value) =>
        Math.round(value * (0.35 - 0.04 * hubs.findIndex((_, i) => hub(i) === id))),
      )
    : cityHourly;
  if (method !== 'GET') {
    if (p === 'ops/settings/delivery-modes') {
      modes.drones_enabled = !!body.drones_enabled;
      modes.affected_orders = modes.drones_enabled ? 0 : 3;
      return modes;
    }
    if (p === 'ops/settings/kite-mode') {
      Object.assign(kite, body, { version: kite.version + 1 });
      safety.kite_mode.enabled = kite.enabled;
      return kite;
    }
    if (resource === 'holds') {
      if (method === 'DELETE')
        safety.active_holds = safety.active_holds.filter((h) => h.id !== key);
      else
        safety.active_holds.push({
          id: String(Date.now()),
          type: 'manual',
          hub_id: body.hub_id as string,
          reason: String(body.reason),
        });
      return safety;
    }
    const order = orders.find((o) => o.id === key);
    if (resource === 'orders' && order) {
      if (action === 'risk') {
        order.risk_confirmed = true;
        return riskDetail(order);
      }
      if (action === 'reassign') order.drone_id = String(body.drone_id);
      else if (action === 'hold') {
        order.status = 'on_hold';
        order.hold_reason = String(body.reason);
      } else if (action === 'release') {
        order.status = 'packing';
        order.hold_reason = null;
      } else throw Error('Unsupported test action');
      return order;
    }
    const drone = drones.find((d) => d.id === key);
    if (resource === 'drones' && drone && action === 'command') {
      drone.status = (
        {
          pause: 'paused',
          resume: 'in_flight_out',
          return_to_hub: 'returning',
          emergency_land: 'grounded',
        } as Record<string, string>
      )[String(body.action)];
      return drone;
    }
    if (p === 'ops/settings/cost-assumptions') return Object.assign(costs, body, { version: costs.version + 1 });
    if (p === 'compare/drone-vs-bike') return trip;
    if (/^ops\/sos\/[^/]+\/call$/.test(p)) return { phone: '+91 90000 00000', owner_phone: '+91 90000 00001' };
    if (/^ops\/delivery-photos\/[^/]+\/decision$/.test(p)) {
      photoRows.find((r) => r.id === p.split('/')[2])!.decision = String(body.decision);
      return {};
    }
    if (p === 'insights/hub-plan') {
      const k = Number(body.k);
      const spot = (name: string, lat: number, lng: number, old: string | null, i: number) => ({ rank: i + 1, center: { lat, lng }, existing_hub_id: old, area_name: name });
      const spots = [
        spot('Navrangpura', 23.037, 72.552, 'h1', 0), spot('Satellite', 23.018, 72.52, 'h2', 1), spot('Maninagar', 22.997, 72.6, 'h3', 2), spot('Gota', 23.1, 72.54, null, 3),
        spot('Bopal', 23.03, 72.465, null, 4), spot('Nikol', 23.04, 72.67, null, 5), spot('Vatva', 22.95, 72.62, null, 6), spot('Sarkhej', 22.98, 72.49, null, 7),
      ];
      return {
        hubs: spots.slice(0, Math.max(3, k)),
        existing_hubs: spots.slice(0, 3).map((h) => ({ id: h.existing_hub_id, name: h.area_name, ...h.center })),
        cells: gridDisk(latLngToCell(23.03, 72.57, 8), 11).map((h3, i) => ({ h3, orders_per_day: Math.round(30 / (1 + i / 40)) / 10 })),
        zones: zones.map((z) => ({ zone_type: z.properties.zone_type, geometry: z.geometry })),
        coverage_pct: [73, 73, 73, 86, 91, 94, 96, 97][k - 1], avg_flight_min: 5.4, current: { coverage_pct: 73, avg_flight_min: 5.3 },
        uncovered_top_cells: [{ h3: 'a', area_name: 'Vatva', orders_per_day: 6 }, { h3: 'b', area_name: 'Naroda', orders_per_day: 3 }], solve_time_ms: 1800,
      };
    }
    if (p === 'ops/copilot/ask') {
      if (/delete|update|remove|change/i.test(String(body.question)))
        throw new ApiError('QUERY_BLOCKED', 'Only read-only questions are allowed', 422, { reason: 'NOT_SELECT' });
      return {
        question: body.question, sql: 'SELECT hub_name, orders, late_pct FROM v_orders_daily LIMIT 200', columns: ['hub_name', 'orders', 'late_pct'],
        rows: [['Navrangpura', 56, 12.5], ['Maninagar', 28, 10.7], ['Satellite', 31, 0]], chart: { type: 'bar', x: 'hub_name', y: 'late_pct' },
        explanation: 'Navrangpura had the most late orders.', ms: 84,
      };
    }
    if (p === 'ops/routes/plan') {
      const { from, to } = body as Record<string, { lat: number; lng: number }>;
      const km = Math.hypot((to.lng - from.lng) * 102, (to.lat - from.lat) * 111);
      return { feasible: true, waypoints: [from, to], distance_km: km, straight_km: km, detour_pct: 0, est_flight_min: km * 1.3, energy_wh: km * 9, zones_avoided: [], reason: null };
    }
    if (p === 'ml/runs') return { accepted: true };
    throw Error('This action is unavailable in test mode');
  }
  if (p.startsWith('ops/delivery-photos/')) return photo(p.split('/')[2]);
  switch (p) {
    case 'health':
      return { status: 'ok', version: 'test' };
    case 'ops/fleet/drones':
      return { items: fleet };
    case 'ops/fleet/flights':
      return {
        items: fleet
          .filter((d) => d.current_flight_id)
          .map((d) => ({
            id: d.current_flight_id,
            drone_id: d.id,
            order_id: d.current_order_id,
            route: {
              type: 'LineString',
              coordinates: [
                [72.53, 23.01],
                [d.location.lng, d.location.lat],
                [72.61, 23.055],
              ],
            },
          })),
      };
    case 'ops/settings/kite-mode':
      return kite;
    case 'airspace/zones':
      return { type: 'FeatureCollection', features: zones };
    case 'ops/summaries/daily':
      return {
        date: time(-1440).slice(0, 10),
        headline: 'A rain hold from 18:10 to 18:40 made most of the late orders late.',
        bullets: ['ORS sachets ran out at one hub.', 'All other hubs stayed inside the promise.'],
        numbers: { orders: 142, delivered: 138, late: 10, cancelled: 4, holds: 1, stockouts: 3 },
        generated_at: time(-600),
        model: 'sample',
      };
    case 'ops/rentals':
      return rentals();
    case 'ops/sos':
      return { items: sosRows };
    case 'ops/sos/reserve':
      return {
        hubs: [['h1', 'Navrangpura', [0, 2, 3, 3]], ['h2', 'Satellite', [2, 2, 2, 3]], ['h3', 'Maninagar', [1, 1, 2, 2]]].map(([hub_id, name, n]) => ({
          hub_id, name, drone_ready: true, rider_ready: hub_id !== 'h3', on_duty: true, status: hub_id === 'h1' ? 'reduced' : 'ready',
          kits: ['aed', 'first_aid_kit', 'foil_blanket', 'face_shield'].map((item_id, i) => ({ item_id, ready: (n as number[])[i] })),
        })),
      };
    case 'ops/orgs':
      return { items: [{ id: 'org1', name: 'Sample City Hospital', status: 'pending', members: 4, sites: ['Main building', 'Blood bank'] }, { id: 'org2', name: 'Sample Clinic', status: 'verified', members: 2, sites: ['Front desk'] }] };
    case 'ops/delivery-photos':
      return { items: photoRows, waiting_review: photoRows.filter((r) => r.result === 'REVIEW' && !r.decision).length };
    case 'insights/comparison-summary':
      return {
        orders: 3120, assumptions_version: costs.version, share_faster_pct: 94.2,
        avg: { drone_min: 10.8, bike_min: 29.4, drone_cost_inr: 36.95, bike_cost_inr: 54.75, drone_co2_g: 11.1, bike_co2_g: 206.5 },
        sample_trip: {
          ...trip, hub_name: 'Navrangpura', drop_name: 'Lake Road', hour: 19, traffic_factor: 1.6, bike_source: 'openrouteservice',
          drone_route: { coordinates: [[72.552, 23.037], [72.59, 23.01]] },
          bike_route: { coordinates: [[72.552, 23.037], [72.549, 23.024], [72.547, 23.012], [72.568, 23.008], [72.59, 23.01]] },
        },
      };
    case 'ops/settings/cost-assumptions':
      return costs;
    case 'ops/copilot/history':
      return { items: [] };
    case 'drop-points/nearby':
      return { items: drones.map((d) => ({ id: d.id, name: d.name, location: d.location })) };
    case 'ops/kpis':
      return {
        orders_total: local.length,
        delivered: local.filter((o) => o.status === 'delivered').length,
        orders_on_hold: local.filter((o) => o.hold_reason).length,
        cancelled: 0,
        drones_in_flight: fleet.filter((d) => d.current_flight_id).length,
        drones_available: fleet.filter((d) => d.status === 'idle').length,
        avg_delivery_min: modes.drones_enabled ? 21 : 24,
        on_time_pct: modes.drones_enabled ? 93 : 91,
      };
    case 'ops/orders':
      return {
        items: local.filter(
          (o) =>
            (!q.get('status') || q.get('status')?.split(',').includes(o.status)) &&
            o.id.includes((q.get('q') ?? '').toUpperCase()) &&
            (!q.get('from') || o.created_at >= q.get('from')!) &&
            (!q.get('to') || o.created_at <= q.get('to')!),
        ),
        counts_by_status: {},
        next_cursor: null,
      };
    case 'safety/status':
      return safety;
    case 'ops/settings/delivery-modes':
      return modes;
    case 'ops/riders':
      return {
        items: ['Rakesh', 'Imran', 'Sneha', 'Vijay', 'Amit', 'Sana', 'Ravi', 'Isha', 'Dev']
          .map((name, i) => ({
            id: 'R' + i,
            name,
            hub_id: hub(i),
            status: i % 3 ? 'on_route' : 'idle',
            current_orders: i % 3 ? [orders[i].id] : [],
            deliveries_today: 12 - i,
          }))
          .filter(matches),
      };
    case 'ops/dispatch/summary': {
      const drone = modes.drones_enabled ? fleet.filter((d) => d.current_flight_id).length : 0,
        walk = id ? 1 : 4;
      return {
        by_mode: { bike: local.length - drone - walk, walk, drone },
        on_time_pct: modes.drones_enabled ? 93 : 91,
        avg_cost_inr: 38,
        avg_co2_g: 62,
        baseline: { on_time_pct: 74, avg_cost_inr: 49, avg_co2_g: 88 },
        batched_pct: 46,
      };
    }
    case 'insights/stock-forecast':
      return {
        metrics: { wape: 0.18, baseline_wape: 0.27 },
        items: products.map((name, i) => ({
          name,
          product_id: String(i),
          on_hand: 4 + i * 5,
          forecast_7d: 62 - i * 6,
          days_of_cover: Math.round((70 * (4 + i * 5)) / (62 - i * 6)) / 10,
          risk: i < 3 ? 'stockout_risk' : i < 6 ? 'low' : 'ok',
          suggested_restock: Math.max(0, 60 - i * 10),
        })),
      };
    case 'insights/demand-forecast':
      return {
        metrics: { mae: 2.1, baseline_mae: 3.4, mape: 11.8, baseline_mape: 19.5 },
        series: hourly.map((predicted, i) => ({
          ts: i + ':00',
          predicted,
          upper: predicted + 3,
          lower: Math.max(0, predicted - 3),
          actual: i < (new Date().getUTCHours() + 5.5) % 24 - 1 ? predicted + (i % 3) - 1 : null,
        })),
        heatmap: { values: range(7).map((day) => hourly.map((v) => v / (35 - day))) },
      };
    case 'insights/staffing':
      return {
        blocks: range(6).map((i) => ({
          from: i * 4 + ':00',
          to: i * 4 + 4 + ':00',
          forecast_orders: hourly.slice(i * 4, i * 4 + 4).reduce((a, b) => a + b),
          suggested_drones: [1, 2, 4, 4, 6, 5][i],
          suggested_operators: i < 2 ? 1 : 2,
        })),
      };
    case 'insights/eta-accuracy':
      return {
        count: 3812,
        mae_min: 5.1,
        within_promise_pct: 81,
        eta_jumps_per_order: 0.4,
        baseline: { mae_min: 8.6, within_promise_pct: 52, count: 3812 },
        series: range(14).map((i) => ({
          date: time((i - 13) * 1440).slice(0, 10),
          mae_min: 6 - i * 0.11 + Math.sin(i) * 0.26,
          within_promise_pct: 80 + (i % 4),
        })),
        by_leg_mae: { pack: 1.4, wait: 2.1, travel: 2.6, handover: 0.9 },
      };
    case 'insights/hotspots': {
      const h = Number(q.get('hour') ?? 19),
        factor = 0.25 + hourly[h] / 42;
      const center = latLngToCell(23.03, 72.57, 8);
      return {
        cells: gridDisk(center, 10).map((h3, i) => {
          const intensity = Math.max(0.04, factor * (1 - i / 360 + 0.07 * Math.sin(i + h)));
          return { h3, intensity, orders: Math.round(intensity * 40) };
        }),
        clusters: [{ id: 1, center: { lat: 23.03, lng: 72.57 }, orders: 80, radius_m: 900 }],
        top_areas: [...hubs, 'Paldi'].map((name, i) => ({
          name,
          rank: i + 1,
          orders: Math.round((38 - i * 5) * factor),
          share_pct: 30 - i * 5,
        })),
      };
    }
  }
  const checked = p.startsWith('ops/orders/') && orders.find((o) => o.id === key);
  if (checked) return riskDetail(checked);
  const item = orders.find((o) => o.id === resource);
  if (p.startsWith('orders/') && item)
    return key === 'timeline'
      ? {
          items: [
            { status: 'placed', at: item.created_at },
            { status: item.status, at: time(-1) },
          ],
        }
      : {
          ...item,
          status_label: item.status.replaceAll('_', ' ').replace(/^./, (c) => c.toUpperCase()),
          flight: null,
          hub: { id: item.hub_id, name: item.hub_name, location: { lat: 23.0365, lng: 72.5611 } },
          drop_point: { id: 'dp', name: item.drop_point_name, location: { lat: 23.021, lng: 72.532 } },
          items: products.slice(0, 2).map((name, i) => ({ name, qty: 2 - i, unit_price_paise: 3200 + i * 1800 })),
          totals: { delivery_fee_paise: 2500, priority_fee_paise: 0, total_paise: 13900 },
        };
  throw Error('No test data for ' + p);
}
