/**
 * App clock. Real time for real straps. Demo mode can run faster through ?speed=N
 * so tests and screen recordings do not have to wait out a whole class.
 */
let speed = 1;
let base = performance.now();
let virtualBase = 0;

export function setSpeed(s: number) {
  virtualBase = now();
  base = performance.now();
  speed = Math.max(0.1, Math.min(120, s));
}

export function getSpeed() {
  return speed;
}

/** Milliseconds on the app clock. */
export function now(): number {
  return virtualBase + (performance.now() - base) * speed;
}
