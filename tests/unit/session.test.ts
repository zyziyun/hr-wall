import { describe, expect, it } from 'vitest';
import { Accumulator, averageBpm, effortMinutes, formatDuration, MAX_SAMPLE_GAP_MS } from '../../src/core/hr/session';
import { kcalPerMinute, type Profile } from '../../src/core/hr/zones';
import { intervalPhase } from '../../src/core/hr/intervals';

const profile: Profile = { name: 'A', age: null, maxHrOverride: 200, weightKg: 70, sex: 'male' };
const acc = () => new Accumulator(() => profile);

describe('zone time accounting', () => {
  it('credits each interval to the earlier sample zone', () => {
    const a = acc();
    a.add(150, 0, true); // 75% -> Z3
    a.add(170, 1000, true); // 85% -> Z4
    a.add(170, 2000, true);
    expect(a.stats.zoneSeconds[3]).toBeCloseTo(1);
    expect(a.stats.zoneSeconds[4]).toBeCloseTo(1);
    expect(a.stats.countedSeconds).toBeCloseTo(2);
  });

  it('adds up to a minute of zone time at 1 Hz', () => {
    const a = acc();
    for (let i = 0; i <= 60; i++) a.add(150, i * 1000, true);
    expect(a.stats.zoneSeconds[3]).toBeCloseTo(60);
    expect(effortMinutes(a.stats)).toBeCloseTo(1);
  });

  it('does not credit gaps longer than the max sample gap', () => {
    const a = acc();
    a.add(150, 0, true);
    a.add(150, MAX_SAMPLE_GAP_MS + 1, true);
    expect(a.stats.countedSeconds).toBe(0);
  });

  it('credits a gap exactly at the limit', () => {
    const a = acc();
    a.add(150, 0, true);
    a.add(150, MAX_SAMPLE_GAP_MS, true);
    expect(a.stats.countedSeconds).toBeCloseTo(5);
  });

  it('does not credit time while paused', () => {
    const a = acc();
    a.add(150, 0, false);
    a.add(150, 1000, false);
    expect(a.stats.countedSeconds).toBe(0);
    expect(a.stats.peakBpm).toBe(0);
  });

  it('breakChain stops the next interval from being credited (disconnect)', () => {
    const a = acc();
    a.add(150, 0, true);
    a.breakChain();
    a.add(150, 1000, true);
    expect(a.stats.countedSeconds).toBe(0);
    a.add(150, 2000, true);
    expect(a.stats.countedSeconds).toBeCloseTo(1);
  });

  it('ignores out of order timestamps', () => {
    const a = acc();
    a.add(150, 2000, true);
    a.add(150, 1000, true);
    expect(a.stats.countedSeconds).toBe(0);
  });

  it('tracks peak and time weighted average', () => {
    const a = acc();
    a.add(100, 0, true);
    a.add(200, 3000, true); // 3 s at 100
    a.add(200, 4000, true); // 1 s at 200
    expect(a.stats.peakBpm).toBe(200);
    expect(averageBpm(a.stats)).toBe(125);
  });

  it('integrates calories from kcal per minute', () => {
    const a = acc();
    for (let i = 0; i <= 120; i++) a.add(150, i * 1000, true);
    expect(a.stats.kcal).toBeCloseTo(kcalPerMinute(150, profile) * 2, 5);
  });

  it('reads the profile at credit time, so editing max HR changes later zones only', () => {
    const p: Profile = { ...profile };
    const a = new Accumulator(() => p);
    a.add(150, 0, true);
    a.add(150, 1000, true); // 75% of 200 -> Z3
    p.maxHrOverride = 160;
    a.add(150, 2000, true); // 94% of 160 -> Z5
    expect(a.stats.zoneSeconds[3]).toBeCloseTo(1);
    expect(a.stats.zoneSeconds[5]).toBeCloseTo(1);
  });

  it('resets', () => {
    const a = acc();
    a.add(150, 0, true);
    a.add(150, 1000, true);
    a.reset();
    expect(a.stats.countedSeconds).toBe(0);
    expect(averageBpm(a.stats)).toBeNull();
  });
});

describe('formatDuration', () => {
  it.each([[0, '0:00'], [5, '0:05'], [65, '1:05'], [600, '10:00'], [3599, '59:59'], [3600, '1:00:00'], [3725, '1:02:05'], [-3, '0:00'], [59.9, '0:59']])(
    '%s s -> %s', (s, out) => expect(formatDuration(s)).toBe(out),
  );
});

describe('interval timer', () => {
  const plan = { warmupSec: 60, workSec: 40, restSec: 20, rounds: 3 };
  it.each([
    [0, 'warmup', 0, 60],
    [59, 'warmup', 0, 1],
    [60, 'work', 1, 40],
    [99, 'work', 1, 1],
    [100, 'rest', 1, 20],
    [120, 'work', 2, 40],
    [180, 'work', 3, 40],
    [220, 'done', 3, 0],
    [999, 'done', 3, 0],
  ])('at %s s the phase is %s round %s with %s s left', (t, phase, round, rem) => {
    const p = intervalPhase(plan, t);
    expect(p.phase).toBe(phase);
    expect(p.round).toBe(round);
    expect(p.remainingSec).toBeCloseTo(rem);
  });

  it('handles zero rest', () => {
    expect(intervalPhase({ warmupSec: 0, workSec: 30, restSec: 0, rounds: 2 }, 30).phase).toBe('work');
    expect(intervalPhase({ warmupSec: 0, workSec: 30, restSec: 0, rounds: 2 }, 60).phase).toBe('done');
  });
});
