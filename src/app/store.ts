import { color } from '../core/tokens';
import type { Profile } from '../core/hr/zones';
import type { SessionSummary } from '../core/summary';
import { isValidKey } from '../core/license';

/** All persistence is localStorage on this device. Nothing leaves the browser. */
const K = {
  roster: 'hrw.roster.v1',
  license: 'hrw.license.v1',
  brand: 'hrw.brand.v1',
  history: 'hrw.history.v1',
  intervals: 'hrw.intervals.v1',
};

function read<T>(key: string, fallback: T): T {
  try {
    const v = localStorage.getItem(key);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, v: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(v));
    return true;
  } catch {
    return false;
  }
}

export interface RosterEntry {
  profile: Profile;
  strapName: string;
  lastSeen: number;
}

export function getRoster(): Record<string, RosterEntry> {
  return read(K.roster, {});
}

export function saveRosterEntry(strapId: string, e: RosterEntry) {
  const r = getRoster();
  r[strapId] = e;
  write(K.roster, r);
}

export function getLicense(): string {
  return read(K.license, '');
}

export function setLicense(k: string) {
  write(K.license, k);
}

export function isPro(): boolean {
  return isValidKey(getLicense());
}

export interface Brand {
  gymName: string;
  accent: string;
  logo: string;
}

export const DEFAULT_BRAND: Brand = { gymName: '', accent: color.accent, logo: '' };

export function getBrand(): Brand {
  return { ...DEFAULT_BRAND, ...read<Partial<Brand>>(K.brand, {}) };
}

export function setBrand(b: Brand): boolean {
  return write(K.brand, b);
}

export function getHistory(): SessionSummary[] {
  return read(K.history, []);
}

export function addHistory(s: SessionSummary): boolean {
  const h = getHistory().filter((x) => x.id !== s.id);
  h.unshift(s);
  return write(K.history, h.slice(0, 100));
}

export function deleteHistory(id: string) {
  write(K.history, getHistory().filter((x) => x.id !== id));
}

export interface IntervalPlan {
  enabled: boolean;
  workSec: number;
  restSec: number;
  rounds: number;
  warmupSec: number;
}

export const DEFAULT_INTERVALS: IntervalPlan = { enabled: false, workSec: 40, restSec: 20, rounds: 10, warmupSec: 120 };

export function getIntervals(): IntervalPlan {
  return { ...DEFAULT_INTERVALS, ...read<Partial<IntervalPlan>>(K.intervals, {}) };
}

export function setIntervals(p: IntervalPlan) {
  write(K.intervals, p);
}
