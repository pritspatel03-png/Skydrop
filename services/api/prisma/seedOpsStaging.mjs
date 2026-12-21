// One-time, additive dashboard fixtures. Run in the staging API container only.
import { PrismaClient } from '@prisma/client';
import { gridDisk, latLngToCell } from 'h3-js';
if (process.env.APP_ENV !== 'staging') throw Error('Staging only');
const db = new PrismaClient();
const range = (n) => Array.from({ length: n }, (_, i) => i);
const now = new Date(),
  day = 86400000;
const date = (n) => new Date(now.getTime() + n * 60000);
const today = new Date(now.getTime() + 19800000).toISOString().slice(0, 10);
const midnight = Date.parse(today + 'T00:00:00+05:30');
const names = ['Navrangpura', 'Satellite', 'Maninagar', 'Bopal'];
const hubs = names.map((name) => 'hub_' + name.toLowerCase());
const points = [
  [72.56, 23.0375],
  [72.512, 23.03],
  [72.601, 22.996],
  [72.47, 23.033],
];
const products = [
  'Paracetamol 650 mg',
  'ORS sachet',
  'Vitamin C',
  'Digital thermometer',
  'Gauze pads',
  'Bandages',
  'Pulse oximeter',
  'Saline spray',
  'Hand sanitizer',
  'Glucometer strips',
];
const version = 'staging-fixtures-v1';
const customer = 'usr_sim_customer';
const hourly = [1, 1, 1, 1, 1, 2, 3, 4, 6, 8, 10, 9, 7, 6, 7, 9, 11, 14, 18, 22, 19, 14, 9, 5];
try {
  await db.$transaction(
    async (tx) => {
      for (const model of [
        'hub',
        'product',
        'category',
        'drone',
        'order',
        'rider',
        'inventory',
        'flight',
        'stockForecast',
        'demandForecast',
        'hotspotCell',
        'hotspotCluster',
        'mlRun',
      ]) {
        if (await tx[model].count()) throw Error('Already populated: ' + model);
      }
      await tx.user.create({
        data: {
          id: customer,
          name: 'Simulated Customer',
          phone: '+910000000001',
          role: 'customer',
        },
      });
      await tx.category.create({
        data: {
          id: 'test-health',
          nameEn: 'Test supplies',
          nameHi: 'Test supplies',
          nameGu: 'Test supplies',
        },
      });
      await tx.product.createMany({
        data: products.map((name, i) => ({
          id: 'test-p' + i,
          sku: 'TEST-' + i,
          nameEn: name,
          nameHi: name,
          nameGu: name,
          categoryId: 'test-health',
          weightG: 150,
          pricePaise: 5000,
          mrpPaise: 5500,
          description: 'Staging test product',
        })),
      });
      for (const [i, id] of hubs.entries()) {
        const [lng, lat] = points[i];
        await tx.$executeRaw`INSERT INTO hubs(id,name,address,location,"openingTime","closingTime","autoAccept","updatedAt") VALUES(${id},${names[i] + ' Hub'},'Test location, Ahmedabad',ST_SetSRID(ST_MakePoint(${lng},${lat}),4326)::geography,'00:00','23:59',false,now())`;
        for (const j of range(3)) {
          await tx.$executeRaw`INSERT INTO drop_points(id,name,type,location,"hubId","hasLocker","lockerSlots","updatedAt") VALUES(${'test-drop-' + i + j},${names[i] + ' Gate ' + (j + 1)},'locker',ST_SetSRID(ST_MakePoint(${lng + 0.008 + j * 0.004},${lat + 0.012 - j * 0.01}),4326)::geography,${id},true,8,now())`;
        }
        for (const j of range(2)) {
          const n = i * 2 + j + 1;
          await tx.drone.create({
            data: {
              id: 'Garud-' + n,
              name: 'Garud-' + n,
              hubId: id,
              status:
                n === 1 || n === 3
                  ? 'in_flight_out'
                  : n === 6
                    ? 'maintenance'
                    : n === 8
                      ? 'charging'
                      : 'idle',
              maxPayloadG: 2500,
              rangeKm: 12,
              cruiseSpeedMps: 15,
              batteryPct: [71, 88, 46, 80, 92, 100, 64, 37][n - 1],
              nextMaintenanceDueAt: date(600 * n),
              lastAltM: n === 1 || n === 3 ? 55 : 0,
              lastSeenAt: now,
            },
          });
          await tx.$executeRaw`UPDATE drones SET "lastLocation"=ST_SetSRID(ST_MakePoint(${lng + (j ? 0.001 : 0.004)},${lat + (j ? 0.001 : 0.006)}),4326)::geography WHERE id=${'Garud-' + n}`;
        }
        for (const j of products.keys()) {
          const quantity = 4 + j * 5 + i,
            forecast7d = 62 - j * 6 + i,
            daysOfCover = (7 * quantity) / forecast7d;
          const productId = 'test-p' + j;
          await tx.inventory.create({
            data: {
              hubId: id,
              productId,
              quantity,
              shelf: 'A' + j,
              reorderPoint: 12,
              safetyStock: 4,
            },
          });
          await tx.stockForecast.create({
            data: {
              hubId: id,
              productId,
              forecastDate: new Date(today),
              forecast7d,
              daysOfCover,
              risk: daysOfCover < 2 ? 'stockout_risk' : daysOfCover < 5 ? 'low' : 'ok',
              suggestedRestock: Math.max(0, forecast7d + 4 - quantity),
              modelVersion: version,
            },
          });
        }
      }
      const orders = range(42).map((i) => {
        const h = Math.floor(i / 2) % 4,
          delivered = i >= 10,
          age = i < 10 ? 4 + i : 25 + i * 3;
        const status =
          [
            'in_flight',
            'packing',
            'in_flight',
            'on_hold',
            'accepted',
            'packing',
            'placed',
            'arrived',
            'accepted',
            'packing',
          ][i] ?? 'delivered';
        return {
          id: 'SD-' + (2417 - i),
          userId: customer,
          hubId: hubs[h],
          dropPointId: 'test-drop-' + h + (i < 4 ? 0 : i % 3),
          status,
          mode: i < 4 || i % 5 === 0 ? 'drone' : i % 7 === 0 ? 'walk' : 'bike',
          paymentStatus: status === 'placed' ? 'pending' : 'paid',
          subtotalPaise: 5000,
          totalPaise: 5000,
          totalWeightG: 150,
          notes: 'simulated',
          holdReason: i === 3 ? 'Test: awaiting review' : null,
          createdAt: date(-age),
          promiseBy: date(18 - age),
          promiseP50Min: 13,
          promiseP90Min: 18,
          deliveredAt: delivered ? date(10 + (i % 8) - age) : null,
        };
      });
      await tx.order.createMany({ data: orders });
      await tx.orderItem.createMany({
        data: orders.map((o, i) => ({
          orderId: o.id,
          productId: 'test-p' + (i % 10),
          qty: 1,
          unitPricePaise: 5000,
          weightG: 150,
        })),
      });
      await tx.orderEvent.createMany({
        data: orders.map((o) => ({
          orderId: o.id,
          status: o.status,
          actorType: 'system',
          note: 'Synthetic staging order',
          createdAt: o.deliveredAt ?? o.createdAt,
        })),
      });
      for (const i of [0, 2]) {
        await tx.$executeRaw`INSERT INTO flights(id,"orderId","droneId",route,"distanceKm","plannedDurationS",status,phase,"startedAt") SELECT ${'test-flight-' + i},${orders[i].id},${'Garud-' + (i + 1)},ST_MakeLine(h.location::geometry,d.location::geometry)::geography,1.6,1200,'in_progress','cruise_out',now() FROM hubs h JOIN drop_points d ON h.id=d."hubId" WHERE d.id=${orders[i].dropPointId}`;
      }
      await tx.rider.createMany({
        data: ['Rakesh', 'Imran', 'Sneha', 'Vijay', 'Amit', 'Sana', 'Ravi', 'Isha', 'Dev'].map(
          (name, i) => ({
            id: 'test-r' + i,
            name,
            hubId: hubs[i % 4],
            status: i === 2 ? 'to_pickup' : 'idle',
            capacityOrders: 3,
            deliveriesToday: orders.filter(
              (o, j) =>
                o.status === 'delivered' && o.mode === 'bike' && Math.floor(j / 2) % 8 === i,
            ).length,
          }),
        ),
      });
      await tx.riderAssignment.createMany({
        data: orders.flatMap((o, j) =>
          o.mode === 'bike' && (o.status === 'delivered' || j === 5)
            ? [
                {
                  riderId: 'test-r' + (Math.floor(j / 2) % 8),
                  orderId: o.id,
                  sequence: 1,
                  actualDropAt: o.deliveredAt,
                },
              ]
            : [],
        ),
      });
      const staffing = {};
      for (const hubId of [null, ...hubs]) {
        const rows = range(24 * 21).map((i) => {
          const predicted = Math.max(
            1,
            Math.round(
              hourly[i % 24] *
                (1 + 0.06 * (Math.floor(i / 24) % 7)) *
                (hubId ? [0.35, 0.3, 0.2, 0.15][hubs.indexOf(hubId)] : 1),
            ),
          );
          return {
            scope: hubId ? 'hub' : 'city',
            hubId,
            tsHour: new Date(midnight + i * 3600000),
            predicted,
            lower: Math.max(0, predicted - 2),
            upper: predicted + 3,
            modelVersion: version,
          };
        });
        await tx.demandForecast.createMany({ data: rows });
        staffing[hubId ? 'hub:' + hubId : 'city:ahmedabad'] = range(126).map((i) => {
          const orders = rows.slice(i * 4, i * 4 + 4).reduce((a, r) => a + r.predicted, 0);
          return {
            block_start:
              new Date(midnight + 19800000 + i * 14400000).toISOString().slice(0, 19) + '+05:30',
            orders,
            drones: Math.ceil(orders / 14),
            operators: Math.ceil(orders / 50),
          };
        });
      }
      const cells = gridDisk(latLngToCell(23.03, 72.57, 8), 10);
      for (const hour of [null, ...range(24)])
        await tx.hotspotCell.createMany({
          data: cells.map((h3Cell, i) => {
            const intensity = Math.max(
              0.03,
              Math.min(
                1,
                (hour === null ? 1 : 0.3 + hourly[hour] / 30) *
                  (1 - i / 360 + 0.08 * Math.sin(i + (hour ?? 0))),
              ),
            );
            return {
              h3Cell,
              periodFrom: new Date(midnight - 29 * day + 19800000),
              periodTo: new Date(today),
              hour,
              intensity,
              orders: Math.round(intensity * 40),
            };
          }),
        });
      await tx.$executeRaw`INSERT INTO hotspot_clusters(center,"radiusM",orders) VALUES(ST_SetSRID(ST_MakePoint(72.56,23.0375),4326)::geography,950,84)`;
      for (const [job, metrics] of Object.entries({
        hotspots: {
          top_areas: names.map((area, i) => ({
            area,
            orders: [38, 31, 27, 19][i],
            share_pct: [33, 27, 23, 17][i],
          })),
        },
        demand: {
          staffing,
          model_version: version,
          eval: { mae: 2.1, baseline_mae: 3.4, mape: 11.8, baseline_mape: 19.5 },
        },
        stock: { wape: 0.18, baseline_wape: 0.27 },
      }))
        await tx.mlRun.create({
          data: {
            job,
            metrics,
            status: 'done',
            modelVersion: version,
            startedAt: now,
            finishedAt: now,
          },
        });
    },
    { timeout: 120000, isolationLevel: 'Serializable' },
  );
  console.log('Committed staging fixtures');
} finally {
  await db.$disconnect();
}
