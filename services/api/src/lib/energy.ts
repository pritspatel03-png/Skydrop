// S7-BE-01: battery and range model. Constants mirror services/simulator/app/drone.py;
// change them together.
const CRUISE_W = 220;
const HOVER_W = 300;
const CLIMB_MPS = 3;
const ALT_M = 55;
const LOWER_S = 30;
export const CHARGE_PCT_PER_S = 80 / (45 * 60);

const TRIP_RESERVE_PCT = 20; // ticket S7-BE-01: left after the whole round trip
const PREFLIGHT_RESERVE_PCT = 25; // simulator refuses take-off below cruise need + this
const RETURN_PCT = 30; // simulator turns back below this before delivery

export interface Trip {
  oneWayM: number;
  payloadG: number;
  windMps: number;
  batteryWh: number;
  speedMps: number;
}

/** Lowest battery % at which a drone may be given this trip. Over 100 = never. */
export function requiredBatteryPct(t: Trip, reservePct = TRIP_RESERVE_PCT): number {
  const payload = 1 + 0.1 * (t.payloadG / 1000);
  const pct = (watts: number, seconds: number) => (watts * payload * seconds) / 3600 / t.batteryWh * 100;
  // Worst case: wind straight against one leg and behind the other.
  const wind = Math.max(0, Math.min(t.windMps, t.speedMps - 3));
  const climb = pct(CRUISE_W, ALT_M / CLIMB_MPS);
  const delivery = climb + pct(CRUISE_W, t.oneWayM / (t.speedMps - wind)) + pct(HOVER_W, LOWER_S);
  const total = delivery + pct(CRUISE_W, t.oneWayM / (t.speedMps + wind)) + climb;
  const simCruise = (CRUISE_W * ((2 * t.oneWayM) / t.speedMps)) / 3600 / t.batteryWh * 100;
  return Math.max(total + reservePct, simCruise + PREFLIGHT_RESERVE_PCT, delivery + RETURN_PCT);
}

export function secondsToCharge(currentPct: number, neededPct: number): number {
  return Math.max(0, Math.ceil((neededPct - currentPct) / CHARGE_PCT_PER_S));
}
