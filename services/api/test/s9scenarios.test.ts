import './s9env.js';
import { beforeAll, describe, expect, it } from 'vitest';
import { prisma } from '../src/lib/prisma.js';
import { setSosDriver } from '../src/services/sos.js';
import { runSosScenario, SOS_SCENARIOS, type Scenario } from '../src/services/sosScenarios.js';

setSosDriver({ startFlight: async () => {}, command: async () => {} });

beforeAll(async () => {
  await prisma.$executeRawUnsafe('TRUNCATE hubs, drop_points, drones, riders, flights CASCADE');
  await prisma.$executeRaw`INSERT INTO hubs (id,name,address,location,"openingTime","closingTime","updatedAt")
    VALUES ('hub_scn','Hub','x',ST_MakePoint(72.55,23.03)::geography,'00:00','00:00',now())`;
  await prisma.$executeRaw`INSERT INTO drop_points (id,name,type,location,"hubId","updatedAt")
    VALUES ('dp_scn','Gate','society_gate',ST_MakePoint(72.552,23.041)::geography,'hub_scn',now())`;
  for (const i of [1, 2]) await prisma.drone.create({ data: { id: `drn_scn_${i}`, name: `Garud-${i}`, hubId: 'hub_scn', maxPayloadG: 2500, rangeKm: 20, cruiseSpeedMps: 15 } });
  for (const i of [1, 2]) await prisma.rider.create({ data: { id: `rdr_scn_${i}`, name: `Imran ${i}`, hubId: 'hub_scn', status: 'idle' } });
});

const kinds = (v: string[]) => v.map((x) => x.split(':')[0]);
const expected: Record<Scenario, (r: Awaited<ReturnType<typeof runSosScenario>>['requests']) => void> = {
  'sos-drone-first': (r) => {
    expect(r[0].status).toBe('arrived');
    expect(r[0].events.indexOf('drone_arrived')).toBeLessThan(r[0].events.indexOf('rider_arrived'));
  },
  'sos-rider-first': (r) => { expect(r[0].events).toContain('rider_arrived'); expect(r[0].events).not.toContain('drone_arrived'); },
  'sos-weather-rider-only': (r) => { expect(kinds(r[0].vehicles)).toEqual(['rider']); expect(r[0].status).toBe('arrived'); },
  'sos-kite-hours': (r) => { expect(kinds(r[0].vehicles)).toEqual(['rider']); expect(r[0].status).toBe('arrived'); },
  'sos-drone-aborts': (r) => { expect(r[0].vehicles).toEqual(['drone:aborted', 'rider:arrived']); expect(r[0].events).toContain('drone_turned_back'); },
  'sos-nobody-answers': (r) => { expect(r[0].status).toBe('received'); expect(r[0].events).toContain('supervisor_needed'); },
  'sos-cannot-bring': (r) => expect(r[0]).toMatchObject({ status: 'cannot_deliver', reason: 'WEATHER_AND_NO_RIDER' }),
  'sos-two-requests': (r) => { expect(kinds(r[0].vehicles)).toEqual(['drone', 'rider']); expect(kinds(r[1].vehicles)).toEqual(['rider']); },
  'sos-hospital-cold-box': (r) => expect(r[0].status).toBe('closed'),
};

describe('S9-SIM-01 scenarios', () => {
  it.each(SOS_SCENARIOS)('%s ends in the expected state', async (name) => {
    const report = await runSosScenario(name);
    expect(report.label).toBe('simulated');
    expected[name](report.requests);
  }, 30_000);
});
