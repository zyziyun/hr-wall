import { describe, expect, it } from 'vitest';
import { encodeHeartRateMeasurement, HeartRateParseError, parseHeartRateMeasurement } from '../../src/core/hr/parse';

/**
 * Byte fixtures built field by field from the Heart Rate Measurement layout in the
 * Bluetooth SIG Heart Rate Service spec (HRS v1.0, section 3.1.1) and the GATT
 * characteristic definition of 0x2A37:
 *   flags(1) | HR uint8 or uint16 LE | [energy uint16 LE] | [RR uint16 LE ...]
 */
const p = (...b: number[]) => parseHeartRateMeasurement(Uint8Array.from(b));

describe('heart rate value format (flags bit 0)', () => {
  it('reads an 8 bit value', () => {
    const m = p(0x00, 0x48);
    expect(m.bpm).toBe(72);
    expect(m.is16Bit).toBe(false);
  });

  it('reads the 8 bit maximum of 255', () => {
    expect(p(0x00, 0xff).bpm).toBe(255);
  });

  it('reads a 16 bit little endian value', () => {
    const m = p(0x01, 0x48, 0x00);
    expect(m.bpm).toBe(72);
    expect(m.is16Bit).toBe(true);
  });

  it('reads 16 bit values above 255 (0x012C = 300)', () => {
    expect(p(0x01, 0x2c, 0x01).bpm).toBe(300);
  });

  it('uses the high byte in 16 bit mode, not just the low byte', () => {
    expect(p(0x01, 0x00, 0x01).bpm).toBe(256);
  });
});

describe('sensor contact (flags bits 1 and 2)', () => {
  it('reports null when contact detection is not supported (bits 00)', () => {
    const m = p(0x00, 0x50);
    expect(m.contactSupported).toBe(false);
    expect(m.contactDetected).toBeNull();
  });

  it('treats bit 1 alone as "not supported", per spec (bits 01 -> 0x02)', () => {
    const m = p(0x02, 0x50);
    expect(m.contactSupported).toBe(false);
    expect(m.contactDetected).toBeNull();
  });

  it('reports supported but no contact (0x04)', () => {
    const m = p(0x04, 0x50);
    expect(m.contactSupported).toBe(true);
    expect(m.contactDetected).toBe(false);
  });

  it('reports supported and contact detected (0x06)', () => {
    const m = p(0x06, 0x50);
    expect(m.contactSupported).toBe(true);
    expect(m.contactDetected).toBe(true);
  });
});

describe('energy expended (flags bit 3)', () => {
  it('reads energy after an 8 bit heart rate', () => {
    const m = p(0x08, 0x64, 0x34, 0x12);
    expect(m.bpm).toBe(100);
    expect(m.energyKj).toBe(0x1234);
  });

  it('reads energy after a 16 bit heart rate', () => {
    const m = p(0x09, 0x64, 0x00, 0xe8, 0x03);
    expect(m.bpm).toBe(100);
    expect(m.energyKj).toBe(1000);
  });

  it('is null when the flag is clear', () => {
    expect(p(0x00, 0x64).energyKj).toBeNull();
  });

  it('reads the saturated value 0xFFFF', () => {
    expect(p(0x08, 0x64, 0xff, 0xff).energyKj).toBe(65535);
  });
});

describe('RR intervals (flags bit 4)', () => {
  it('reads one RR interval and converts 1/1024 s to ms', () => {
    // 1024/1024 s = 1000 ms
    const m = p(0x10, 0x3c, 0x00, 0x04);
    expect(m.rrIntervalsRaw).toEqual([1024]);
    expect(m.rrIntervalsMs).toEqual([1000]);
  });

  it('reads several RR intervals in order', () => {
    // 0x0333 = 819 -> 800 ms, 0x0300 = 768 -> 750 ms, 0x02CD = 717 -> 700 ms
    const m = p(0x10, 0x4b, 0x33, 0x03, 0x00, 0x03, 0xcd, 0x02);
    expect(m.rrIntervalsRaw).toEqual([819, 768, 717]);
    expect(m.rrIntervalsMs).toEqual([800, 750, 700]);
  });

  it('places RR after energy when both are present', () => {
    const m = p(0x18, 0x50, 0x0a, 0x00, 0x00, 0x04);
    expect(m.energyKj).toBe(10);
    expect(m.rrIntervalsRaw).toEqual([1024]);
  });

  it('places RR after a 16 bit heart rate', () => {
    const m = p(0x11, 0x50, 0x00, 0x00, 0x04);
    expect(m.bpm).toBe(80);
    expect(m.rrIntervalsRaw).toEqual([1024]);
  });

  it('allows the RR flag with zero intervals in the packet', () => {
    expect(p(0x10, 0x50).rrIntervalsMs).toEqual([]);
  });

  it('ignores a trailing odd byte rather than reading past the end', () => {
    expect(p(0x10, 0x50, 0x00, 0x04, 0x99).rrIntervalsRaw).toEqual([1024]);
  });

  it('returns no RR values when the flag is clear even if bytes follow', () => {
    expect(p(0x00, 0x50, 0x00, 0x04).rrIntervalsRaw).toEqual([]);
  });
});

describe('everything at once and reserved bits', () => {
  it('parses all fields with flags 0x1F', () => {
    const m = p(0x1f, 0xa0, 0x00, 0x2c, 0x01, 0x80, 0x02, 0x7f, 0x02);
    expect(m).toMatchObject({
      bpm: 160,
      is16Bit: true,
      contactSupported: true,
      contactDetected: true,
      energyKj: 300,
      rrIntervalsRaw: [640, 639],
      rrIntervalsMs: [625, 624],
    });
  });

  it('ignores reserved bits 5 to 7', () => {
    const m = p(0xe0, 0x48);
    expect(m.bpm).toBe(72);
    expect(m.energyKj).toBeNull();
    expect(m.rrIntervalsRaw).toEqual([]);
  });

  it('parses a typical chest strap packet: contact + RR, 8 bit HR', () => {
    // flags 0x16 = contact supported, detected, RR present
    const m = p(0x16, 0x8c, 0xb7, 0x01);
    expect(m.bpm).toBe(140);
    expect(m.contactDetected).toBe(true);
    expect(m.rrIntervalsMs).toEqual([429]); // 0x01B7 = 439 / 1024 s
  });
});

describe('malformed packets', () => {
  it('rejects an empty packet', () => {
    expect(() => p()).toThrow(HeartRateParseError);
  });

  it('rejects a flags byte with no heart rate', () => {
    expect(() => p(0x00)).toThrow(HeartRateParseError);
  });

  it('rejects a 16 bit flag with only one HR byte', () => {
    expect(() => p(0x01, 0x48)).toThrow(/16 bit/);
  });

  it('rejects an energy flag without the energy bytes', () => {
    expect(() => p(0x08, 0x48, 0x01)).toThrow(/energy/);
  });
});

describe('input types', () => {
  it('accepts a DataView with a non-zero byte offset, as Chrome can deliver', () => {
    const buf = new Uint8Array([0xaa, 0xbb, 0x00, 0x48, 0xcc]).buffer;
    const m = parseHeartRateMeasurement(new DataView(buf, 2, 2));
    expect(m.bpm).toBe(72);
  });

  it('accepts a Uint8Array view into a larger buffer', () => {
    const big = new Uint8Array([9, 9, 0x01, 0x2c, 0x01, 9]);
    expect(parseHeartRateMeasurement(big.subarray(2, 5)).bpm).toBe(300);
  });

  it('accepts an ArrayBuffer and a plain array', () => {
    expect(parseHeartRateMeasurement(Uint8Array.from([0, 60]).buffer).bpm).toBe(60);
    expect(parseHeartRateMeasurement([0, 61]).bpm).toBe(61);
  });
});

describe('encoder round trip (used by demo mode)', () => {
  it('round trips every field combination', () => {
    for (const bpm of [40, 72, 200, 255, 256, 300]) {
      for (const contact of [undefined, true, false] as const) {
        for (const energyKj of [undefined, 0, 1234]) {
          for (const rr of [[], [1024], [700, 800, 900]]) {
            const bytes = encodeHeartRateMeasurement({ bpm, contact, energyKj, rrIntervalsRaw: rr });
            const m = parseHeartRateMeasurement(bytes);
            expect(m.bpm).toBe(bpm);
            expect(m.contactDetected).toBe(contact === undefined ? null : contact);
            expect(m.energyKj).toBe(energyKj ?? null);
            expect(m.rrIntervalsRaw).toEqual(rr);
          }
        }
      }
    }
  });

  it('switches to 16 bit only when needed or forced', () => {
    expect(encodeHeartRateMeasurement({ bpm: 255 })[0] & 1).toBe(0);
    expect(encodeHeartRateMeasurement({ bpm: 256 })[0] & 1).toBe(1);
    expect(encodeHeartRateMeasurement({ bpm: 60, force16Bit: true })).toEqual(Uint8Array.from([1, 60, 0]));
  });
});
