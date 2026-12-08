import { describe, expect, it } from 'vitest';
import { execFileSync } from 'node:child_process';
import { isValidKey, makeKey, normalizeKey } from '../../src/core/license';
import { exportFileName, localIso, sessionCsv, type SessionSummary } from '../../src/core/summary';
import { classIntensity, DEMO_ROSTER, mulberry32, stepDemo } from '../../src/core/hr/demo';
import { parseHeartRateMeasurement } from '../../src/core/hr/parse';

describe('license keys', () => {
  it('accepts generated keys and rejects one-character typos', () => {
    const r = mulberry32(1);
    for (let i = 0; i < 200; i++) {
      const k = makeKey(r);
      expect(isValidKey(k)).toBe(true);
      const body = normalizeKey(k);
      const swapped = body.slice(0, 3) + (body[3] === 'A' ? 'B' : 'A') + body.slice(4);
      expect(isValidKey(swapped)).toBe(false);
    }
  });

  it('tolerates lower case, spaces and O/0 or I/1 confusion', () => {
    const k = makeKey(mulberry32(7));
    expect(isValidKey(k.toLowerCase())).toBe(true);
    expect(isValidKey(k.replace(/-/g, ' '))).toBe(true);
    expect(isValidKey(k.replace(/0/g, 'O').replace(/1/g, 'I'))).toBe(true);
  });

  it('rejects junk', () => {
    expect(isValidKey('')).toBe(false);
    expect(isValidKey('HRW-AAAA-AAAA')).toBe(false);
    expect(isValidKey('hello world, this is long')).toBe(false);
  });

  it('accepts keys from the owner keygen script', () => {
    const out = execFileSync('node', ['scripts/keygen.mjs', '20'], { encoding: 'utf8' }).trim().split('\n');
    expect(out).toHaveLength(20);
    for (const k of out) expect(isValidKey(k)).toBe(true);
  });
});

const summary = (demo: boolean, name = 'Maya'): SessionSummary => ({
  id: 's1',
  startedAt: Date.UTC(2026, 11, 8, 18, 30),
  durationSec: 1800,
  demo,
  gymName: '',
  athletes: [{
    name, strap: 'Polar H10 1234', maxHr: 187, avgBpm: 141, peakBpm: 179,
    zoneMinutes: [1, 2, 3, 10, 9, 5], effortMinutes: 24, kcal: 312.4, kcalRough: false,
  }],
});

describe('CSV export', () => {
  it('has a header and one row per athlete', () => {
    const lines = sessionCsv(summary(false)).trim().split('\r\n');
    expect(lines).toHaveLength(2);
    expect(lines[0]).toContain('z3_aerobic_min');
    expect(lines[1]).toContain('Maya');
    expect(lines[1]).toContain('Bluetooth heart rate strap');
    expect(lines[1]).toContain(',312,');
  });

  it('marks demo data on every row', () => {
    const csv = sessionCsv(summary(true));
    expect(csv).toContain('DEMO (simulated athletes, not real measurements)');
  });

  it('quotes commas and quotes, and blocks spreadsheet formulas', () => {
    expect(sessionCsv(summary(false, 'Lee, "Jr"'))).toContain('"Lee, ""Jr"""');
    expect(sessionCsv(summary(false, '=HYPERLINK("x")'))).toContain(`"'=HYPERLINK(""x"")"`);
  });

  it('writes the start time in local time with an offset', () => {
    const iso = localIso(Date.UTC(2026, 11, 8, 18, 30));
    expect(iso).toMatch(/^2026-12-0[89]T\d{2}:30:00[+-]\d{2}:\d{2}$/);
    expect(new Date(iso).getTime()).toBe(Date.UTC(2026, 11, 8, 18, 30));
    expect(sessionCsv(summary(false))).toContain(iso);
  });

  it('marks athletes who left early', () => {
    const s = summary(false);
    s.athletes[0].leftEarly = true;
    expect(sessionCsv(s).trim().split('\r\n')[1].endsWith(',left before the end')).toBe(true);
  });

  it('puts DEMO in demo file names', () => {
    expect(exportFileName(summary(true), 'csv')).toMatch(/^hr-wall_DEMO_\d{4}-\d{2}-\d{2}_\d{4}\.csv$/);
    expect(exportFileName(summary(false), 'png')).not.toContain('DEMO');
  });
});

describe('demo simulator', () => {
  it('emits valid 0x2A37 packets in a realistic range for a whole class', () => {
    const r = mulberry32(42);
    for (const a of DEMO_ROSTER) {
      const st = { hr: a.restHr, energyKj: 0 };
      for (let t = 0; t < 1200; t++) {
        const m = parseHeartRateMeasurement(stepDemo(a, st, t, 1, r));
        expect(m.bpm).toBeGreaterThanOrEqual(40);
        expect(m.bpm).toBeLessThanOrEqual(a.maxHr + 3);
        expect(m.contactDetected).toBe(true);
        expect(m.rrIntervalsMs.length).toBe(1);
      }
    }
  });

  it('is deterministic for a seed', () => {
    const run = () => {
      const r = mulberry32(5);
      const st = { hr: 70, energyKj: 0 };
      return Array.from({ length: 30 }, (_, t) => parseHeartRateMeasurement(stepDemo(DEMO_ROSTER[0], st, t, 1, r)).bpm);
    };
    expect(run()).toEqual(run());
  });

  it('alternates work and rest after the warm up', () => {
    expect(classIntensity(0)).toBeLessThan(0.5);
    expect(classIntensity(130)).toBe(1);
    expect(classIntensity(165)).toBe(0.45);
  });
});

describe('summary helpers', () => {
  it('classLength reads like a person would say it', async () => {
    const { classLength } = await import('../../src/core/summary');
    expect(classLength(29)).toBe('0 min');
    expect(classLength(42 * 60 + 20)).toBe('42 min');
    expect(classLength(65 * 60)).toBe('1 h 05 min');
  });
  it('byEffort sorts by minutes in Z3 and up without touching the input', async () => {
    const { byEffort } = await import('../../src/core/summary');
    const list = [{ name: 'a', effortMinutes: 1 }, { name: 'b', effortMinutes: 3 }, { name: 'c', effortMinutes: 2 }] as never[];
    expect(byEffort(list).map((x: { name: string }) => x.name)).toEqual(['b', 'c', 'a']);
    expect((list as { name: string }[]).map((x) => x.name)).toEqual(['a', 'b', 'c']);
  });
});

describe('lane layout', async () => {
  const { chooseLayout, MIN_H, MIN_W } = await import('../../src/core/layout');
  it('keeps one wide column while lanes are tall enough', () => {
    expect(chooseLayout(4, 1890, 860)).toMatchObject({ cols: 1, shape: 'wide' });
  });
  it('goes to two columns when one column would make lanes too short', () => {
    const l = chooseLayout(8, 1250, 560);
    expect(l.cols).toBe(2);
    expect(l.laneH).toBeGreaterThanOrEqual(MIN_H[l.shape]);
  });
  it('never picks a lane below its minimum size when a fitting option exists', () => {
    for (const [w, h] of [[1000, 640], [1250, 560], [1340, 610], [1890, 860], [2530, 1200]]) {
      for (let n = 1; n <= 8; n++) {
        if (w <= 1000 && n >= 7) continue; // no shape fits 7 lanes in 1024x768; e2e checks the fallback still shows everything
        const l = chooseLayout(n, w, h);
        expect(l.laneH, `${n} at ${w}x${h}`).toBeGreaterThanOrEqual(MIN_H[l.shape]);
        expect(l.laneW, `${n} at ${w}x${h}`).toBeGreaterThanOrEqual(MIN_W[l.shape]);
      }
    }
  });
});
