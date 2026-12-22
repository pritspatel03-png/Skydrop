// S9-DA-01: synthetic data for SOS and rentals. Pure and seeded: the same seed gives the same data.
// Every person, hospital and rate here is invented. The fixed demo records are never randomised.

export const RENTAL_ITEMS = [
  { id: 'bp', name: 'BP monitor', category: 'health', dayPaise: 4000, weekPaise: 15000, depositPaise: 80000, weightG: 450, maxSideMm: 180, lithium: false, cleaningDays: 1, walkingAid: false, parts: ['Monitor', 'Cuff', 'Batteries', 'Pouch'], about: 'Upper-arm blood pressure monitor.', cleaning: 'Cuff and body wiped with disinfectant after every rental.' },
  { id: 'crutches', name: 'Crutches', category: 'health', dayPaise: 5000, weekPaise: 20000, depositPaise: 80000, weightG: 1800, maxSideMm: 1150, lithium: false, cleaningDays: 1, walkingAid: true, parts: ['Left crutch', 'Right crutch', 'Two rubber tips'], about: 'Adjustable elbow crutches, one pair.', cleaning: 'Wiped, and tips and locks checked by a trained person.' },
  { id: 'calculator', name: 'Scientific calculator', category: 'study', dayPaise: 2000, weekPaise: 8000, depositPaise: 50000, weightG: 200, maxSideMm: 170, lithium: false, cleaningDays: 1, walkingAid: false, parts: ['Calculator', 'Cover'], about: 'For exams and coursework.', cleaning: 'Wiped and tested.' },
  { id: 'projector', name: 'Mini projector', category: 'events', dayPaise: 30000, weekPaise: 120000, depositPaise: 400000, weightG: 900, maxSideMm: 190, lithium: true, cleaningDays: 1, walkingAid: false, parts: ['Projector', 'Remote', 'Power adapter', 'HDMI cable', 'Lens cap'], about: 'Small HD projector with speaker.', cleaning: 'Lens and body cleaned, tested with a picture.' },
  { id: 'toolkit', name: 'Hand-tool kit', category: 'tools', dayPaise: 5000, weekPaise: 20000, depositPaise: 80000, weightG: 2600, maxSideMm: 340, lithium: false, cleaningDays: 1, walkingAid: false, parts: ['Hammer', 'Screwdrivers', 'Pliers', 'Spanner', 'Tape measure', 'Case'], about: 'Everyday hand tools in a case.', cleaning: 'Wiped and counted.' },
  { id: 'tent2', name: 'Two-person tent', category: 'events', dayPaise: 10000, weekPaise: 45000, depositPaise: 180000, weightG: 2800, maxSideMm: 480, lithium: false, cleaningDays: 1, walkingAid: false, parts: ['Tent', 'Fly sheet', 'Poles', 'Pegs', 'Bag'], about: 'Dome tent for two.', cleaning: 'Aired, brushed and checked for tears.' },
];
const PREFIX: Record<string, string> = { bp: 'BP', crutches: 'CR', calculator: 'CA', projector: 'PJ', toolkit: 'TK', tent2: 'TN' };
const PER_HUB: Record<string, number> = { bp: 4, crutches: 4, calculator: 3, projector: 3, toolkit: 3, tent2: 3 };
/** Invented rates, not industry numbers. */
export const RATES = { late: 0.12, damage: 0.04, lost: 0.01, cancelled: 0.05, extended: 0.1, missedByUs: 0.03, riderSwap: 0.05 };

export const HOSPITALS = [
  { id: 'org_riverside', name: 'Riverside Hospital', status: 'verified', sites: [['Riverside Hospital, blood bank', 23.0362, 72.5611], ['Riverside Hospital, lab', 23.0368, 72.5605]] },
  { id: 'org_lakeview', name: 'Lakeview Hospital', status: 'verified', sites: [['Lakeview Hospital, operating theatre 2', 23.0447, 72.5662], ['Lakeview Hospital, emergency door', 23.0444, 72.5659], ['Lakeview Hospital, stores', 23.0449, 72.5668]] },
  { id: 'org_hillcrest', name: 'Hillcrest Clinic', status: 'pending', sites: [['Hillcrest Clinic, front desk', 23.0301, 72.5122], ['Hillcrest Clinic, lab', 23.0305, 72.5128]] },
  { id: 'org_sunfield', name: 'Sunfield Nursing Home', status: 'suspended', sites: [['Sunfield, ward A', 22.9962, 72.6012], ['Sunfield, ward B', 22.9965, 72.6018], ['Sunfield, stores', 22.9968, 72.6011], ['Sunfield, gate', 22.9959, 72.6008]] },
] as const;

export interface Hub { id: string; lat: number; lng: number }
export interface GenBooking {
  id: string; itemId: string; assetTag: string; hubId: string; from: string; to: string; status: string; days: number;
  rentPaise: number; depositPaise: number; paidPaise: number; lateDays: number; lateFeePaise: number; damagePaise: number;
  refundedPaise: number; extended: boolean; missedByUs: boolean; riderForWeather: boolean;
}

export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const DAY = 86400_000;
export const plus = (date: string, n: number) => new Date(Date.parse(date + 'T00:00:00Z') + n * DAY).toISOString().slice(0, 10);
const diff = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / DAY);

export interface PriceFn { (days: number, item: (typeof RENTAL_ITEMS)[number]): number }

export function units(hubs: Hub[]) {
  const next: Record<string, number> = {};
  return hubs.flatMap((hub) => RENTAL_ITEMS.flatMap((item) => Array.from({ length: PER_HUB[item.id] }, () => {
    next[item.id] = (next[item.id] ?? 0) + 1;
    return { tag: `${PREFIX[item.id]}-${String(next[item.id]).padStart(2, '0')}`, itemId: item.id, hubId: hub.id };
  })));
}

/** Six months of bookings, built unit by unit so two can never overlap. */
export function bookings(hubs: Hub[], end: string, rentFor: PriceFn, seed = 9): GenBooking[] {
  const rnd = mulberry32(seed);
  const int = (a: number, b: number) => a + Math.floor(rnd() * (b - a + 1));
  const out: GenBooking[] = [];
  let n = 1000;
  for (const unit of units(hubs)) {
    const item = RENTAL_ITEMS.find((i) => i.id === unit.itemId)!;
    let from = plus(end, -182 + int(0, 10));
    for (;;) {
      let days = int(1, int(3, 28));
      const extended = rnd() < RATES.extended;
      if (extended) days = Math.min(28, days + int(1, 4));
      const late = rnd() < RATES.late ? int(1, 5) : 0;
      const to = plus(from, days);
      // Clear of the next booking: late days plus cleaning.
      const free = plus(to, late + item.cleaningDays + 1);
      if (diff(free, end) <= 0) break;
      const cancelled = rnd() < RATES.cancelled;
      const lost = !cancelled && rnd() < RATES.lost;
      const rent = rentFor(days, item);
      const paid = rent + 5800 + item.depositPaise;
      const lateFee = cancelled ? 0 : Math.min(late * item.dayPaise, item.depositPaise);
      const damage = !cancelled && !lost && rnd() < RATES.damage
        ? Math.min(int(1, 10) * 5000, item.depositPaise - lateFee) : 0;
      const keep = lost ? item.depositPaise : Math.min(item.depositPaise, lateFee + damage);
      out.push({
        id: `RN-${++n}`, itemId: item.id, assetTag: unit.tag, hubId: unit.hubId, from, to, days,
        status: cancelled ? 'cancelled' : 'closed', rentPaise: rent, depositPaise: item.depositPaise, paidPaise: paid,
        lateDays: cancelled ? 0 : late, lateFeePaise: lateFee, damagePaise: damage,
        refundedPaise: cancelled ? paid : item.depositPaise - keep, extended,
        missedByUs: rnd() < RATES.missedByUs, riderForWeather: rnd() < RATES.riderSwap,
      });
      from = plus(free, int(0, 14));
    }
  }
  return out;
}

export interface GenSos {
  id: string; kind: 'public' | 'hospital'; itemId: string; hubId: string; lat: number; lng: number; phone: string;
  callChoice: 'called' | 'someone_calling' | 'cannot_call' | null; status: string; reason: string | null;
  sentAt: string; duplicateTaps: number; unanswered: boolean;
}

/** 200 simulated requests: every call choice and outcome, duplicates, holds, unanswered ones. */
export function sosHistory(hubs: Hub[], end: string, seed = 9): GenSos[] {
  const rnd = mulberry32(seed + 1);
  const pick = <T>(list: readonly T[]) => list[Math.floor(rnd() * list.length)];
  const outcomes = [
    ['closed', null], ['closed', null], ['closed', null], ['closed', null], ['cancelled', null],
    ['cannot_deliver', 'NO_VEHICLE'], ['cannot_deliver', 'WEATHER_AND_NO_RIDER'], ['cannot_deliver', 'NO_KIT'], ['cannot_deliver', 'OUT_OF_AREA'],
  ] as const;
  return Array.from({ length: 200 }, (_, i) => {
    const hub = pick(hubs);
    const hospital = rnd() < 0.1;
    const [status, reason] = outcomes[i % outcomes.length];
    return {
      id: `SOS-${String(101 + i).padStart(4, '0')}`, kind: hospital ? 'hospital' : 'public',
      itemId: hospital ? pick(['red_cells', 'samples', 'sterile_supplies']) : pick(['aed', 'first_aid_kit', 'foil_blanket', 'face_shield']),
      hubId: hub.id, lat: hub.lat + (rnd() - 0.5) * 0.02, lng: hub.lng + (rnd() - 0.5) * 0.02,
      phone: `+9198000${String(10000 + i)}`, callChoice: hospital ? null : pick(['called', 'someone_calling', 'cannot_call'] as const),
      status, reason, sentAt: new Date(Date.parse(end + 'T00:00:00Z') - Math.floor(rnd() * 180 * DAY)).toISOString(),
      duplicateTaps: rnd() < 0.08 ? 3 : 0, unanswered: rnd() < 0.05,
    };
  });
}

/** Records every screen and visual test uses. Today is Sat 20 Feb 2027. */
export const DEMO_TODAY = '2027-02-20';
export const FIXED_BOOKINGS = [
  { id: 'RN-0101', userId: 'usr_demo_meena', itemId: 'bp', assetTag: 'BP-01', from: '2027-02-10', to: '2027-02-17', status: 'closed', paid: 100800, refunded: 80000 },
  { id: 'RN-0108', userId: 'usr_demo_arjun', itemId: 'projector', assetTag: 'PJ-02', from: '2027-02-15', to: '2027-02-17', status: 'damage_review', paid: 465800, refunded: 0 },
  { id: 'RN-0112', userId: 'usr_demo_riya', itemId: 'crutches', assetTag: 'CR-07', from: '2027-02-09', to: '2027-02-20', status: 'picked_up', paid: 120800, refunded: 0 },
  { id: 'RN-0115', userId: 'usr_demo_meena', itemId: 'crutches', assetTag: 'CR-01', from: '2027-02-16', to: '2027-02-23', status: 'in_use', paid: 105800, refunded: 0 },
];
