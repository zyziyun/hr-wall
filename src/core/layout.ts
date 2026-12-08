/**
 * Picks how lanes tile a screen. Pure math, shared with any future native shell.
 * Each candidate column count gives a lane size; a lane narrower than WIDE_MIN stacks its content in two rows.
 * Lanes too short for their shape are ruled out, and among the rest the one with the biggest heart rate wins,
 * since BPM is the number people read from across the room. Short lanes drop the zone minute chips first.
 */
export type Shape = 'wide' | 'stacked';
export interface Layout { cols: number; rows: number; shape: Shape; dense: boolean; laneW: number; laneH: number; bpmPx: number }

export const WIDE_MIN_W = 1000;
/** Narrowest lane for each shape before text has to break or spill. */
export const COMPACT_W = 600;
export const MIN_W: Record<Shape, number> = { wide: COMPACT_W, stacked: 480 };
/** Shortest lane each shape can show without clipping, measured with the 18 px text floor. */
export const MIN_H: Record<Shape, number> = { wide: 104, stacked: 176 };
/** Below this height the zone minute chips go, so name, BPM, zone and effort keep their size. */
export const DENSE_H: Record<Shape, number> = { wide: 172, stacked: 250 };

/** Mirrors the BPM font rules in app.css: wide min(74cqh, 10.5cqw), stacked min(56cqh, 14cqw), clamped. */
export function bpmPx(shape: Shape, w: number, h: number): number {
  const v = shape === 'wide' ? Math.min(0.74 * h, 0.105 * w) : Math.min(0.56 * h, 0.14 * w);
  return Math.max(48, Math.min(shape === 'wide' ? 340 : 260, v));
}

export function chooseLayout(n: number, width: number, height: number, gap = 12, maxCols = 4): Layout {
  const all: Layout[] = [];
  for (let cols = 1; cols <= Math.min(maxCols, Math.max(1, n)); cols++) {
    const rows = Math.ceil(n / cols);
    const laneW = (width - gap * (cols - 1)) / cols;
    const laneH = (height - gap * (rows - 1)) / rows;
    // Wide lanes are the default from WIDE_MIN_W up. Between COMPACT_W and that, a short lane still reads
    // better as one row than as a squeezed two-row card, so both shapes compete.
    const shapes: Shape[] = laneW >= WIDE_MIN_W ? ['wide'] : laneW >= COMPACT_W ? ['wide', 'stacked'] : ['stacked'];
    for (const shape of shapes) {
      all.push({ cols, rows, shape, dense: laneH < DENSE_H[shape] || laneW < WIDE_MIN_W * 0.8, laneW, laneH, bpmPx: bpmPx(shape, laneW, laneH) });
    }
  }
  const fits = all.filter((l) => l.laneH >= MIN_H[l.shape] && l.laneW >= MIN_W[l.shape]);
  const pool = fits.length ? fits : all;
  // Prefer a fit; break ties toward fewer columns so lanes stay in one reading order.
  return pool.reduce((best, l) => (l.bpmPx > best.bpmPx + 4 ? l : best));
}
