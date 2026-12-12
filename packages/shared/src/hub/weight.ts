// S3-UI-01 WeightField tolerance logic (mirrors the API's PACK_TOLERANCE_G).
export const PACK_TOLERANCE_G = 50;

export type WeightStatus = 'ok' | 'under' | 'over' | 'empty';

/** Compare a weighed value (grams) against the expected pack weight. */
export function weightStatus(expectedG: number, actualG: number | null, toleranceG = PACK_TOLERANCE_G): WeightStatus {
  if (actualG === null || Number.isNaN(actualG)) return 'empty';
  if (actualG < expectedG - toleranceG) return 'under';
  if (actualG > expectedG + toleranceG) return 'over';
  return 'ok';
}

export const kgToG = (kg: number): number => Math.round(kg * 1000);
export const gToKg = (g: number): number => Math.round(g / 10) / 100;
