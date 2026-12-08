import { encodeHeartRateMeasurement } from './parse';
import type { Profile } from './zones';

/**
 * Simulated athletes for demo mode. Each one emits real 0x2A37 byte packets about once a
 * second, which go through the same parser as a physical strap. Everything that comes from
 * here is flagged as demo data by the app and in every export.
 */

export interface DemoAthlete {
  id: string;
  profile: Profile;
  restHr: number;
  maxHr: number;
  /** 0..1, how hard this person pushes relative to their max on work intervals. */
  effort: number;
  /** Seconds to close 63% of the gap to the target HR. */
  tauUp: number;
  tauDown: number;
  /** Seconds into the demo at which this athlete's strap drops briefly, or null. */
  dropAt: number | null;
}

export const DEMO_ROSTER: DemoAthlete[] = [
  { id: 'demo-1', profile: { name: 'Maya', age: 29, maxHrOverride: null, weightKg: 61, sex: 'female' }, restHr: 62, maxHr: 188, effort: 0.93, tauUp: 12, tauDown: 22, dropAt: null },
  { id: 'demo-2', profile: { name: 'Jordan', age: 41, maxHrOverride: 182, weightKg: 84, sex: 'male' }, restHr: 68, maxHr: 182, effort: 0.86, tauUp: 16, tauDown: 30, dropAt: 95 },
  { id: 'demo-3', profile: { name: 'Priya', age: 35, maxHrOverride: null, weightKg: 58, sex: 'female' }, restHr: 58, maxHr: 184, effort: 0.9, tauUp: 10, tauDown: 18, dropAt: null },
  { id: 'demo-4', profile: { name: 'Sam', age: 52, maxHrOverride: null, weightKg: 77, sex: 'unspecified' }, restHr: 70, maxHr: 172, effort: 0.8, tauUp: 18, tauDown: 34, dropAt: null },
  { id: 'demo-5', profile: { name: 'Leo', age: 24, maxHrOverride: 198, weightKg: 72, sex: 'male' }, restHr: 55, maxHr: 198, effort: 0.95, tauUp: 9, tauDown: 16, dropAt: null },
  { id: 'demo-6', profile: { name: 'Ana', age: 46, maxHrOverride: null, weightKg: 66, sex: 'female' }, restHr: 64, maxHr: 176, effort: 0.84, tauUp: 14, tauDown: 26, dropAt: null },
  { id: 'demo-7', profile: { name: 'Kenji', age: 33, maxHrOverride: null, weightKg: 70, sex: 'male' }, restHr: 60, maxHr: 185, effort: 0.88, tauUp: 12, tauDown: 22, dropAt: null },
  { id: 'demo-8', profile: { name: 'Rosa', age: 38, maxHrOverride: null, weightKg: 63, sex: 'female' }, restHr: 63, maxHr: 181, effort: 0.87, tauUp: 13, tauDown: 24, dropAt: null },
];

/** Seeded PRNG (mulberry32) so demo runs and e2e tests are repeatable. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Class intensity 0..1 at time t seconds: 2 min warm up, then 40 s work / 20 s rest,
 * repeating. Rest drops to 0.45 so recovery shows on the wall.
 */
export function classIntensity(t: number): number {
  if (t < 120) return 0.35 + (0.3 * t) / 120;
  const k = (t - 120) % 60;
  return k < 40 ? 1 : 0.45;
}

export interface DemoState {
  hr: number;
  energyKj: number;
}

/** Advance one simulated athlete by dt seconds and return the packet to emit. */
export function stepDemo(a: DemoAthlete, s: DemoState, t: number, dt: number, rand: () => number): Uint8Array {
  const reserve = a.maxHr - a.restHr;
  const target = a.restHr + reserve * classIntensity(t) * a.effort;
  const tau = target > s.hr ? a.tauUp : a.tauDown;
  s.hr += (target - s.hr) * (1 - Math.exp(-dt / tau));
  const noisy = Math.round(s.hr + (rand() - 0.5) * 3);
  const bpm = Math.max(40, Math.min(a.maxHr + 3, noisy));
  s.energyKj += (bpm / 60) * 0.07 * dt;
  const rrMs = 60000 / bpm;
  const rr = Math.round((rrMs * 1024) / 1000);
  return encodeHeartRateMeasurement({ bpm, contact: true, energyKj: Math.round(s.energyKj), rrIntervalsRaw: [rr] });
}

/** True while this demo athlete's strap is in its simulated dropout window. */
export function inDropout(a: DemoAthlete, t: number): boolean {
  return a.dropAt !== null && t >= a.dropAt && t < a.dropAt + 9;
}
