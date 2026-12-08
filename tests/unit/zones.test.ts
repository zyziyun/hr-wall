import { describe, expect, it } from 'vitest';
import {
  calorieInputsComplete, DEFAULT_MAX_HR, estimateMaxHr, kcalPerMinute, maxHrFor, percentOfMax, zoneFor, zoneForPercent,
  type Profile,
} from '../../src/core/hr/zones';

const base: Profile = { name: 'A', age: 30, maxHrOverride: null, weightKg: 70, sex: 'male' };

describe('max heart rate', () => {
  it('uses Tanaka 208 - 0.7 x age', () => {
    expect(estimateMaxHr(30)).toBe(187);
    expect(estimateMaxHr(40)).toBe(180);
    expect(estimateMaxHr(60)).toBe(166);
  });

  it('falls back to the default when age is unknown or nonsense', () => {
    expect(estimateMaxHr(null)).toBe(DEFAULT_MAX_HR);
    expect(estimateMaxHr(0)).toBe(DEFAULT_MAX_HR);
    expect(estimateMaxHr(NaN)).toBe(DEFAULT_MAX_HR);
  });

  it('prefers a measured max HR override within 100..240', () => {
    expect(maxHrFor({ age: 30, maxHrOverride: 195 })).toBe(195);
    expect(maxHrFor({ age: 30, maxHrOverride: 90 })).toBe(187);
    expect(maxHrFor({ age: 30, maxHrOverride: 300 })).toBe(187);
  });
});

describe('zones', () => {
  it.each([
    [0, 0], [49, 0], [49.9, 0], [50, 1], [59.9, 1], [60, 2], [69, 2], [70, 3], [79, 3], [80, 4], [89.99, 4], [90, 5], [100, 5], [115, 5],
  ])('%s%% of max is zone %s', (pct, zone) => {
    expect(zoneForPercent(pct)).toBe(zone);
  });

  it('maps bpm with a max of 200 on exact boundaries', () => {
    expect(zoneFor(99, 200)).toBe(0);
    expect(zoneFor(100, 200)).toBe(1);
    expect(zoneFor(140, 200)).toBe(3);
    expect(zoneFor(160, 200)).toBe(4);
    expect(zoneFor(180, 200)).toBe(5);
  });

  it('shows a percent that always agrees with the zone', () => {
    // 163/182 = 89.56%: zone 4, so the tile must say 89, not 90
    expect(zoneFor(163, 182)).toBe(4);
    expect(percentOfMax(163, 182)).toBe(89);
    for (let max = 150; max <= 210; max++) {
      for (let bpm = 60; bpm <= 220; bpm++) {
        expect(zoneForPercent(percentOfMax(bpm, max))).toBe(zoneFor(bpm, max));
      }
    }
  });

  it('floors percent of max for display', () => {
    expect(percentOfMax(150, 187)).toBe(80);
    expect(percentOfMax(150, 0)).toBe(0);
  });
});

describe('calories (Keytel 2005)', () => {
  it('matches the male equation by hand at 150 bpm, 70 kg, 30 y', () => {
    const expected = (-55.0969 + 0.6309 * 150 + 0.1988 * 70 + 0.2017 * 30) / 4.184;
    expect(kcalPerMinute(150, base)).toBeCloseTo(expected, 6);
    expect(expected).toBeCloseTo(14.22, 2);
  });

  it('matches the female equation by hand', () => {
    const p = { ...base, sex: 'female' as const, weightKg: 60 };
    const expected = (-20.4022 + 0.4472 * 150 - 0.1263 * 60 + 0.074 * 30) / 4.184;
    expect(kcalPerMinute(150, p)).toBeCloseTo(expected, 6);
  });

  it('averages both equations when sex is not set', () => {
    const m = kcalPerMinute(150, base);
    const f = kcalPerMinute(150, { ...base, sex: 'female' });
    expect(kcalPerMinute(150, { ...base, sex: 'unspecified' })).toBeCloseTo((m + f) / 2, 6);
  });

  it('counts nothing below zone 1', () => {
    expect(kcalPerMinute(80, base)).toBe(0);
  });

  it('never goes negative', () => {
    expect(kcalPerMinute(95, { ...base, age: 10, weightKg: 25, sex: 'male', maxHrOverride: 190 })).toBeGreaterThanOrEqual(0);
  });

  it('uses defaults when weight and age are missing', () => {
    const v = kcalPerMinute(150, { age: null, weightKg: null, sex: 'male', maxHrOverride: null });
    const expected = (-55.0969 + 0.6309 * 150 + 0.1988 * 70 + 0.2017 * 35) / 4.184;
    expect(v).toBeCloseTo(expected, 6);
  });

  it('knows when the inputs are complete', () => {
    expect(calorieInputsComplete(base)).toBe(true);
    expect(calorieInputsComplete({ ...base, sex: 'unspecified' })).toBe(false);
    expect(calorieInputsComplete({ ...base, weightKg: null })).toBe(false);
  });
});
