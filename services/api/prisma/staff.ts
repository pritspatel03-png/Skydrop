/**
 * GOLIVE-4: manage real staff accounts (staging/prod).
 *   npm run staff:add -- --phone +91XXXXXXXXXX --role admin|dispatcher|hub_staff [--hub hub_01] [--name "Asha"] [--pharmacist]
 *   npm run staff:list
 *   npm run staff:remove -- --phone +91XXXXXXXXXX
 * Runs against DATABASE_URL from the shell (.env locally, or the VM env).
 */
import { config as loadEnv } from 'dotenv';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PrismaClient, type Role } from '@prisma/client';
import { parsePhoneNumberFromString } from 'libphonenumber-js';
import { newId } from '../src/lib/ids.js';
import { maskPhone } from '../src/lib/mask.js';

const here = dirname(fileURLToPath(import.meta.url));
loadEnv({ path: resolve(here, '../../../.env') });
const prisma = new PrismaClient();

const ROLES = ['admin', 'dispatcher', 'hub_staff'] as const satisfies readonly Role[];

const flag = (name: string): string | undefined => {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : undefined;
};
const has = (name: string) => process.argv.includes(`--${name}`);
const fail = (m: string): never => {
  console.error(`ERR: ${m}`);
  process.exit(1);
};
const validPhone = (raw?: string): string => {
  const p = raw ? parsePhoneNumberFromString(raw) : null;
  if (!p || !p.isValid()) return fail('need a valid E.164 --phone, e.g. +919812345678');
  return p.number;
};

async function main() {
  const cmd = process.argv[2];
  if (cmd === 'add') {
    const phone = validPhone(flag('phone'));
    const role = flag('role') as Role | undefined;
    if (!role || !(ROLES as readonly string[]).includes(role)) fail('--role must be admin|dispatcher|hub_staff');
    const hubId = flag('hub') ?? null;
    if (role === 'hub_staff' && !hubId) fail('--hub is required for hub_staff');
    const name = flag('name') ?? role!;
    const isPharmacist = has('pharmacist');
    const user = await prisma.user.upsert({
      where: { phone },
      create: { id: newId('usr'), phone, name, role: role!, hubId, isPharmacist },
      update: { name, role: role!, hubId, isPharmacist },
    });
    console.log(`ok: ${user.role} ${maskPhone(phone)}${hubId ? ` @ ${hubId}` : ''}${isPharmacist ? ' (pharmacist)' : ''}`);
  } else if (cmd === 'list') {
    const staff = await prisma.user.findMany({ where: { role: { in: ROLES as unknown as Role[] } }, orderBy: [{ role: 'asc' }] });
    for (const u of staff) {
      console.log(`${u.role.padEnd(11)} ${maskPhone(u.phone)}  hub=${u.hubId ?? '-'}  ${u.isPharmacist ? 'pharmacist' : ''}  ${u.name}`);
    }
    console.log(`${staff.length} staff`);
  } else if (cmd === 'remove') {
    const phone = validPhone(flag('phone'));
    const del = await prisma.user.deleteMany({ where: { phone, role: { in: ROLES as unknown as Role[] } } });
    console.log(del.count ? `removed ${maskPhone(phone)}` : 'no matching staff');
  } else {
    fail('usage: staff add|list|remove (see the header)');
  }
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
