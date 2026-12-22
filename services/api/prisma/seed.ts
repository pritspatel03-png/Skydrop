/**
 * S1-BE-02: seed loader.
 *   npm run seed            # --all (static + orders)
 *   npm run seed -- --static
 *   npm run seed -- --orders
 *
 * Idempotent: truncates the seeded tables and reloads. Reads the CSVs produced
 * by the S1-DA-03/04/05 data scripts (data/seed/*.csv, data/processed/*.csv).
 */
import { config as loadEnv } from 'dotenv';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PrismaClient } from '@prisma/client';

import { KITE_DEFAULTS } from '../src/services/kite.js';
import { loadSprint9 } from './seedS9.js';

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, '../../..');
loadEnv({ path: resolve(repoRoot, '.env') });

const SEED = resolve(repoRoot, 'data/seed');
const PROCESSED = resolve(repoRoot, 'data/processed');
const prisma = new PrismaClient();

// Minimal CSV parser: handles double-quoted fields containing commas/quotes.
function parseCsv(text: string): Record<string, string>[] {
  const rows: string[][] = [];
  let field = '';
  let row: string[] = [];
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; } else inQuotes = false;
      } else field += c;
    } else if (c === '"') inQuotes = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n') { row.push(field); rows.push(row); row = []; field = ''; }
    else if (c !== '\r') field += c;
  }
  if (field.length || row.length) { row.push(field); rows.push(row); }
  const header = rows.shift();
  if (!header) return [];
  return rows
    .filter((r) => r.length > 1 || (r.length === 1 && r[0] !== ''))
    .map((r) => Object.fromEntries(header.map((h, i) => [h, r[i] ?? ''])));
}

const readCsv = (dir: string, name: string) => parseCsv(readFileSync(resolve(dir, name), 'utf8'));
const prd = (sku: string) => `prd_${sku}`;

const TEST_USERS = [
  { id: 'usr_customer', phone: '+919999900001', name: 'Demo Customer', role: 'customer' as const },
  { id: 'usr_hubstaff', phone: '+919999900010', name: 'Navrangpura Staff', role: 'hub_staff' as const, hubId: 'hub_navrangpura', isPharmacist: true },
  { id: 'usr_dispatcher', phone: '+919999900020', name: 'Demo Dispatcher', role: 'dispatcher' as const },
  { id: 'usr_admin', phone: '+919999900030', name: 'Demo Admin', role: 'admin' as const },
];

async function chunked<T>(rows: T[], size: number, fn: (c: T[]) => Promise<unknown>) {
  for (let i = 0; i < rows.length; i += size) await fn(rows.slice(i, i + size));
}

// Staging owns real staff phones (added via `staff:add`), so the staging seed
// never truncates users; synthetic orders hang off this non-loginnable owner
// (national part starts 0 → validatePhone/OTP can never use it).
const SIM_CUSTOMER = { id: 'usr_sim_customer', phone: '+910000000001', name: 'Simulated Customer', role: 'customer' as const };

async function loadStatic(staging = false) {
  console.log('Static seed: truncating…');
  const tables = `order_items, order_events, orders, inventory, inventory_movements,
     drones, drop_points, hubs, products, categories${staging ? '' : ', users'}`;
  await prisma.$executeRawUnsafe(`TRUNCATE ${tables} RESTART IDENTITY CASCADE`);

  const categories = readCsv(SEED, 'categories.csv');
  await prisma.category.createMany({
    data: categories.map((c) => ({
      id: c.id, nameEn: c.name_en, nameGu: c.name_gu, nameHi: c.name_hi,
      icon: c.icon, sort: Number(c.sort),
    })),
  });

  const products = readCsv(SEED, 'products.csv');
  const master = readCsv(SEED, 'medicine_master.csv');
  const jan = readCsv(SEED,'jan_aushadhi.csv');
  // Synthetic generic packs use the same pack count and dimensions as the mapped brand.
  for (const med of [...master]) {
    const brand = products.find(p => p.sku === med.product_id);
    const generic = jan.find(j => j.ja_drug_code === med.ja_drug_code &&
      j.generic_name === [med.salt,med.strength,med.form].join(' '));
    if (!brand || !generic || med.schedule === 'X' || !/^\d+ (tablets|capsules)$/i.test(brand.pack_size)) continue;
    const price = parseInt(brand.pack_size,10) * Number(generic.mrp_paise_per_unit);
    const sku = generic.ja_drug_code;
    if (price >= Number(brand.price_paise) || products.some(p => p.sku === sku)) continue;
    const name = generic.generic_name + ' (Jan Aushadhi)';
    products.push({ ...brand, sku, name_en: name, name_hi: name, name_gu: name, price_paise: String(price), mrp_paise: String(price) });
    master.push({ ...med, product_id: sku, brand: name, mrp_paise_per_unit: generic.mrp_paise_per_unit });
  }
  await prisma.product.createMany({
    data: products.map((p) => ({
      id: prd(p.sku), sku: p.sku, nameEn: p.name_en, nameGu: p.name_gu, nameHi: p.name_hi,
      categoryId: p.category_id, packSize: p.pack_size, weightG: Number(p.weight_g),
      lengthMm: Number(p.length_mm), widthMm: Number(p.width_mm), heightMm: Number(p.height_mm),
      pricePaise: Number(p.price_paise), mrpPaise: Number(p.mrp_paise),
      needsPrescription: p.needs_prescription === 'true', maxQtyPerOrder: Number(p.max_qty_per_order),
      imageUrl: p.image_url,
      coldChain: p.sku === 'SKD0045', // S8-ML-04: 2-8 C item
    })),
  });

  await prisma.medicineMaster.deleteMany({ where: { id: { startsWith: 'seed_rx_' } } });
  await prisma.medicineMaster.createMany({ data: master.map((m,i) => ({
    id: 'seed_rx_' + i, productId: m.product_id ? prd(m.product_id) : null, brand: m.brand, salt: m.salt,
    strength: m.strength, form: m.form, schedule: m.schedule as 'otc'|'H'|'H1'|'X',
    isJanAushadhi: m.is_jan_aushadhi === 'True', jaDrugCode: m.ja_drug_code || null, mrpPaisePerUnit: Number(m.mrp_paise_per_unit),
  })) });

  const hubs = readCsv(SEED, 'hubs.csv');
  for (const h of hubs) {
    await prisma.$executeRaw`
      INSERT INTO hubs (id, name, address, location, "openingTime", "closingTime", "autoAccept", "isActive", "updatedAt")
      VALUES (${h.id}, ${h.name}, ${h.address},
              ST_GeogFromText(${`SRID=4326;POINT(${h.lng} ${h.lat})`}),
              ${h.opening_time}::time, ${h.closing_time}::time, ${h.auto_accept === 'true'}, true, now())`;
  }

  // Demo riders have no shift limits. Never overwrite a staging roster.
  if (!staging) {
    await prisma.rider.createMany({ data: hubs.flatMap(h =>
      (['bike', 'walker'] as const).map(vehicle => ({
        id: 'demo_' + h.id + '_' + vehicle, hubId: h.id, name: h.name + ' ' + vehicle,
        vehicle, status: 'idle' as const,
      }))), skipDuplicates: true });
  }
  const drops = readCsv(SEED, 'drop_points.csv');
  for (const d of drops) {
    await prisma.$executeRaw`
      INSERT INTO drop_points (id, name, type, location, "hubId", "hasLocker", "lockerSlots",
                               serviceable, "openingHours", "isActive", "updatedAt")
      VALUES (${d.id}, ${d.name}, ${d.type}::"DropPointType",
              ST_GeogFromText(${`SRID=4326;POINT(${d.lng} ${d.lat})`}),
              ${d.hub_id}, ${d.has_locker === 'true'}, ${Number(d.locker_slots)},
              ${d.serviceable === 'true'}, ${d.opening_hours}, true, now())`;
  }

  // S7-BE-02: kite season settings (off until an admin turns it on); hospital pads stay open.
  const kite = { ...KITE_DEFAULTS, allowed_drop_point_ids: drops.filter((d) => d.type === 'hospital').map((d) => d.id) };
  await prisma.setting.upsert({ where: { key: 'kite_mode' }, create: { key: 'kite_mode', value: kite }, update: {} });

  // S4-BE-03: approximate no-fly zones. Rings round SVPI airport, then sample red areas.
  const zone = (id: string, name: string, type: 'red' | 'yellow', shape: string, maxAlt: number | null) =>
    prisma.$executeRawUnsafe(
      `INSERT INTO airspace_zones (id, name, "zoneType", geometry, "maxAltM", source, "isSeed", note)
       VALUES ($1, $2, $3::"ZoneType", ST_Multi((${shape})::geometry)::geography, $4, $5, true, 'Approximate - verify on Digital Sky')
       ON CONFLICT (id) DO NOTHING`,
      id, name, type, maxAlt, 'APPROXIMATE - verify on Digital Sky airspace map');
  const ring = (km: number) => `ST_Buffer(ST_MakePoint(72.6347, 23.0772)::geography, ${km * 1000})::geometry`;
  await zone('zn_svpi_red_0_5', 'SVPI Airport (red)', 'red', ring(5), null);
  await zone('zn_svpi_yellow_5_8', 'Airport 5–8 km (yellow)', 'yellow', `ST_Difference(${ring(8)}, ${ring(5)})`, null);
  await zone('zn_svpi_yellow_8_12', 'Airport 8–12 km, max 60 m', 'yellow', `ST_Difference(${ring(12)}, ${ring(8)})`, 60);
  await zone('zn_cantonment', 'Cantonment area (approximate)', 'red', 'ST_MakeEnvelope(72.588, 23.060, 72.600, 23.072, 4326)', null);
  await zone('zn_secretariat', 'Government buildings (approximate)', 'red', 'ST_MakeEnvelope(72.578, 23.016, 72.583, 23.020, 4326)', null);

  const drones = readCsv(SEED, 'drones.csv');
  await prisma.drone.createMany({
    data: drones.map((d) => ({
      id: d.id, name: d.name, hubId: d.hub_id, model: d.model,
      maxPayloadG: Number(d.max_payload_g), rangeKm: d.range_km, cruiseSpeedMps: d.cruise_speed_mps,
      batteryWh: d.battery_wh, batteryPct: d.battery_pct,
    })),
  });

  // Every product stocked at every hub (deterministic quantity).
  const inventory = hubs.flatMap((h) =>
    products.map((p) => {
      const base = [...p.sku].reduce((a, ch) => a + ch.charCodeAt(0), 0) % 120;
      return {
        hubId: h.id, productId: prd(p.sku), quantity: 80 + base, reserved: 0,
        reorderPoint: 20, safetyStock: 10, shelf: `A${(base % 9) + 1}`,
      };
    }),
  );
  await chunked(inventory, 1000, (c) => prisma.inventory.createMany({ data: c }));

  // S7-BE-04: 1-4 batches per item that sum to its stock, 10-400 days out. SIMULATED.
  const batches = inventory.flatMap((i, n) => {
    const count = 1 + (n % 4);
    const each = Math.floor(i.quantity / count);
    return Array.from({ length: count }, (_, k) => {
      // A few near expiry, and one already expired to prove it can't be picked.
      const days = n === 0 && k === 0 ? -3 : n % 97 === 1 && k === 0 ? 9 + (n % 50) : 70 + ((n * 37 + k * 101) % 330);
      return {
        hubId: i.hubId, productId: i.productId, batchNo: `B${String(n).padStart(5, '0')}-${k + 1}`,
        expiryDate: new Date(Date.now() + days * 86400000),
        qty: k === count - 1 ? i.quantity - each * (count - 1) : each,
      };
    });
  });
  await chunked(batches, 2000, (c) => prisma.inventoryBatch.createMany({ data: c }));

  if (staging) {
    // No demo staff/customer accounts in staging. Keep only the orders owner.
    await prisma.user.upsert({ where: { id: SIM_CUSTOMER.id }, create: SIM_CUSTOMER, update: {} });
  } else {
    await prisma.user.createMany({ data: TEST_USERS });
  }

  // Service-area polygon (AMC boundary from S1-DA-01) for drop-points checks.
  const boundaryPath = resolve(repoRoot, 'data/raw/amc_boundary.geojson');
  if (existsSync(boundaryPath)) {
    const fc = JSON.parse(readFileSync(boundaryPath, 'utf8'));
    const geom = fc.features?.[0]?.geometry ?? fc.geometry;
    if (geom) {
      await prisma.setting.upsert({
        where: { key: 'service_area' },
        create: { key: 'service_area', value: geom },
        update: { value: geom },
      });
      console.log('  service_area polygon stored in settings');
    }
  }

  console.log(`  ${categories.length} categories, ${products.length} products, ${hubs.length} hubs, ` +
    `${drops.length} drop points, ${drones.length} drones, ${inventory.length} inventory rows, ${TEST_USERS.length} users`);
}

async function loadOrders(staging = false) {
  console.log('Orders seed: reading synthetic history…');
  const orders = readCsv(PROCESSED, 'orders.csv');
  const items = readCsv(PROCESSED, 'order_items.csv');
  if (!orders.length) { console.log('  no orders.csv — run data/scripts/05_generate_orders.py first'); return; }

  const itemsByOrder = new Map<string, Record<string, string>[]>();
  for (const it of items) {
    const list = itemsByOrder.get(it.order_id) ?? [];
    list.push(it);
    itemsByOrder.set(it.order_id, list);
  }

  await prisma.$executeRawUnsafe('TRUNCATE order_items, order_events, orders RESTART IDENTITY CASCADE');

  const legs = new Map(readCsv(PROCESSED, 'order_leg_times.csv').map(i => [i.order_id,Number(i.total_min)]));
  const estimates = JSON.parse(readFileSync(resolve(here,'eta-holdout.json'),'utf8'));
  const orderRows = orders.map((o) => {
    const its = itemsByOrder.get(o.id) ?? [];
    const subtotal = its.reduce((s, it) => s + Number(it.unit_price_paise) * Number(it.qty), 0);
    const created = new Date(o.created_at);
    const e = estimates[o.id];
    return {
      id: o.id, userId: staging ? SIM_CUSTOMER.id : 'usr_customer', hubId: o.hub_id, dropPointId: o.drop_point_id,
      status: 'delivered' as const, priority: o.priority === 'True' || o.priority === 'true',
      subtotalPaise: subtotal, deliveryFeePaise: 0, totalPaise: subtotal,
      totalWeightG: Number(o.total_weight_g), paymentMethod: 'demo' as const,
      paymentStatus: 'paid' as const, createdAt: created,
      mode: 'bike' as const,
      ...(e ? { promiseP10Min: Math.round(e.p10), promiseP50Min: Math.round(e.p50), promiseP90Min: Math.round(e.p90),
        promiseBy: new Date(created.getTime()+e.p90*60000), etaSource: 'model' as const } : {}),
      deliveredAt: new Date(created.getTime() + (legs.get(o.id) ?? 40) * 60000),
      notes: 'simulated', // flag: all seeded history is synthetic

    };
  });
  await chunked(orderRows, 2000, (c) => prisma.order.createMany({ data: c }));

  const itemRows = orders.flatMap((o) =>
    (itemsByOrder.get(o.id) ?? []).map((it) => ({
      orderId: o.id, productId: prd(it.product_sku), qty: Number(it.qty),
      unitPricePaise: Number(it.unit_price_paise), weightG: Number(it.weight_g),
    })),
  );
  await chunked(itemRows, 5000, (c) => prisma.orderItem.createMany({ data: c }));
  console.log(`  ${orderRows.length} orders, ${itemRows.length} order items (status delivered)`);
}

// S6-DA-01: fixed demo extras baked into the demo dump — 3 named customers,
// their addresses, one prescription history for Meena, and 2 visible stock-out
// risks. Deterministic; runs only on the demo-reset path (after loadStatic, so
// it survives the users truncate). OTP 123456 for these is enabled by demo mode
// (S6-BE-01), not here.
const DEMO_HUB = 'hub_navrangpura';
const DEMO_CUSTOMERS = [
  { id: 'usr_demo_meena', phone: '+919876500001', name: 'Meena', role: 'customer' as const },
  { id: 'usr_demo_arjun', phone: '+919876500002', name: 'Arjun', role: 'customer' as const },
  { id: 'usr_demo_riya', phone: '+919876500003', name: 'Riya', role: 'customer' as const },
];
async function loadDemoExtras() {
  await prisma.user.createMany({ data: DEMO_CUSTOMERS, skipDuplicates: true });

  // Meena: Home in Satellite; Arjun: Work in Prahlad Nagar; Riya: no address.
  const addresses = [
    { id: 'adr_demo_meena_home', userId: 'usr_demo_meena', label: 'Home', text: 'A-704, Sangath Flats, nr. Jodhpur Cross Roads, Satellite, Ahmedabad 380015', lng: 72.5120, lat: 23.0300 },
    { id: 'adr_demo_arjun_work', userId: 'usr_demo_arjun', label: 'Work', text: '3rd Floor, Sapath Hexa, Prahlad Nagar, Ahmedabad 380015', lng: 72.5030, lat: 23.0100 },
  ];
  for (const a of addresses) {
    await prisma.$executeRaw`
      INSERT INTO addresses (id, "userId", label, text, pin, "mismatchFlag", "createdAt")
      VALUES (${a.id}, ${a.userId}, ${a.label}, ${a.text},
              ST_GeogFromText(${`SRID=4326;POINT(${a.lng} ${a.lat})`}), false, now())`;
  }

  // Meena's prescription history: one approved prescription with a generic offered.
  await prisma.prescription.create({
    data: {
      id: 'rx_demo_meena_1', userId: 'usr_demo_meena', status: 'approved',
      reviewedBy: 'usr_hubstaff', pharmacistRegNo: 'GJ-PH-0001',
      reviewedAt: new Date('2027-01-05T10:00:00Z'), createdAt: new Date('2027-01-05T09:30:00Z'),
      note: 'Simulated prescription history.',
      items: { create: [{ lineNo: 1, rawText: 'Paracetamol 500mg x10', productId: prd('SKD0001'), qty: 1, confidence: 0.98, genericOffered: true }] },
    },
  });

  // 2 visible stock-out risks at the demo hub (on-hand below reorder point).
  for (const [sku, qty] of [['SKD0001', 6], ['SKD0002', 3]] as const) {
    await prisma.inventory.updateMany({
      where: { hubId: DEMO_HUB, productId: prd(sku) },
      data: { quantity: qty },
    });
    await prisma.inventoryBatch.deleteMany({ where: { hubId: DEMO_HUB, productId: prd(sku) } });
    await prisma.inventoryBatch.create({
      data: { hubId: DEMO_HUB, productId: prd(sku), batchNo: `${sku}-DEMO`, expiryDate: new Date(Date.now() + 20 * 86400000), qty },
    });
  }
  console.log(`  demo extras: ${DEMO_CUSTOMERS.length} customers, ${addresses.length} addresses, 1 prescription, 2 stock-out risks`);
}

async function main() {
  const args = process.argv.slice(2);
  const staging = args.includes('--staging');
  const target = new URL(process.env.DATABASE_URL ?? '');
  const local = ['localhost','127.0.0.1','[::1]'].includes(target.hostname);
  if (args.includes('--demo-reset')) {
    // Local skydrop_demo, or a remote skydrop_demo explicitly confirmed (hosted demo stack).
    const confirmed = process.env.CONFIRM_STAGING_SEED === target.hostname + target.pathname;
    if (!(local || confirmed) || target.pathname !== '/skydrop_demo' || staging || process.env.NODE_ENV === 'production') {
      throw new Error('Demo reset requires skydrop_demo (remote: set CONFIRM_STAGING_SEED=host/skydrop_demo)');
    }
    for (const name of ['orders','order_items','order_leg_times']) {
      if (!readCsv(PROCESSED, name+'.csv').length) throw new Error('Missing demo data: '+name);
    }
    const [db] = await prisma.$queryRaw<{ name: string }[]>`SELECT current_database() AS name`;
    if (db.name !== 'skydrop_demo') throw new Error('Unexpected database');
    await prisma.$executeRawUnsafe(`TRUNCATE rider_assignments, riders, holds, audit_log, settings, payments,
      prescriptions, prescription_items, uploads, flights, telemetry, ratings, inventory_batches,
      otp_requests, refresh_tokens RESTART IDENTITY CASCADE`);
  } else if (!local || !['/skydrop','/skydrop_demo','/skydrop_test'].includes(target.pathname) || process.env.NODE_ENV === 'production') {
    if (!staging || process.env.CONFIRM_STAGING_SEED !== target.hostname+target.pathname) {
      throw new Error('Refusing destructive seed outside local development. For a disposable staging DB use --staging and CONFIRM_STAGING_SEED=host/database.');
    }
  }
  const mode = args.includes('--static') ? 'static' : args.includes('--orders') ? 'orders' : 'all';
  if (staging) console.log('Staging seed: no demo accounts, orders flagged simulated.');
  if (mode === 'static' || mode === 'all') await loadStatic(staging);
  if (mode === 'orders' || mode === 'all') await loadOrders(staging);
  if (args.includes('--demo-reset')) await loadDemoExtras();
  if (mode !== 'orders' && !staging) await loadSprint9(prisma);
  const count = await prisma.order.count();
  console.log(`Done. orders in db: ${count}`);
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
