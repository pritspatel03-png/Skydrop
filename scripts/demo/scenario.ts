/**
 * S5-DATA-00: demo scenario registry for the pitch (SYNTHETIC-DATA.md section 6).
 *
 *   npm run demo:scenario -- prescription-to-cart
 *   npm run demo:scenario -- monsoon-hold | eta-honesty | override
 *
 * This file only DEFINES the four scenarios (the steps each one walks through).
 * Later Sprint 5 tickets wire up the executable actions by attaching a `run`
 * function to a scenario (e.g. S5-AUTO-00 adds `override`). With no `run` yet,
 * the CLI prints the scenario plan so the team can follow it manually.
 */
export interface Scenario {
  id: string;
  title: string;
  steps: string[];
  run?: () => Promise<void>;
}

export const SCENARIOS: Record<string, Scenario> = {
  'prescription-to-cart': {
    id: 'prescription-to-cart',
    title: 'Prescription photo -> AI read -> pharmacist approve -> generic saves -> pay',
    steps: [
      'Customer uploads a sample prescription (data/prescriptions/images/*.jpg)',
      'AI reads it (OCR + medicine match); one line is low-confidence',
      'It waits in the pharmacist queue on the hub tablet',
      'Pharmacist fixes the low-confidence line and approves',
      'A Jan Aushadhi generic offer appears and is accepted (saves ~78%)',
      'Customer pays with Stripe test card 4242 4242 4242 4242',
    ],
  },
  'monsoon-hold': {
    id: 'monsoon-hold',
    title: 'Wind rises -> automatic city hold -> drones return -> bikes take over',
    steps: [
      'Wind/gusts rise over the limit (scripts/demo/weather.ts --wind 12 --gust 18)',
      'An automatic go/no-go city hold starts (S5-BE-01)',
      'In-flight drones finish or return to hub on their own (AUTONOMY.md)',
      'The customer safety banner shows; new orders route to bikes',
      'The hold clears after 20 calm minutes (sped up in demo mode)',
    ],
    async run() {
      // Raise the wind via the dev override; the API's weather poll opens the hold.
      const { mkdirSync, writeFileSync } = await import('node:fs');
      const { dirname, resolve } = await import('node:path');
      const { fileURLToPath } = await import('node:url');
      const file = resolve(dirname(fileURLToPath(import.meta.url)), '../../data/raw/weather/override.json');
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, JSON.stringify({ wind_speed_ms: 12, wind_gusts_ms: 18, precipitation_mm: 3 }, null, 2));
      console.log('wind raised (gust 18 m/s). The API weather poll opens a city hold within a cycle; ' +
        'in-flight drones return >16 m/s, new take-offs pause, customers see the banner. ' +
        'Run `npm run demo:weather -- --clear` to calm it (clears after 20 min below thresholds).');
    },
  },
  'eta-honesty': {
    id: 'eta-honesty',
    title: 'Live delivery-time range vs the simple average',
    steps: [
      'Place ~2 hours of orders with a headwind spike',
      'The customer sees the time range (e.g. 17-26 min) update live',
      'The dashboard accuracy page shows promised vs actual, beating the baseline',
    ],
  },
  override: {
    id: 'override',
    title: 'Drone loses link -> returns on its own -> supervisor reassigns next order',
    steps: [
      'One drone loses its link (simulated)',
      'After 60 s it returns to hub autonomously (AUTONOMY.md failsafe)',
      'Its order moves to a bike; the supervisor reassigns the next order',
    ],
    async run() {
      // Inject a link-loss fault on the simulator; the failsafe does the rest.
      const url = process.env.SIM_SERVICE_URL ?? 'http://localhost:8200';
      const token = process.env.SIM_SERVICE_TOKEN ?? '';
      const drone = process.argv[3] ?? 'drn_demo_1';
      const res = await fetch(`${url}/sim/v1/drones/${drone}/fault`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Service-Token': token },
        body: JSON.stringify({ link: false }),
      }).catch((e) => { throw new Error(`simulator unreachable at ${url}: ${e.message}`); });
      if (!res.ok) throw new Error(`fault inject failed: ${res.status} ${await res.text()}`);
      console.log(`link loss injected on ${drone}. It keeps flying for 60 s, then returns to hub ` +
        `on its own (LOST_LINK failsafe, logged actor=system). Reassign its next order from the ` +
        `dashboard dispatch actions (S5-FE-06).`);
    },
  },
  'battery-wait': {
    id: 'battery-wait',
    title: 'Order waits for a charging drone, then takes off on its own',
    steps: [
      'Sets Navrangpura drones to 5% and 21% battery (simulated)',
      'Place a drone order from a Navrangpura drop point and accept it',
      'It waits with NO_DRONE_WITH_ENOUGH_BATTERY; the ETA includes the wait',
      'Drone 2 charges at about 1.8% a minute, then the order flies by itself',
    ],
    run: async () => {
      // Needs DATABASE_URL, like the seed script.
      const { PrismaClient } = await import('@prisma/client');
      const db = new PrismaClient();
      const n = await db.$executeRawUnsafe(
        `UPDATE drones SET "batteryPct" = CASE id WHEN 'drn_002' THEN 21 ELSE 5 END,
           "lastSeenAt" = NULL, "updatedAt" = now()
         WHERE "hubId" = 'hub_navrangpura' AND status = 'idle'`);
      await db.$disconnect();
      console.log(`${n} Navrangpura drones set to low battery. Now place and accept an order.`);
    },
  },
};

// S9-SIM-01: SOS scenarios against your local database (simulated data).
for (const id of ['sos-drone-first', 'sos-rider-first', 'sos-weather-rider-only', 'sos-kite-hours', 'sos-drone-aborts',
  'sos-nobody-answers', 'sos-cannot-bring', 'sos-two-requests', 'sos-hospital-cold-box'] as const) {
  SCENARIOS[id] = {
    id,
    title: id.replace('sos-', 'SOS: ').replace(/-/g, ' ') + ' (simulated)',
    steps: ['Resets the SOS tables and one hub, then runs the request with a fake clock and simulated telemetry'],
    async run() {
      process.env.SOS_REQUESTS_ENABLED = 'true';
      process.env.DEMO_MODE = 'true';
      const { setSosDriver } = await import('../../services/api/src/services/sos.js');
      setSosDriver({ startFlight: async () => {}, command: async () => {} });
      const { runSosScenario } = await import('../../services/api/src/services/sosScenarios.js');
      console.log(JSON.stringify(await runSosScenario(id), null, 2));
      process.exit(0);
    },
  };
}

async function main(): Promise<void> {
  const name = process.argv[2];
  const s = name && SCENARIOS[name];
  if (!s) {
    console.error(`unknown scenario "${name ?? ''}". choose one of:\n  ` +
      Object.keys(SCENARIOS).join('\n  '));
    process.exit(1);
  }
  console.log(`\n${s.title}\n${'-'.repeat(s.title.length)}`);
  s.steps.forEach((step, i) => console.log(`  ${i + 1}. ${step}`));
  if (s.run) {
    console.log('\nrunning...');
    await s.run();
  } else {
    console.log('\n(steps not yet wired to live actions — a later Sprint 5 ticket attaches run())');
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
