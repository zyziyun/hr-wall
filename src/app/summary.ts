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
    'effort_min_z3_to_z5', 'kcal', 'kcal_note',
  ];
  const rows = s.athletes.map((a) => [
    new Date(s.startedAt).toISOString(),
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
  ]);
  return [head, ...rows].map((r) => r.map(cell).join(',')).join('\r\n') + '\r\n';
}

export function exportFileName(s: SessionSummary, ext: string): string {
  const d = new Date(s.startedAt);
  const pad = (n: number) => String(n).padStart(2, '0');
  const stamp = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}_${pad(d.getHours())}${pad(d.getMinutes())}`;
  return `hr-wall_${s.demo ? 'DEMO_' : ''}${stamp}.${ext}`;
}
