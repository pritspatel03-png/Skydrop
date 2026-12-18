import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { PNG } from 'pngjs';
const [app, out, filter = '.*'] = process.argv.slice(2);
if (!out || !['hub', 'customer'].includes(app)) throw Error('Specify app and output folder');
fs.mkdirSync(out, { recursive: true });
const cases = [
  ...new Map(
    fs
      .readdirSync('tools/visual')
      .filter((x) => /^screens.*json$/.test(x))
      .flatMap((f) => JSON.parse(fs.readFileSync('tools/visual/' + f)))
      .filter((c) => c.app === app)
      .map((c) => [path.basename(c.reference, '.png'), c]),
  ).entries(),
].filter(([n]) => new RegExp(filter).test(n));
let target = { index: -1, name: '' },
  ready = -1;
const is = (...names) => names.includes(target.name);
const adb = (...args) => execFileSync('adb', args, { timeout: 20000, maxBuffer: 12000000 });
const pause = (ms) => new Promise((r) => setTimeout(r, ms));

const date = new Date().toISOString(),
  future = new Date(Date.now() + 1080000).toISOString();
const drop = { id: 'test', name: 'Navrangpura Metro', location: { lat: 23.04, lng: 72.56 } };
const items = [
  {
    product_id: 'para',
    name: 'Paracetamol 650 mg',
    qty: 2,
    shelf: 'A3',
    weight_g: 100,
    unit_price_paise: 4000,
  },
  {
    product_id: 'ors',
    name: 'ORS sachet',
    qty: 1,
    shelf: 'B1',
    weight_g: 100,
    unit_price_paise: 2000,
  },
];
const route = {
  type: 'LineString',
  coordinates: [
    [72.54, 23.03],
    [72.55, 23.04],
    [72.56, 23.04],
  ],
};
const order = {
  id: 'ord_2417',
  mode: 'drone',
  status: 'in_flight',
  status_label: 'In flight',
  priority: false,
  hub_id: 'demo',
  drop_point: drop,
  items,
  totals: {
    subtotal_paise: 10000,
    gst_paise: 0,
    delivery_fee_paise: 0,
    priority_fee_paise: 0,
    total_paise: 10000,
  },
  created_at: date,
  delivered_at: null,
  flight: { drone_name: 'Garud-3', drone_id: 'G3', phase: 'cruise', route, eta_at: future },
  timeline: [
    { status: 'paid', at: date, note: null },
    { status: 'in_flight', at: date, note: null },
  ],
  estimate: { eta_range_min: [17, 26], promise_by: future },
};
const staff = {
  id: 'demo',
  name: 'Asha',
  phone: '+919825012345',
  role: 'hub_staff',
  is_pharmacist: true,
  hub_id: 'demo',
  language: 'en',
};
const products = [
  'Paracetamol 650 mg',
  'ORS sachet',
  'Amlodipine 5 mg',
  'Glucometer strips × 25',
  'Vitamin C',
  'Hand sanitizer',
].map((name, i) => ({
  id: ['para', 'ors', 'amlo', 'glucose', 'vit', 'san'][i],
  name,
  category_id: 'medicine',
  price_paise: [3000, 2100, 4800, 19900, 8500, 7000][i],
  mrp_paise: [3500, 2500, 5400, 21500, 9000, 9000][i],
  weight_g: 100,
  pack_size: '1 pack',
  image_url: null,
  needs_prescription: i === 2,
  in_stock: true,
  available_qty: 12,
  max_qty_per_order: 8,
  description: 'Simulated data',
  dimensions_mm: { l: 90, w: 50, h: 20 },
}));
function reply(p) {
  const held = is('S5x-04--paused', 'S4x-09--drones-off');
  const estimate = {
    mode: held ? 'bike' : 'drone',
    drone_range_min: [17, 26],
    eta_range_min: held ? [32, 44] : [17, 26],
    bike_range_min: [32, 44],
    drone_eta_min: 21,
    bike_eta_min: 37,
  };
  if (p === '/safety/status')
    return {
      flying_allowed: !held,
      message: 'Drones paused because of strong wind. Bike delivery is available.',
    };
  if (p.startsWith('/cart/estimate/')) return estimate;
  if (p === '/categories')
    return {
      items: [
        'Medicines',
        'Daily essentials',
        'Baby care',
        'First aid',
        'Personal care',
        'Wellness',
      ].map((name, i) => ({ id: 'cat' + i, name, icon: 'pill', sort: i })),
    };
  if (p === '/products')
    return {
      items: is('S1x-06--no-results') ? [] : is('S1x-03') ? products.slice(0, 1) : products,
      next_cursor: null,
    };
  if (p.startsWith('/products/')) return products[0];
  if (p === '/drop-points/nearby')
    return {
      items: ['Navrangpura Bus Stop', 'Shivalik Complex', 'CG Road Locker'].map((name, i) => ({
        ...drop,
        id: 'd' + i,
        hub_id: 'demo',
        name,
        type: 'locker',
        location: { lat: 23.034 + i * 0.001, lng: 72.585 + i * 0.002 },
        walking_distance_m: 120 + 100 * i,
        serviceable: !is('S4x-08--drop-unavailable'),
        unserviceable_reason: 'HUB_CLOSED',
        opening_hours: 'Open 24 hours',
        locker: { has_locker: true, slots_free: 3 },
      })),
    };
  if (p === '/cart/quote')
    return {
      hub_id: 'demo',
      estimate,
      lines: products.slice(0, 4).map((product, i) => ({
        name: product.name,
        product_id: product.id,
        weight_g: product.weight_g,
        qty: [2, 5, 1, 1][i],
        unit_price_paise: product.price_paise,
        line_total_paise: product.price_paise * [2, 5, 1, 1][i],
        ok: i !== 0 || !is('S1x-05'),
        available_qty: i===0 && is('S1x-05') ? 1 : 12,
        issue: i===0 && is('S1x-05') ? 'OUT_OF_STOCK' : null,
      })),
      subtotal_paise: 41200,
      gst_paise: 0,
      delivery_fee_paise: 2500,
      total_paise: 43700,
      total_weight_g: is('S1x-05') ? 2300 : 900,
      payload_limit_g: 2000,
      within_payload: !is('S1x-05'),
      box_size_ok: true,
      priority_fee_paise: 0,
      needs_prescription: false,
      serviceable: !is('S4x-08--cart-blocked'),
      blocking_reasons: is('S1x-05')
        ? ['OUT_OF_STOCK', 'OVER_PAYLOAD']
        : is('S4x-08--cart-blocked')
          ? ['DROP_POINT_RESTRICTED']
          : [],
    };
  if (p.startsWith('/prescriptions/'))
    return {
      id: 'rx',
      status: is('S5x-02--reading')
        ? 'uploaded'
        : is('S5x-02--read')
          ? 'pending_review'
          : is('S5x-03--approved')
            ? 'approved'
            : 'needs_info',
      order_id: null,
      pharmacist_note: is('S5x-03--need-info')
        ? 'Please upload a clearer photo showing the full page.'
        : null,
      lines: ['Paracetamol 650 mg', 'ORS sachet'],
      items: is('S5x-03--approved')
        ? [
            {
              id: 'item',
              product_id: 'para',
              name: products[0].name,
              qty: 2,
              price_paise: 3000,
              generic_offer: {
                product_id: 'generic',
                name: 'Paracetamol (generic)',
                price_paise: 1800,
              },
              accepted: null,
            },
          ]
        : [],
    };
  if (p === '/orders/ord_2417') {
    const state = is('S2x-01--packing', 'S2x-02--code-not-ready', 'S2x-03--cancel-sheet')
      ? 'packing'
      : is('S2x-01--arrived')
        ? 'arrived'
        : is('S2x-02--delivered-rating')
          ? 'delivered'
          : 'in_flight';
    return {
      ...order,
      status: state,
      status_label: state === 'in_flight' ? 'In flight' : state,
      ...(is('C11', 'S4x-09--drones-off', 'S4x-09--too-heavy')
        ? {
            mode: 'bike',
            mode_reason: held ? 'Strong wind' : 'Over drone payload',
            rider_name: 'Rakesh',
            road_route: route,
            flight: null,
            estimate: { ...estimate, eta_range_min: [9, 14] },
          }
        : {}),
    };
  }

  if (p === '/auth/otp/request') return { request_id: 'demo', expires_in: 300, resend_after: 30 };
  if (p === '/auth/otp/verify')
    return { access_token: 'local', refresh_token: 'local', user: staff };
  if (p === '/hub/orders' && is('S3x-09', 'HM-02--empty-offline'))
    return { items: [], counts: { new: 0, packing: 0, ready: 0, in_flight: 0 } };
  if (p === '/hub/orders')
    return {
      items: [
        {
          id: 'ord_2417',
          age_min: 4,
          created_at: date,
          status: 'new',
          priority: true,
          items_count: 2,
          total_weight_g: 300,
          drop_point_name: drop.name,
          assigned_drone: { name: 'Garud-3', id: 'dr_03', battery_pct: 86 },
          needs_prescription: false,
        },
      ],
      counts: { new: 1, packing: 0, ready: 0, in_flight: 0 },
    };
  if (p.endsWith('/pick-list'))
    return {
      order_id: order.id,
      items,
      expected_weight_g: 300,
      tolerance_g: 20,
      box: { size: 'S', qr_payload: 'test' },
      prescription_url: null,
    };
  if (p === '/hub/prescriptions')
    return {
      items: [
        {
          id: 'rx_2417',
          uploaded_at: date,
          customer_masked_phone: '******2345',
          lines: 2,
          lowest_confidence: 0.68,
          has_blocked: false,
        },
      ],
    };
  if (p === '/hub/prescriptions/rx_2417')
    return {
      id: 'rx_2417',
      image_url: '/test.png',
      mime: 'image/png',
      parse: {
        items: items.map((i, k) => ({
          raw_text: i.name,
          confidence: k ? 0.68 : 0.98,
          matched: { product_id: i.product_id, brand: i.name, strength: '' },
        })),
        blocked: [],
      },
      products: items.map((i) => ({ id: i.product_id, nameEn: i.name, alternatives: [] })),
    };
  if (p.endsWith('/handoff'))
    return {
      order_id: order.id,
      otp: '4829',
      qr_payload: 'demo',
      drop_point: drop,
      locker_slot: 'B4',
      state: 'ready_to_collect',
      expires_at: future,
    };
  if (p.endsWith('/timeline')) return { items: order.timeline };
  if (p === '/orders/bike')
    return { ...order, mode: 'bike', flight: null, rider_name: 'Amit', road_route: route };
  if (p === '/orders/ord_2417') return order;
  if (p === '/me/orders')
    return { items: [{ ...order, items_count: 2, total_paise: 10000 }], next_cursor: null };
  return null;
}

const server = http.createServer((req, res) => {
  req.resume();
  const p = req.url.split('?')[0].replace('/api/v1', '');
  if (p === '/test.png') {
    res.writeHead(200, { 'Content-Type': 'image/png' });
    res.end(fs.readFileSync('docs/data/samples/rx-sample-01-handwritten.png'));
    return;
  }
  if (p.startsWith('/ready/')) {
    ready = Number(p.split('/').pop());
    res.end('ok');
    return;
  }
  if (p === '/products' && is('S1x-07')) {
    setTimeout(() => {
      res.writeHead(200);
      res.end('{"items":[]}');
    }, 8000);
    return;
  }
  if (
    (p === '/products' && is('S1x-06--offline')) ||
    (p === '/drop-points/nearby' && is('S1x-02--outside-area'))
  ) {
    res.writeHead(422, { 'Content-Type': 'application/json' });
    res.end(
      JSON.stringify({
        error: { code: 'OUTSIDE_SERVICE_AREA', message: 'Outside the delivery area' },
      }),
    );
    return;
  }
  const o = p === '/scene' ? target : reply(p);
  res.writeHead(o ? 200 : 404, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(o || {}));
});
server.listen(18080, '127.0.0.1');
try {
  let size = '';
  for (const [index, [name, c]] of cases.entries()) {
    const { width, height } = c.viewport;
    const next = width * 2 + 'x' + height * 2;
    if (next !== size) {
      adb('shell', 'wm', 'size', next);
      size = next;
      await pause(2000);
    }
    const frames = (...args) => adb('shell', 'dumpsys', 'gfxinfo', 'com.skydrop.' + app, ...args);
    if (process.env.SKY_FRAMES === '1') frames('reset');
    target = { index, name, width, height };
    console.log('request', index, name, size);
    for (let i = 0; i < (index === 0 ? 800 : 60) && ready !== index; i++) await pause(500);
    if (ready !== index) {
      console.log('UNREADY', name);
      if (index === 0) throw Error('Gallery did not start');
      continue;
    }
    // Allow the emulator to decode the full-resolution sample before capture.
    await pause(name === 'S5x-02--reading' ? 5500 : 450);
    if (process.env.SKY_FRAMES === '1')
      fs.writeFileSync(path.join(out, name + '.txt'), frames('framestats'));
    const bytes = adb('exec-out', 'screencap', '-p');
    const image = PNG.sync.read(bytes);
    if (image.width !== width * 2 || image.height !== height * 2) throw Error('Viewport changed');
    fs.writeFileSync(path.join(out, name + '.png'), bytes);
    console.log('captured', name, bytes.length);
  }
} finally {
  server.close();
  adb('shell', 'wm', 'size', 'reset');
}
