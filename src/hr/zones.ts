/**
 * Heart rate zone and calorie math. Pure functions, no DOM.
 *
 * Zones follow the common 5 zone model on % of max heart rate:
 *   Z1 50-59%  warm up
 *   Z2 60-69%  easy
 *   Z3 70-79%  aerobic
 *   Z4 80-89%  threshold
 *   Z5 90%+    max
 * Below 50% is zone 0, shown as "resting".
 */

export type Sex = 'female' | 'male' | 'unspecified';

export interface Profile {
  name: string;
  age: number | null;
  /** Measured max HR overrides the age estimate when set. */
  maxHrOverride: number | null;
  weightKg: number | null;
  sex: Sex;
}

export const DEFAULT_MAX_HR = 190;
export const ZONE_LOWER_BOUNDS = [0, 50, 60, 70, 80, 90] as const;
export const ZONE_NAMES = ['Resting', 'Warm up', 'Easy', 'Aerobic', 'Threshold', 'Max'] as const;
/** Bar and legend colors. */
export const ZONE_COLORS = ['#3b4252', '#6b7a8f', '#2f80ed', '#27ae60', '#f2994a', '#eb3b3b'] as const;
/** Darker tile backgrounds, each at least 4.5:1 against white text. */
export const ZONE_TILE_COLORS = ['#3b4252', '#5b6779', '#2a6fd1', '#1d7a43', '#b8560f', '#d32f2f'] as const;

/** Tanaka et al. 2001: 208 - 0.7 * age. Closer to measured values than 220 - age across adults. */
export function estimateMaxHr(age: number | null): number {
  if (age === null || !Number.isFinite(age) || age <= 0) return DEFAULT_MAX_HR;
  return Math.round(208 - 0.7 * age);
}

export function maxHrFor(p: Pick<Profile, 'age' | 'maxHrOverride'>): number {
  if (p.maxHrOverride && p.maxHrOverride >= 100 && p.maxHrOverride <= 240) return p.maxHrOverride;
  return estimateMaxHr(p.age);
}

export function percentOfMax(bpm: number, maxHr: number): number {
  if (maxHr <= 0) return 0;
  // Floor, not round, so the number on the tile never disagrees with the zone (89.6% stays 89, zone 4).
  return Math.floor((bpm / maxHr) * 100);
}

/** Zone index 0..5 for a given % of max. Boundaries are inclusive at the lower end. */
export function zoneForPercent(pct: number): number {
  for (let z = ZONE_LOWER_BOUNDS.length - 1; z >= 1; z--) {
    if (pct >= ZONE_LOWER_BOUNDS[z]) return z;
  }
  return 0;
}

export function zoneFor(bpm: number, maxHr: number): number {
  return zoneForPercent((bpm / maxHr) * 100);
}

/**
 * Energy expenditure in kcal per minute from heart rate, Keytel et al. 2005
 * (J Sports Sci 23:289). Needs age and weight; uses the average of the male and
 * female equations when sex is unspecified. Returns 0 below zone 1, because the
 * equation was fitted on exercise data and overestimates at rest.
 * Falls back to age 35 and 70 kg when unknown, and the UI marks those numbers as rough.
 */
export function kcalPerMinute(bpm: number, p: Pick<Profile, 'age' | 'weightKg' | 'sex' | 'maxHrOverride'>): number {
  const maxHr = maxHrFor(p);
  if (zoneFor(bpm, maxHr) < 1) return 0;
  const age = p.age ?? 35;
  const w = p.weightKg ?? 70;
  const male = (-55.0969 + 0.6309 * bpm + 0.1988 * w + 0.2017 * age) / 4.184;
  const female = (-20.4022 + 0.4472 * bpm - 0.1263 * w + 0.074 * age) / 4.184;
  const v = p.sex === 'male' ? male : p.sex === 'female' ? female : (male + female) / 2;
  return Math.max(0, v);
}

export function calorieInputsComplete(p: Pick<Profile, 'age' | 'weightKg' | 'sex'>): boolean {
  return p.age !== null && p.weightKg !== null && p.sex !== 'unspecified';
}
