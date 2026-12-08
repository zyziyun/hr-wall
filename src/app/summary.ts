import { averageBpm, effortMinutes, type AthleteStats } from '../hr/session';
import { calorieInputsComplete, ZONE_NAMES, type Profile } from '../hr/zones';

export interface AthleteSummary {
  name: string;
  strap: string;
  maxHr: number;
  avgBpm: number | null;
  peakBpm: number;
  zoneMinutes: number[];
  effortMinutes: number;
  kcal: number;
  kcalRough: boolean;
  /** Removed from the wall before the session ended. Their numbers cover the time they were on. */
  leftEarly?: boolean;
}

export interface SessionSummary {
  id: string;
  startedAt: number;
  durationSec: number;
  demo: boolean;
  gymName: string;
  athletes: AthleteSummary[];
}

export function summarizeAthlete(profile: Profile, strap: string, maxHr: number, s: AthleteStats): AthleteSummary {
  return {
    name: profile.name,
    strap,
    maxHr,
    avgBpm: averageBpm(s),
    peakBpm: s.peakBpm,
    zoneMinutes: s.zoneSeconds.map((x) => x / 60),
    effortMinutes: effortMinutes(s),
    kcal: s.kcal,
    kcalRough: !calorieInputsComplete(profile),
  };
}

function cell(v: string | number | null): string {
  if (v === null) return '';
  const s = String(v);
  // Quote when needed, and neutralize spreadsheet formula injection from athlete names.
  const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

export function sessionCsv(s: SessionSummary): string {
  const source = s.demo ? 'DEMO (simulated athletes, not real measurements)' : 'Bluetooth heart rate strap';
  const head = [
    'session_start', 'duration_min', 'data_source', 'athlete', 'strap', 'max_hr_used', 'avg_bpm', 'peak_bpm',
    ...ZONE_NAMES.map((n, i) => `z${i}_${n.toLowerCase().replace(/ /g, '_')}_min`),
    'effort_min_z3_to_z5', 'kcal', 'kcal_note', 'note',
  ];
  const rows = s.athletes.map((a) => [
    localIso(s.startedAt),
    (s.durationSec / 60).toFixed(1),
    source,
    a.name,
    a.strap,
    a.maxHr,
    a.avgBpm,
    a.peakBpm || null,
    ...a.zoneMinutes.map((m) => m.toFixed(1)),
    a.effortMinutes.toFixed(1),
    Math.round(a.kcal),
    a.kcalRough ? 'rough: add age, weight and sex for a better estimate' : 'Keytel 2005 estimate',
    a.leftEarly ? 'left before the end' : '',
  ]);
  return [head, ...rows].map((r) => r.map(cell).join(',')).join('\r\n') + '\r\n';
}

/** Local time with offset, for example 2026-12-08T10:30:00-08:00, matching the file name. */
export function localIso(ts: number): string {
  const d = new Date(ts);
  const pad = (n: number) => String(Math.floor(Math.abs(n))).padStart(2, '0');
  const off = -d.getTimezoneOffset();
  const sign = off >= 0 ? '+' : '-';
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}${sign}${pad(off / 60)}:${pad(off % 60)}`;
}

/** CSV as a Blob with a UTF-8 BOM, so Excel shows accented names correctly. */
export function csvBlob(s: SessionSummary): Blob {
  return new Blob(['\uFEFF' + sessionCsv(s)], { type: 'text/csv;charset=utf-8' });
}

export function exportFileName(s: SessionSummary, ext: string): string {
  const d = new Date(s.startedAt);
  const pad = (n: number) => String(n).padStart(2, '0');
  const stamp = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}_${pad(d.getHours())}${pad(d.getMinutes())}`;
  return `hr-wall_${s.demo ? 'DEMO_' : ''}${stamp}.${ext}`;
}

/** Class length for people, not for a stopwatch: "42 min", or "1 h 05 min". */
export function classLength(sec: number) {
  const m = Math.round(sec / 60);
  return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} min`;
}

/** Athletes ordered by minutes in Z3 and up, highest first, the order the summary and image use. */
export function byEffort(list: AthleteSummary[]) {
  return [...list].sort((x, y) => y.effortMinutes - x.effortMinutes);
}
