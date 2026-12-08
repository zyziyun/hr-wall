import { kcalPerMinute, maxHrFor, zoneFor, type Profile } from './zones';

/** Gaps longer than this are not counted, so a dropped strap does not earn zone minutes. */
export const MAX_SAMPLE_GAP_MS = 5000;

export interface AthleteStats {
  /** Seconds spent in each zone 0..5 while the session clock was running. */
  zoneSeconds: number[];
  kcal: number;
  peakBpm: number;
  /** Time weighted sum, divided by countedSeconds for the average. */
  bpmSecondsSum: number;
  countedSeconds: number;
}

export function emptyStats(): AthleteStats {
  return { zoneSeconds: [0, 0, 0, 0, 0, 0], kcal: 0, peakBpm: 0, bpmSecondsSum: 0, countedSeconds: 0 };
}

/**
 * Accumulates one athlete's session. Each interval between two samples is credited to
 * the earlier sample's zone. Intervals while paused or longer than MAX_SAMPLE_GAP_MS are dropped.
 */
export class Accumulator {
  stats: AthleteStats = emptyStats();
  private lastBpm: number | null = null;
  private lastT: number | null = null;

  constructor(private profile: () => Profile) {}

  /** Record a sample. `running` is whether the session clock is running at time t. */
  add(bpm: number, t: number, running: boolean): void {
    if (this.lastBpm !== null && this.lastT !== null && running) {
      const dt = t - this.lastT;
      if (dt > 0 && dt <= MAX_SAMPLE_GAP_MS) this.credit(this.lastBpm, dt / 1000);
    }
    if (running && bpm > this.stats.peakBpm) this.stats.peakBpm = bpm;
    this.lastBpm = bpm;
    this.lastT = t;
  }

  /** Forget the last sample, for example on disconnect, so the gap is never credited. */
  breakChain(): void {
    this.lastBpm = null;
    this.lastT = null;
  }

  reset(): void {
    this.stats = emptyStats();
    this.breakChain();
  }

  private credit(bpm: number, seconds: number) {
    const p = this.profile();
    const z = zoneFor(bpm, maxHrFor(p));
    this.stats.zoneSeconds[z] += seconds;
    this.stats.kcal += (kcalPerMinute(bpm, p) * seconds) / 60;
    this.stats.bpmSecondsSum += bpm * seconds;
    this.stats.countedSeconds += seconds;
  }
}

export function averageBpm(s: AthleteStats): number | null {
  return s.countedSeconds > 0 ? Math.round(s.bpmSecondsSum / s.countedSeconds) : null;
}

/** Minutes in zones 3, 4 and 5 combined, the "effort minutes" coaches tend to quote. */
export function effortMinutes(s: AthleteStats): number {
  return (s.zoneSeconds[3] + s.zoneSeconds[4] + s.zoneSeconds[5]) / 60;
}

export function formatDuration(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const mm = h > 0 ? String(m).padStart(2, '0') : String(m);
  return (h > 0 ? `${h}:` : '') + `${mm}:${String(sec).padStart(2, '0')}`;
}
