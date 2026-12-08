import { track } from '../analytics';
import { now } from '../core/clock';
import { intervalPhase } from '../core/hr/intervals';
import { formatDuration } from '../core/hr/session';
import { maxHrFor } from '../core/hr/zones';
import { $, toast } from './dom';
import { app, athletes, elapsedMs, session } from './state';
import * as store from './store';
import { summarizeAthlete } from '../core/summary';
import { showSummary } from './summaryView';
import { applyRanking, renderTile } from './tiles';

let lastPhaseKey = '';
/** Set from the interval dialog. Off by default so a laptop never surprises a room. */
export const sound = { beep: false };

export function startPause() {
  if (session.state === 'idle') {
    session.state = 'running';
    session.startedAt = Date.now();
    session.elapsedBefore = 0;
    session.resumedAt = now();
    athletes.forEach((a) => a.acc.reset());
    app.departed = [];
    lastPhaseKey = '';
    track('session_start', { athletes: athletes.length, demo: app.demoMode ? 1 : 0 });
  } else if (session.state === 'running') {
    session.elapsedBefore = elapsedMs();
    session.state = 'paused';
    athletes.forEach((a) => a.acc.breakChain());
  } else {
    session.state = 'running';
    session.resumedAt = now();
    athletes.forEach((a) => a.acc.breakChain());
  }
  updateButtons();
  renderClock();
  void syncWakeLock();
}

export function endSession() {
  if (session.state === 'idle') return;
  const durationSec = elapsedMs() / 1000;
  session.elapsedBefore = elapsedMs();
  session.state = 'paused';
  const brand = store.getBrand();
  app.lastSummary = {
    id: `s${session.startedAt}`,
    startedAt: session.startedAt,
    durationSec,
    demo: app.demoMode,
    gymName: store.isPro() ? brand.gymName : '',
    athletes: [
      ...athletes.map((a) => summarizeAthlete(a.profile, a.strapName, maxHrFor(a.profile), a.acc.stats)),
      ...app.departed,
    ],
  };
  const saved = store.isPro() && !app.demoMode ? store.addHistory(app.lastSummary) : false;
  showSummary(app.lastSummary, saved);
  updateButtons();
  void syncWakeLock();
  track('session_end', { athletes: athletes.length, minutes: Math.round(durationSec / 60), demo: app.demoMode ? 1 : 0 });
}

export function resetSession() {
  app.departed = [];
  session.state = 'idle';
  session.elapsedBefore = 0;
  session.startedAt = 0;
  athletes.forEach((a) => a.acc.reset());
  updateButtons();
  void syncWakeLock();
}

export function updateButtons() {
  const start = $<HTMLButtonElement>('btn-start');
  start.disabled = athletes.length === 0 && session.state === 'idle';
  start.textContent = session.state === 'idle' ? 'Start' : session.state === 'running' ? 'Pause' : 'Resume';
  start.setAttribute('aria-pressed', String(session.state === 'running'));
  $<HTMLButtonElement>('btn-end').disabled = session.state === 'idle';
  const add = $('btn-add');
  const label = app.demoMode ? 'Add athlete' : 'Add strap';
  add.setAttribute('aria-label', label);
  add.querySelector('.lbl-long')!.textContent = label;
  document.body.dataset.session = session.state;
}

/* ---------- wake lock ---------- */

type Lock = { release(): Promise<void>; addEventListener(e: string, f: () => void): void };
let wakeLock: Lock | null = null;
let pending = false;
let warned = false;

/** Keep the laptop screen on while a class is running, so the TV never goes dark mid-set. */
export async function syncWakeLock() {
  const want = session.state === 'running' && document.visibilityState === 'visible';
  const wl = (navigator as Navigator & { wakeLock?: { request(t: 'screen'): Promise<Lock> } }).wakeLock;
  if (want && !wakeLock && wl && !pending) {
    pending = true;
    try {
      const lock = await wl.request('screen');
      if (session.state !== 'running') {
        lock.release().catch(() => {}); // paused or ended while the request was pending
      } else {
        wakeLock = lock;
        lock.addEventListener('release', () => { if (wakeLock === lock) wakeLock = null; });
      }
    } catch {
      if (!warned) {
        warned = true;
        toast('This laptop may dim the screen during class. Turn off sleep in power settings to be safe.', 7000);
      }
    } finally {
      pending = false;
    }
  } else if (!want && wakeLock) {
    const l = wakeLock;
    wakeLock = null;
    l.release().catch(() => {});
  }
}

/* ---------- clock and render loop ---------- */

let audioCtx: AudioContext | null = null;
function beepOnce(freq: number) {
  try {
    audioCtx ??= new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    const ctx = audioCtx;
    if (ctx.state === 'suspended') void ctx.resume();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.2, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
    o.connect(g).connect(ctx.destination);
    o.start();
    o.stop(ctx.currentTime + 0.36);
  } catch { /* no audio, no problem */ }
}

export function renderClock() {
  const e = elapsedMs() / 1000;
  const plan = store.getIntervals();
  const main = $('clock');
  const sub = $('clock-sub');
  document.body.dataset.phase = '';
  if (session.state === 'idle') {
    main.textContent = '0:00';
    sub.textContent = athletes.length ? 'Ready. Press Start.' : 'Not started';
    return;
  }
  if (!plan.enabled) {
    main.textContent = formatDuration(e);
    sub.textContent = session.state === 'paused' ? 'Paused' : 'Class running';
    return;
  }
  const p = intervalPhase(plan, e);
  document.body.dataset.phase = p.phase;
  const key = `${p.phase}${p.round}`;
  if (key !== lastPhaseKey && lastPhaseKey && session.state === 'running' && sound.beep) beepOnce(p.phase === 'work' ? 880 : 440);
  lastPhaseKey = key;
  if (p.phase === 'done') {
    main.textContent = formatDuration(e);
    sub.textContent = 'Intervals done';
  } else {
    main.textContent = formatDuration(Math.ceil(p.remainingSec));
    const label = p.phase === 'warmup' ? 'Warm up' : `${p.phase === 'work' ? 'Work' : 'Rest'} · round ${p.round} of ${p.rounds}`;
    sub.textContent = `${label} · ${formatDuration(e)} total${session.state === 'paused' ? ' · paused' : ''}`;
  }
}

let ticks = 0;
export function loop() {
  const t = now();
  for (const a of athletes) renderTile(a, t);
  // Re-rank every 2 s, not every frame, so lanes do not jitter when two people are close.
  if (app.ranked && ++ticks % 8 === 0) applyRanking();
  renderClock();
}
