/**
 * Toggle a city-wide service hold for demos (SERVICE_ON_HOLD on /hub loaded).
 *   npm run demo:hold -- on     # put deliveries on hold
 *   npm run demo:hold -- off    # resume
 */
import '../src/lib/config.js'; // loads .env (DATABASE_URL) as a side effect
import { prisma } from '../src/lib/prisma.js';

const HOLD_ID = 'hld_demo_city';

async function main() {
  const arg = (process.argv[2] ?? '').toLowerCase();
  if (arg !== 'on' && arg !== 'off') {
    console.error('usage: npm run demo:hold -- on|off');
    process.exit(1);
  }
  if (arg === 'on') {
    await prisma.hold.upsert({
      where: { id: HOLD_ID },
      update: { active: true, startsAt: new Date(), endsAt: null },
      create: { id: HOLD_ID, type: 'manual', scope: 'city', reason: 'demo hold', startsAt: new Date(), active: true, createdBy: 'demo' },
    });
    console.log('service hold ON (city). Loading a drone now returns 503 SERVICE_ON_HOLD.');
  } else {
    await prisma.hold.updateMany({ where: { id: HOLD_ID }, data: { active: false, endsAt: new Date() } });
    console.log('service hold OFF.');
  }
  await prisma.$disconnect();
}
main().catch((e) => { console.error(e); process.exit(1); });
