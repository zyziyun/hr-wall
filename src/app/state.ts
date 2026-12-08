import { CONFIG } from '../core/config';
import { now } from '../core/clock';
import type { LinkStatus, Strap } from './ble';
import type { DemoAthlete, DemoState } from '../core/hr/demo';
import type { Accumulator } from '../core/hr/session';
import type { Profile } from '../core/hr/zones';
import * as store from './store';
import type { AthleteSummary, SessionSummary } from '../core/summary';

export type Source =
  | { kind: 'ble'; strap: Strap }
  | { kind: 'demo'; demo: DemoAthlete; state: DemoState };

export interface TileEls {
  root: HTMLElement;
  avatar: HTMLElement;
  name: HTMLElement;
  status: HTMLElement;
  battery: HTMLElement;
  bpm: HTMLElement;
  pct: HTMLElement;
  zone: HTMLElement;
  effort: HTMLElement;
  kcal: HTMLElement;
  zmins: HTMLElement[];
  alert: HTMLElement;
  editLabel: HTMLElement;
  labelKey: string;
  fitKey: string;
}

export interface Athlete {
  id: string;
  strapName: string;
  profile: Profile;
  source: Source;
  acc: Accumulator;
  last: { bpm: number; t: number; contact: boolean | null } | null;
  status: LinkStatus;
  battery: number | null;
  el: TileEls;
}

export type SessionState = 'idle' | 'running' | 'paused';

export const params = new URLSearchParams(location.search);
export const athletes: Athlete[] = [];
export const session = { state: 'idle' as SessionState, startedAt: 0, elapsedBefore: 0, resumedAt: 0 };

/** Mutable app flags shared across modules. */
export const app = {
  demoMode: false,
  lastSummary: null as SessionSummary | null,
  /** Athletes removed while a session was running. They still appear in the summary. */
  departed: [] as AthleteSummary[],
  /** Order lanes by effort minutes instead of pairing order. */
  ranked: false,
};

/** Without a packet for this long, a tile shows "No signal" instead of a frozen number. */
export const STALE_MS = 5000;

export function elapsedMs() {
  return session.elapsedBefore + (session.state === 'running' ? now() - session.resumedAt : 0);
}

export function limit() {
  return store.isPro() ? Infinity : CONFIG.FREE_ATHLETE_LIMIT;
}
