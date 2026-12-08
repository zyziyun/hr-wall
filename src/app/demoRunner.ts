import { track } from '../analytics';
import { CONFIG } from '../core/config';
import { now, setSpeed } from '../core/clock';
import { DEMO_ROSTER, inDropout, mulberry32, stepDemo } from '../core/hr/demo';
import { parseHeartRateMeasurement } from '../core/hr/parse';
import { addAthlete, ingest, removeAthlete, setStatus } from './athletes';
import { $, toast } from './dom';
import { m, t } from './i18n';
import { openPro } from './pro';
import { resetSession } from './sessionCtl';
import { app, athletes, limit, params } from './state';
import * as store from './store';

let demoStart = 0;
let timer: ReturnType<typeof setInterval> | null = null;
const rand = mulberry32(Number(params.get('seed') ?? 42));

export function startDemo() {
  if (athletes.some((a) => a.source.kind === 'ble')) {
    toast(m.app.toast.noMix);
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
  toast(m.app.toast.demoRunning);
}

export function addDemoAthlete() {
  if (athletes.length >= limit()) {
    openPro(t(m.app.pro.freeCapDemo, { n: CONFIG.FREE_ATHLETE_LIMIT }));
    return;
  }
  const d = DEMO_ROSTER.find((r) => !athletes.some((a) => a.id === r.id));
  if (!d) return toast(m.app.toast.allDemo);
  const a = addAthlete(d.id, m.app.toast.simulatedStrap, { ...d.profile }, { kind: 'demo', demo: d, state: { hr: d.restHr + 8, energyKj: 0 } });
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
