/**
 * Parser for the Bluetooth SIG Heart Rate Measurement characteristic (0x2A37).
 *
 * Layout (Heart Rate Service spec v1.0, section 3.1):
 *   byte 0      flags
 *     bit 0     heart rate value format: 0 = uint8, 1 = uint16
 *     bit 1     sensor contact status: 1 = contact detected (only meaningful if bit 2 is set)
 *     bit 2     sensor contact feature: 1 = supported
 *     bit 3     energy expended field present (uint16, kilojoules)
 *     bit 4     one or more RR intervals present (uint16 each, units of 1/1024 s)
 *     bits 5-7  reserved for future use, ignored
 *   then        heart rate value (uint8 or uint16, little endian)
 *   then        energy expended (uint16 LE), if bit 3
 *   then        RR intervals (uint16 LE each) until the end of the packet, if bit 4
 */

export interface HeartRateMeasurement {
  /** Beats per minute. */
  bpm: number;
  /** True if the sensor can report skin contact. */
  contactSupported: boolean;
  /**
   * Skin contact state. `null` when the sensor does not support contact detection,
   * so callers never mistake "unknown" for "no contact".
   */
  contactDetected: boolean | null;
  /** Cumulative energy expended in kilojoules since the sensor was reset, if reported. */
  energyKj: number | null;
  /** RR intervals in milliseconds, oldest first. Empty if none reported. */
  rrIntervalsMs: number[];
  /** Raw RR intervals in the spec unit of 1/1024 s, for lossless export. */
  rrIntervalsRaw: number[];
  /** The 16 bit format flag, kept for diagnostics. */
  is16Bit: boolean;
}

export class HeartRateParseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'HeartRateParseError';
  }
}

export const FLAG_HR_16BIT = 0x01;
export const FLAG_CONTACT_DETECTED = 0x02;
export const FLAG_CONTACT_SUPPORTED = 0x04;
export const FLAG_ENERGY_PRESENT = 0x08;
export const FLAG_RR_PRESENT = 0x10;

type Input = DataView | ArrayBuffer | Uint8Array | ArrayLike<number>;

function toDataView(input: Input): DataView {
  if (input instanceof DataView) return input;
  if (input instanceof ArrayBuffer) return new DataView(input);
  if (input instanceof Uint8Array) return new DataView(input.buffer, input.byteOffset, input.byteLength);
  return new DataView(Uint8Array.from(input as ArrayLike<number>).buffer);
}

/**
 * Parse one 0x2A37 notification. Throws HeartRateParseError when the packet is too
 * short for the fields its flags announce. A trailing odd byte in the RR list is ignored,
 * because some straps pad packets and the spec only defines whole uint16 RR values.
 */
export function parseHeartRateMeasurement(input: Input): HeartRateMeasurement {
  const view = toDataView(input);
  const len = view.byteLength;
  if (len < 2) throw new HeartRateParseError(`packet too short: ${len} byte(s)`);

  const flags = view.getUint8(0);
  const is16Bit = (flags & FLAG_HR_16BIT) !== 0;
  const contactSupported = (flags & FLAG_CONTACT_SUPPORTED) !== 0;
  const contactDetected = contactSupported ? (flags & FLAG_CONTACT_DETECTED) !== 0 : null;
  const energyPresent = (flags & FLAG_ENERGY_PRESENT) !== 0;
  const rrPresent = (flags & FLAG_RR_PRESENT) !== 0;

  let offset = 1;
  let bpm: number;
  if (is16Bit) {
    if (len < offset + 2) throw new HeartRateParseError('packet too short for 16 bit heart rate');
    bpm = view.getUint16(offset, true);
    offset += 2;
  } else {
    bpm = view.getUint8(offset);
    offset += 1;
  }

  let energyKj: number | null = null;
  if (energyPresent) {
    if (len < offset + 2) throw new HeartRateParseError('packet too short for energy expended');
    energyKj = view.getUint16(offset, true);
    offset += 2;
  }

  const rrIntervalsRaw: number[] = [];
  if (rrPresent) {
    while (offset + 2 <= len) {
      rrIntervalsRaw.push(view.getUint16(offset, true));
      offset += 2;
    }
  }
  const rrIntervalsMs = rrIntervalsRaw.map((r) => Math.round((r * 1000) / 1024));

  return { bpm, contactSupported, contactDetected, energyKj, rrIntervalsMs, rrIntervalsRaw, is16Bit };
}

/** Build a 0x2A37 packet. Used by demo mode and tests so both go through the real parser. */
export function encodeHeartRateMeasurement(m: {
  bpm: number;
  contact?: boolean | null;
  energyKj?: number | null;
  rrIntervalsRaw?: number[];
  force16Bit?: boolean;
}): Uint8Array {
  const sixteen = m.force16Bit || m.bpm > 255;
  let flags = 0;
  if (sixteen) flags |= FLAG_HR_16BIT;
  if (m.contact !== undefined && m.contact !== null) {
    flags |= FLAG_CONTACT_SUPPORTED;
    if (m.contact) flags |= FLAG_CONTACT_DETECTED;
  }
  if (m.energyKj !== undefined && m.energyKj !== null) flags |= FLAG_ENERGY_PRESENT;
  const rr = m.rrIntervalsRaw ?? [];
  if (rr.length) flags |= FLAG_RR_PRESENT;

  const bytes: number[] = [flags];
  if (sixteen) bytes.push(m.bpm & 0xff, (m.bpm >> 8) & 0xff);
  else bytes.push(m.bpm & 0xff);
  if (flags & FLAG_ENERGY_PRESENT) bytes.push(m.energyKj! & 0xff, (m.energyKj! >> 8) & 0xff);
  for (const r of rr) bytes.push(r & 0xff, (r >> 8) & 0xff);
  return Uint8Array.from(bytes);
}
