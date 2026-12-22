// S9-SIM-01: every SOS situation on demand, with a fake clock and simulated telemetry.
// Simulated: these runs say nothing about real response times.
import { prisma } from '../lib/prisma.js';
import * as sos from './sos.js';
import { handleTelemetry } from './telemetry.js';
import { KITE_DEFAULTS, putKite } from './kite.js';
import { mulberry32 } from '../../prisma/s9data.js';

export const SOS_SCENARIOS = [
  'sos-drone-first', 'sos-rider-first', 'sos-weather-rider-only', 'sos-kite-hours', 'sos-drone-aborts',
  'sos-nobody-answers', 'sos-cannot-bring', 'sos-two-requests', 'sos-hospital-cold-box',
] as const;
export type Scenario = (typeof SOS_SCENARIOS)[number];

export interface Report { label: 'simulated'; scenario: Scenario; requests: { id: string; status: string; reason: string | null; vehicles: string[]; events: string[] }[] }

const HOLD = 'hld_sos_scenario';
const staff = (hubId: string) => ({ id: 'sim_sos_staff', role: 'hub_staff', hubId });

/** Puts one hub back to ready: its own drones, riders and kits only; clears earlier SOS runs. */
async function reset(hubId: string) {
  await prisma.$executeRawUnsafe('TRUNCATE sos_vehicles, sos_events, sos_timers, sos_handovers, sos_requests, sos_kits');
  await prisma.hold.deleteMany({ where: { id: HOLD } });
  await prisma.$executeRaw`UPDATE drones SET status='idle', "batteryPct"=100 WHERE "hubId"=${hubId}`;
  await prisma.rider.updateMany({ where: { hubId }, data: { status: 'idle', shiftStart: null, shiftEnd: null } });
  await prisma.sosKit.createMany({ data: [1, 2, 3, 4].map((i) => ({ id: `KIT-AED-${i}`, hubId, itemId: 'aed' })) });
  await prisma.user.upsert({ where: { id: 'sim_sos_staff' }, update: { hubId }, create: { id: 'sim_sos_staff', phone: '+919800099001', name: 'Asha', role: 'hub_staff', hubId } });
  await sos.setDuty(hubId, true);
}

async function pack(id: string, hubId: string) {
  for (const v of await prisma.sosVehicle.findMany({ where: { requestId: id, status: 'assigned' }, orderBy: { kind: 'asc' } })) {
    await sos.packed(id, staff(hubId), v.kitId ?? undefined);
  }
}

async function drone(id: string, phase: string, event?: string) {
  const v = await prisma.sosVehicle.findFirst({ where: { requestId: id, kind: 'drone', flightId: { not: null } } });
  if (!v) return;
  await handleTelemetry({ flight_id: v.flightId!, drone_id: v.vehicleId, ts: new Date().toISOString(), lat: v.destLat, lng: v.destLng,
    alt_m: 55, heading_deg: 0, speed_mps: 15, battery_pct: 70, phase, event, reason: event ? 'WIND' : undefined });
}

export async function runSosScenario(name: Scenario, seed = 1): Promise<Report> {
  if (process.env.NODE_ENV === 'production') throw new Error('Scenarios never run in production');
  // A hub with a drone, a rider and an approved drop point.
  const [spot] = await prisma.$queryRaw<{ hubId: string; lat: number; lng: number }[]>`
    SELECT d."hubId", ST_Y(d.location::geometry) lat, ST_X(d.location::geometry) lng FROM drop_points d
    WHERE d."isActive" AND d.serviceable AND EXISTS (SELECT 1 FROM drones x WHERE x."hubId"=d."hubId" AND x.health='ok')
      AND EXISTS (SELECT 1 FROM riders r WHERE r."hubId"=d."hubId" AND r.vehicle <> 'walker')
    ORDER BY d."hubId", d.id LIMIT 1`;
  if (!spot) throw new Error('Seed the database first: npm run seed');
  const { hubId } = spot;
  await reset(hubId);
  const rnd = mulberry32(seed);
  const near = { lat: spot.lat + (rnd() - 0.5) * 0.001, lng: spot.lng + (rnd() - 0.5) * 0.001 };
  const later = (s: number) => new Date(Date.now() + s * 1000);
  const ids: string[] = [];
  const ask = async (phone: string) => {
    const { request } = await sos.createRequest({ item_id: 'aed', call_choice: 'called', place: { ...near, label: 'Scenario point' }, phone }, `scn-${phone}-${Date.now()}`, null);
    ids.push(request.id);
    return request.id;
  };
  // The real kite setting is put back after the run.
  const kiteBefore = await prisma.setting.findUnique({ where: { key: 'kite_mode' } });
  const windHold = () => prisma.hold.create({ data: { id: HOLD, type: 'weather', scope: 'city', reason: 'scenario wind', startsAt: later(-1) } });

  if (name === 'sos-weather-rider-only') await windHold();
  if (name === 'sos-kite-hours') {
    await putKite({ ...KITE_DEFAULTS, enabled: true, date_from: '2000-01-01', date_to: '2999-01-01',
      blocked_hours: [{ from: '00:00', to: '23:59' }], allowed_drop_point_ids: [] }, 'sim_sos_staff');
  }
  if (name === 'sos-cannot-bring') {
    await windHold();
    await prisma.rider.updateMany({ where: { hubId }, data: { status: 'off' } });
    // Only this hub is close enough to matter for the demo.
    await prisma.rider.updateMany({ data: { status: 'off' } });
  }

  if (name === 'sos-hospital-cold-box') {
    await hospital(spot);
    const { request } = await sos.createOrgRequest('sim_sos_nurse', { from_site_id: 'sim_from', to_site_id: 'sim_to', item_id: 'red_cells', qty: 2,
      cold_box: true, receiver_name: 'Dr. N. Rao', reference: 'RH-5521' }, `scn-${Date.now()}`);
    ids.push(request.id);
    await pack(request.id, request.hubId ?? hubId);
    await drone(request.id, 'lowering');
    await sos.sosTick(later(3600));
    await sos.inHand(request.id, staff(request.hubId ?? hubId));
    for (const end of ['from', 'to'] as const) await sos.handover('sim_sos_nurse', request.id, { end, name: 'Dr. N. Rao', temperature_c: 4 });
    await sos.close(request.id, staff(request.hubId ?? hubId));
  } else {
    const first = await ask('+919800010001');
    if (name === 'sos-two-requests') {
      // Keep the hub's second drone busy so only one is left to share.
      await prisma.$executeRaw`UPDATE drones SET status='charging' WHERE "hubId"=${hubId} AND status='idle'`;
      await ask('+919800010002');
    }
    if (name === 'sos-nobody-answers') {
      for (const s of [15, 30, 45, 60, 91]) await sos.sosTick(later(s));
    } else if (name !== 'sos-cannot-bring') {
      for (const id of ids) await pack(id, hubId);
      if (name === 'sos-drone-first') await drone(first, 'lowering');
      if (name === 'sos-drone-aborts') await drone(first, 'cruise_back', 'failsafe');
      await sos.sosTick(later(3600));
    }
  }

  const requests = await Promise.all(ids.map(async (id) => {
    const r = await sos.getRequest(id);
    const vehicles = await prisma.sosVehicle.findMany({ where: { requestId: id }, orderBy: { kind: 'asc' } });
    const events = await prisma.sosEvent.findMany({ where: { requestId: id }, orderBy: { id: 'asc' } });
    return { id, status: r.status, reason: r.reason, vehicles: vehicles.map((v) => `${v.kind}:${v.status}`), events: events.map((e) => e.what) };
  }));
  await prisma.hold.deleteMany({ where: { id: HOLD } });
  if (name === 'sos-kite-hours') {
    if (kiteBefore) await prisma.setting.update({ where: { key: 'kite_mode' }, data: { value: kiteBefore.value as object } });
    else await prisma.setting.deleteMany({ where: { key: 'kite_mode' } });
  }
  return { label: 'simulated', scenario: name, requests };
}

async function hospital(spot: { hubId: string; lat: number; lng: number }) {
  await prisma.organisation.upsert({ where: { id: 'sim_org' }, update: { status: 'verified' }, create: { id: 'sim_org', name: 'Scenario Hospital', status: 'verified' } });
  await prisma.user.upsert({ where: { id: 'sim_sos_nurse' }, update: {}, create: { id: 'sim_sos_nurse', phone: '+919800099002', name: 'Nisha' } });
  await prisma.orgMember.upsert({ where: { orgId_userId: { orgId: 'sim_org', userId: 'sim_sos_nurse' } }, update: {}, create: { orgId: 'sim_org', userId: 'sim_sos_nurse', role: 'requester' } });
  for (const [id, name, lat] of [['sim_from', 'Scenario blood bank', spot.lat - 0.004], ['sim_to', 'Scenario theatre', spot.lat]] as const) {
    await prisma.orgSite.upsert({ where: { id }, update: { lat, lng: spot.lng }, create: { id, orgId: 'sim_org', name, lat, lng: spot.lng } });
  }
}
