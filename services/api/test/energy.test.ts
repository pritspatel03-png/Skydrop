import { describe, expect, it } from 'vitest';
import { requiredBatteryPct, secondsToCharge } from '../src/lib/energy.js';

const trip = { oneWayM: 5000, payloadG: 500, windMps: 3, batteryWh: 300, speedMps: 15 };

describe('S7-BE-01 battery model', () => {
  it('does not give a drone at 35% a 10 km round trip', () => expect(requiredBatteryPct(trip)).toBeGreaterThan(35));
  it('needs more for a longer, heavier or windier trip', () => {
    const base = requiredBatteryPct(trip);
    for (const harder of [{ oneWayM: 6000 }, { payloadG: 2000 }, { windMps: 9 }]) {
      expect(requiredBatteryPct({ ...trip, ...harder })).toBeGreaterThan(base);
    }
  });
  it('waits only while short of charge', () => {
    expect(secondsToCharge(80, 60)).toBe(0);
    expect(secondsToCharge(20, 60)).toBeGreaterThan(0);
  });
});
