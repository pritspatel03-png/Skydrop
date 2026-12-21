import type { Page } from 'playwright';

// Drive production components with local fixtures. No operator commands leave this browser.
export async function opsFixture(page: Page, id: string) {
  const routes: Record<string, string> = {
    'S4x-05': '/stock',
    'S4x-06': '/dispatch',
    'S4x-07': '/riders',
    'S2x-04': '/dev/gallery/S2x-04',
    'S2x-05': '/orders',
    'S2x-06': '/demo/locker',
    O01: '/',
    O02: '/demand',
    'S3x-10': '/peak-time',
    'S3x-11': '/peak-time',
  };
  if (id !== 'S2x-04')
    await page.addInitScript(() => sessionStorage.setItem('skydrop_refresh', 'visual'));
  await page.routeWebSocket('**/*', () => {});
  await page.route('https://tile.openstreetmap.org/**', (r) => r.abort());
  await page.route('**/api/**', (route) => {
    if (id === 'S2x-04' && route.request().url().endsWith('/auth/otp/request')) {
      const denied = route.request().postData()?.includes('98250');
      return route.fulfill({
        status: denied ? 403 : 200,
        headers: { 'access-control-allow-origin': '*' },
        json: denied
          ? { error: { code: 'ROLE_NOT_ALLOWED', message: 'No access' } }
          : { request_id: 'qa', dev_otp: '123456' },
      });
    }
    if (id === 'S2x-06' && route.request().url().endsWith('/locker/open'))
      return route.fulfill({
        json: { slot: 'B3', order_id: 'SD-2417' },
        headers: { 'access-control-allow-origin': '*' },
      });
    // The dashboard refreshes its session before asking who the user is.
    if (route.request().url().endsWith('/auth/refresh'))
      return route.fulfill({ json: { access_token: 'visual', refresh_token: 'visual' }, headers: { 'access-control-allow-origin': '*' } });
    if (route.request().method() !== 'GET') return route.abort();
    const url = new URL(route.request().url()).pathname;
    if (id === 'S3x-11' && url.includes('/insights/'))
      return route.fulfill({
        status: 404,
        json: { error: { code: 'NO_FORECAST_YET', message: 'No forecast yet' } },
        headers: { 'access-control-allow-origin': '*' },
      });
    let json: unknown = { status: 'ok' };
    if (url.includes('/fleet/flights') || url.includes('drop-points')) json = { items: [] };
    const profile = [
      2, 1, 1, 2, 3, 6, 10, 11, 12, 10, 8, 7, 6, 7, 8, 10, 14, 17, 20, 19, 16, 10, 6, 3,
    ];
    const hours = Array.from({ length: 24 }, (_, i) => i);
    if (url.endsWith('/hotspots'))
      json = {
        cells: [],
        clusters: [],
        generated_at: '2026-12-15T12:00:00Z',
        top_areas: ['Navrangpura', 'Satellite', 'Maninagar'].map((name, i) => ({
          rank: i + 1,
          name,
          orders: 240 - 35 * i,
          share_pct: 27 - i * 4,
        })),
      };
    if (url.endsWith('/staffing'))
      json = {
        blocks: [
          {
            from: '08:00',
            to: '12:00',
            forecast_orders: 42,
            suggested_drones: 5,
            suggested_operators: 2,
          },
        ],
      };
    if (url.endsWith('/demand-forecast'))
      json = {
        model: 'Demand',
        metrics: { mape: 9, baseline_mape: 18, mae: 1.4 },
        heatmap: {
          rows: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
          cols: hours,
          // Hourly counts from the supplied S3x-10 tooltip data.
          values: [
            [
              2, 1, 1, 1, 1, 1, 4, 10, 15, 21, 18, 16, 18, 17, 14, 15, 19, 25, 33, 37, 38, 25, 16,
              6,
            ],
            [2, 1, 1, 1, 1, 2, 5, 9, 16, 19, 18, 16, 19, 16, 14, 15, 18, 23, 34, 38, 34, 27, 15, 6],
            [2, 1, 1, 1, 1, 2, 4, 9, 15, 21, 20, 17, 19, 15, 15, 15, 18, 23, 34, 38, 35, 27, 14, 6],
            [2, 1, 1, 1, 1, 2, 4, 9, 15, 20, 18, 18, 17, 15, 14, 16, 17, 23, 33, 38, 37, 28, 15, 6],
            [2, 1, 1, 1, 1, 1, 4, 9, 16, 20, 17, 17, 18, 16, 15, 16, 18, 24, 33, 35, 37, 28, 16, 6],
            [2, 1, 1, 1, 1, 1, 4, 8, 13, 16, 20, 18, 19, 17, 15, 18, 21, 25, 35, 38, 38, 28, 18, 7],
            [2, 1, 1, 1, 1, 1, 4, 8, 13, 19, 21, 18, 21, 17, 16, 18, 22, 27, 35, 38, 37, 31, 17, 7],
          ].map((row) => row.map((n) => n / 38)),
        },
        series: hours.map((h) => ({
          ts: new Date(Date.UTC(2026, 11, 15, h)).toISOString(),
          predicted: profile[h],
          lower: Math.max(0, profile[h] - 3),
          upper: profile[h] + 3,
          actual: h < 12 ? profile[h] + Math.sin(h) : null,
        })),
      };
    if (url.endsWith('/stock-forecast'))
      json = {
        metrics: { wape: 0.18, baseline_wape: 0.27 },
        top10: [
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
        ].map((name, i) => ({
          name,
          product_id: 'p' + i,
          forecast_7d: [212, 198, 150, 121, 96, 84, 61, 58, 55, 33][i],
        })),
        items: [
          'Paracetamol 650 mg',
          'ORS sachet',
          'ORS sachet',
          'Cetirizine 10 mg',
          'Dolo 650',
          'Insulin pen needles',
          'Amlodipine 5 mg',
          'Glucometer strips',
        ].map((name, i) => ({
          name,
          product_id: 'sku' + i,
          on_hand: [4, 9, 12, 14, 19, 11, 40, 22][i],
          days_of_cover: [0.5, 1.3, 2, 2.8, 3, 4.3, 13, 17][i],
          forecast_7d: [62, 48, 41, 35, 44, 18, 21, 9][i],
          suggested_restock: [60, 45, 35, 30, 30, 10, 0, 0][i],
          risk: i < 3 ? 'stockout_risk' : i < 6 ? 'low' : 'ok',
        })),
      };
    if (url.endsWith('/delivery-modes'))
      json = {
        drones_enabled: id !== 'S4x-06',
        affected_orders: 7,
        bike_batch_max: 3,
        walk_max_km: 1,
        replan_interval_s: 60,
      };
    if (url.endsWith('/dispatch/summary'))
      json = {
        by_mode: { bike: 38, walk: 4, drone: 2 },
        on_time_pct: 91,
        avg_cost_inr: 38,
        avg_co2_g: 96,
        batched_pct: 31,
        baseline: { on_time_pct: 81, avg_cost_inr: 45, avg_co2_g: 141 },
      };
    if (url.endsWith('/riders'))
      json = {
        items: ['Rakesh', 'Imran', 'Priya'].map((name, i) => ({
          name,
          id: 'r' + i,
          status: 'en_route',
          current_orders: ['SD-240' + i],
          deliveries_today: 11 - i,
        })),
      };
    if (id === 'S2x-06' && url.includes('drop-points'))
      json = { items: [{ id: 'dp1', name: 'Navrangpura Bus Stop locker' }] };
    if (url.endsWith('/me')) json = { name: 'Demo Dispatcher', role: 'dispatcher' };
    if (url.endsWith('/ops/orders'))
      json = {
        items: [
          {
            id: 'SD-2421',
            status: 'packing',
            created_at: '2026-12-15T12:00:00Z',
            age_min: 2,
            hub_id: 'Navrangpura',
            hub_name: 'Navrangpura',
            drop_point_name: 'Gate A',
            total_weight_g: 1100,
            drone_id: 'Garud-2',
          },
        ],
        counts_by_status: { packing: 1 },
      };
    if (url.endsWith('/orders/SD-2421'))
      json = { id: 'SD-2421', status: 'packing', status_label: 'Packing' };
    if (url.endsWith('/timeline')) json = { items: [] };
    if (url.includes('kpi'))
      json = {
        orders_total: 184,
        delivered: 151,
        drones_in_flight: 2,
        drones_available: 4,
        orders_on_hold: 1,
        avg_delivery_min: 18,
        on_time_pct: 81,
      };
    if (url.endsWith('/fleet/drones'))
      json = {
        items: Array.from({ length: id === 'S5x-11' ? 4 : 8 }, (_, i) => ({
          id: 'Garud-' + (i + 1),
          hub_id:
            id === 'S5x-11' ? 'Navrangpura' : ['Navrangpura', 'Satellite', 'Maninagar'][i % 3],
          status: i < 2 ? 'in flight' : 'idle',
          location: { lat: 23.0225, lng: 72.5714 + i * 0.01 },
          alt_m: 55,
          current_order_id: id === 'S5x-09' ? 'SD-2417' : null,
          battery_pct: id === 'S5x-09' ? 64 : 94 - i * 7,
          health: 'ok',
          flights_today: 9 - i,
          current_flight_id: i < 2 || id === 'S5x-09' ? 'F-' + (i + 1) : null,
        })),
      };
    if (url.endsWith('/safety/status'))
      json = {
        active_holds: [{ id: 'a', type: 'weather', hub_id: null, reason: 'Wind above limit' }],
        kite_mode: { enabled: false },
        weather: { wind_mps: 11.4, gust_mps: 13, rain_mm_h: 0, visibility_km: 8, temp_c: 28 },
        thresholds: { wind_mps: 10, gust_mps: 15, rain_mm_h: 2, visibility_km: 3, temp_c: 45 },
      };
    if (url.endsWith('/eta-accuracy'))
      json = {
        count: 3812,
        mae_min: 5.1,
        within_promise_pct: 81,
        eta_jumps_per_order: 0.4,
        baseline: { count: 3812, mae_min: 8.6, within_promise_pct: 52 },
        by_leg_mae: { pack: 1.4, wait: 2.1, travel: 2.6, handover: 0.9 },
        series: [6, 5, 5.6, 6.3, 4.9, 5.3, 4.8, 5.2, 5.9, 4.4, 5.1, 4.5, 5.2, 5.1].map(
          (mae_min, i) => ({ date: 'Day ' + (i + 1), mae_min, within_promise_pct: 81 }),
        ),
      };
    return route.fulfill({ json, headers: { 'access-control-allow-origin': '*' } });
  });
  if (routes[id]) return routes[id];
  return id === 'S5x-09' ? '/' : id === 'S5x-11' ? '/orders' : id === 'S5x-10' ? '/eta' : '/fleet';
}
