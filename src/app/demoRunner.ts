import { track } from '../analytics';
import { CONFIG } from '../core/config';
import { now, setSpeed } from '../core/clock';
import { DEMO_ROSTER, inDropout, mulberry32, stepDemo } from '../core/hr/demo';
import { parseHeartRateMeasurement } from '../core/hr/parse';
import { addAthlete, ingest, removeAthlete, setStatus } from './athletes';
import { $, toast } from './dom';
import { openPro } from './pro';
import { resetSession } from './sessionCtl';
import { app, athletes, limit, params } from './state';
import * as store from './store';

let demoStart = 0;
let timer: ReturnType<typeof setInterval> | null = null;
const rand = mulberry32(Number(params.get('seed') ?? 42));

export function startDemo() {
  if (athletes.some((a) => a.source.kind === 'ble')) {
    toast('Remove real straps before starting the demo, so the two never mix.');
    return;
  }
  app.demoMode = true;
  document.body.classList.add('is-demo');
  $('demo-banner').hidden = false;
  const sp = Number(params.get('speed'));
  if (sp > 0) setSpeed(sp);
  demoStart = now();
  const n = Math.min(store.isPro() ? 6 : CONFIG.FREE_ATHLETE_LIMIT, DEMO_ROSTER.length);
  for (let i = 0; i < n; i++) addDemoAthlete();
  timer = setInterval(tick, 1000 / (sp > 0 ? Math.min(120, sp) : 1));
  tick();
  track('demo_start');
  toast('Demo running. Press Start to begin a simulated class.');
}

export function addDemoAthlete() {
  if (athletes.length >= limit()) {
    openPro(`The free version shows up to ${CONFIG.FREE_ATHLETE_LIMIT} athletes. This is the same in demo mode.`);
    return;
  }
  const d = DEMO_ROSTER.find((r) => !athletes.some((a) => a.id === r.id));
  if (!d) return toast('All simulated athletes are already on the wall.');
  const a = addAthlete(d.id, 'Simulated strap', { ...d.profile }, { kind: 'demo', demo: d, state: { hr: d.restHr + 8, energyKj: 0 } });
  a.status = 'live';
}

/** The demo encodes real 0x2A37 packets and decodes them with the same parser a strap uses. */
function tick() {
  const t = (now() - demoStart) / 1000;
  for (const a of athletes) {
    if (a.source.kind !== 'demo') continue;
    const { demo, state } = a.source;
    if (inDropout(demo, t)) {
      if (a.status === 'live') setStatus(a, 'reconnecting');
      continue;
    }
    if (a.status !== 'live') setStatus(a, 'live');
    const m = parseHeartRateMeasurement(stepDemo(demo, state, t, 1, rand));
    ingest(a, m.bpm, m.contactDetected);
  }
}

export function leaveDemo() {
  if (timer) clearInterval(timer);
  timer = null;
  for (const a of [...athletes]) if (a.source.kind === 'demo') removeAthlete(a);
  app.demoMode = false;
  setSpeed(1);
  document.body.classList.remove('is-demo');
  $('demo-banner').hidden = true;
  resetSession();
}
