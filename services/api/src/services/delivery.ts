import type { DeliveryMode, EtaSource, RiderVehicle } from '@prisma/client';

type Hours = { isActive: boolean; openingTime: Date; closingTime: Date };
const minutes = (d: Date) => d.getUTCHours()*60 + d.getUTCMinutes();

export function hubOpen(hub: Hours, now: Date, demo = false) {
  const start = minutes(hub.openingTime);
  const end = minutes(hub.closingTime);
  // Ahmedabad business hours are in IST. PostgreSQL TIME is represented as UTC by Prisma.
  const time = (minutes(now) + 330) % 1440;
  return hub.isActive && (demo || start === end ||
    (start < end ? time >= start && time < end : time >= start || time < end));
}

type Candidate = {
  mode: DeliveryMode; source: EtaSource; eta_p50_min: number; eta_range_min: number[];
};

export function chooseDelivery(input: {
  drone: number; spread: number; bike: number; bikeRange: number[]; bikeSource: EtaSource;
  distance: number; aircraft: number; vehicles: RiderVehicle[]; held: boolean;
}) {
  const { drone, spread, bike, bikeRange, bikeSource, distance, aircraft, vehicles, held } = input;
  const air: Candidate = { mode: 'drone', source: 'fallback', eta_p50_min: drone,
    eta_range_min: [drone-spread, drone+spread] };
  const options: Candidate[] = [];
  if (!held && aircraft) options.push(air);
  if (vehicles.some(v => v === 'bike' || v === 'ev_scooter')) {
    options.push({ mode: 'bike', source: bikeSource, eta_p50_min: bike, eta_range_min: bikeRange });
  }
  const walk = Math.ceil(distance / 75) + 4;
  if (vehicles.includes('walker')) options.push({ mode: 'walk', source: 'fallback',
    eta_p50_min: walk, eta_range_min: [Math.floor(walk*.75), Math.ceil(walk*1.25)] });
  options.sort((a,b) => a.eta_range_min[1] - b.eta_range_min[1]);
  // Preserve the existing drone queue for hubs without an idle vehicle.
  return { ...(options[0] ?? air), alternatives: options.slice(1), queued: !options.length };
}
