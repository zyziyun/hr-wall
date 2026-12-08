import { CONFIG } from '../config';
import { initAnalytics, track } from '../analytics';
import { now, setSpeed } from '../clock';
import { bluetoothSupport, chooseStrap, rememberedStraps, Strap, type LinkStatus } from '../hr/ble';
import { DEMO_ROSTER, inDropout, mulberry32, stepDemo, type DemoAthlete, type DemoState } from '../hr/demo';
import { intervalPhase } from '../hr/intervals';
import { parseHeartRateMeasurement } from '../hr/parse';
import { Accumulator, effortMinutes, formatDuration } from '../hr/session';
import { calorieInputsComplete, maxHrFor, percentOfMax, zoneFor, ZONE_NAMES, type Profile, type Sex } from '../hr/zones';
import { isValidKey, normalizeKey, formatKey } from '../license';
import { renderCheck } from './check';
import { $, download, h, toast } from './dom';
import { renderShareImage } from './shareImage';
import * as store from './store';
import { csvBlob, exportFileName, summarizeAthlete, type AthleteSummary, type SessionSummary } from './summary';

/* ---------- state ---------- */

type Source =
  | { kind: 'ble'; strap: Strap }
  | { kind: 'demo'; demo: DemoAthlete; state: DemoState };

interface TileEls {
  root: HTMLElement;
  name: HTMLElement;
  status: HTMLElement;
  battery: HTMLElement;
  bpm: HTMLElement;
  pct: HTMLElement;
  zone: HTMLElement;
  bar: HTMLElement[];
  effort: HTMLElement;
  kcal: HTMLElement;
  alert: HTMLElement;
  edit: HTMLButtonElement;
  labelKey: string;
}

interface Athlete {
  id: string;
  strapName: string;
  profile: Profile;
  source: Source;
  acc: Accumulator;
  last: { bpm: number; t: number; contact: boolean | null } | null;
  status: LinkStatus;
  battery: number | null;
  el: TileEls;
}

type SessionState = 'idle' | 'running' | 'paused';

const params = new URLSearchParams(location.search);
const athletes: Athlete[] = [];
let demoMode = false;
let demoStart = 0;
let demoTimer: ReturnType<typeof setInterval> | null = null;
const demoRand = mulberry32(Number(params.get('seed') ?? 42));
const session = { state: 'idle' as SessionState, startedAt: 0, elapsedBefore: 0, resumedAt: 0 };
let lastSummary: SessionSummary | null = null;
let editing: Athlete | null = null;
let beep = false;
let lastPhaseKey = '';
/** Athletes removed while a session was running. They still appear in the summary. */
let departed: AthleteSummary[] = [];
let wakeLock: { release(): Promise<void> } | null = null;
let wakeLockPending = false;
let wakeLockWarned = false;
let audioCtx: AudioContext | null = null;

const STALE_MS = 5000;

function elapsedMs() {
  return session.elapsedBefore + (session.state === 'running' ? now() - session.resumedAt : 0);
}

function limit() {
  return store.isPro() ? Infinity : CONFIG.FREE_ATHLETE_LIMIT;
}

/* ---------- tiles ---------- */

function buildTile(a: Athlete): TileEls {
  const name = h('span', { class: 'name' });
  const status = h('span', { class: 'status' });
  const battery = h('span', { class: 'battery' });
  const bpm = h('span', { class: 'num' }, '--');
  const pct = h('span', { class: 'pctnum' }, '');
  const zone = h('span', { class: 'zone-label' }, '');
  const bar = [0, 1, 2, 3, 4, 5].map((z) => h('i', { class: `z${z}` }));
  const effort = h('span', { class: 'effort' });
  const kcal = h('span', { class: 'kcal' });
  const alert = h('div', { class: 'tile-alert', role: 'note' });
  const editLabel = h('span', { class: 'sr' });
  const edit = h('button', { type: 'button', class: 'tile-edit' }, editLabel);
  const root = h('div', { class: 'tile', 'data-id': a.id },
    h('header', {}, name, h('span', { class: 'badges' }, battery, status)),
    h('div', { class: 'bpm' }, bpm, h('span', { class: 'unit' }, 'bpm')),
    h('div', { class: 'pct' }, pct, zone),
    h('div', { class: 'zbar', 'aria-hidden': 'true' }, ...bar),
    h('footer', {}, effort, kcal),
    alert,
    edit,
  );
  // A transparent button covers the tile: one click target, and a short accessible name
  // instead of a label that changes with every beat.
  edit.addEventListener('click', () => openAthlete(a));
  return { root, name, status, battery, bpm, pct, zone, bar, effort, kcal, alert, edit, labelKey: '' };
}

const STATUS_TEXT: Record<LinkStatus, string> = {
  connecting: 'Connecting',
  live: 'Live',
  reconnecting: 'Reconnecting',
  lost: 'Lost, still trying',
  closed: 'Removed',
};

function renderTile(a: Athlete, t: number) {
  const el = a.el;
  const maxHr = maxHrFor(a.profile);
  const stale = !a.last || t - a.last.t > STALE_MS;
  const showBpm = a.status === 'live' && !stale && a.last;
  const bpm = showBpm ? a.last!.bpm : null;
  const z = bpm !== null ? zoneFor(bpm, maxHr) : -1;
  const pct = bpm !== null ? percentOfMax(bpm, maxHr) : null;

  el.name.textContent = a.profile.name;
  el.root.dataset.zone = String(z);
  el.root.dataset.status = showBpm ? 'live' : a.status === 'live' ? 'stale' : a.status;
  const demo = a.source.kind === 'demo';
  el.status.textContent = a.status === 'live' && stale
    ? (a.last ? 'No signal' : 'Waiting for data')
    : demo && a.status === 'live' ? 'Simulated' : STATUS_TEXT[a.status];
  el.status.dataset.s = a.status === 'live' && stale ? 'stale' : demo && a.status === 'live' ? 'demo' : a.status;
  el.battery.textContent = a.battery !== null && a.battery <= 20 ? `Battery ${a.battery}%` : '';
  el.bpm.textContent = bpm !== null ? String(bpm) : '--';
  el.pct.textContent = pct !== null ? `${pct}%` : '';
  el.zone.textContent = z >= 0 ? (z === 0 ? ZONE_NAMES[0] : `Z${z} ${ZONE_NAMES[z]}`) : '';

  const s = a.acc.stats;
  const total = s.zoneSeconds.reduce((p, q) => p + q, 0);
  s.zoneSeconds.forEach((sec, i) => {
    el.bar[i].style.flexGrow = total > 0 ? String(sec / total) : '0';
  });
  el.effort.textContent = `${effortMinutes(s).toFixed(1)} min Z3+`;
  const rough = !calorieInputsComplete(a.profile);
  el.kcal.textContent = `${rough ? '~' : ''}${Math.round(s.kcal)} kcal`;
  el.kcal.title = rough ? 'Rough estimate. Add age, weight and sex for a better one.' : 'Estimated from heart rate (Keytel 2005)';

  let alert = '';
  if (a.status === 'live' && a.last && a.last.contact === false) alert = 'Check strap contact: wet the pads';
  else if (a.status === 'live' && a.last && stale) alert = 'No heart rate for a few seconds. Check the strap is on and wet.';
  else if (a.status === 'reconnecting') alert = 'Strap dropped. Reconnecting on its own.';
  else if (a.status === 'lost') alert = 'Out of range or strap off. Still trying. Click to retry or remove.';
  el.alert.textContent = alert;
  el.alert.hidden = !alert;

  // Only rewrite the label when something a listener cares about changes, not on every BPM tick.
  const key = `${a.profile.name}|${z}|${bpm === null ? '' : Math.round(bpm / 5)}|${el.status.textContent}|${alert}`;
  if (key !== el.labelKey) {
    el.labelKey = key;
    (el.edit.firstChild as HTMLElement).textContent = `Edit ${a.profile.name}${demo ? ', simulated athlete' : ''}. ${z >= 0 ? `About ${Math.round(bpm! / 5) * 5} bpm, zone ${z}, ${el.zone.textContent}` : el.status.textContent}.${alert ? ' ' + alert + '.' : ''}`;
  }
}

function layoutGrid() {
  const grid = $('grid');
  const n = athletes.length;
  grid.dataset.count = String(n);
  $('empty').hidden = n > 0;
  grid.hidden = n === 0;
  if (!n) return;
  const W = grid.clientWidth || window.innerWidth;
  const H = grid.clientHeight || window.innerHeight - 120;
  let best = 1, bestSize = 0;
  for (let c = 1; c <= n; c++) {
    const r = Math.ceil(n / c);
    const size = Math.min(W / c, (H / r) * 1.35);
    if (size > bestSize) { bestSize = size; best = c; }
  }
  grid.style.gridTemplateColumns = `repeat(${best}, minmax(0, 1fr))`;
  grid.style.gridTemplateRows = `repeat(${Math.ceil(n / best)}, minmax(0, 1fr))`;
}

/* ---------- athletes ---------- */

function defaultName(strapName: string) {
  const used = new Set(athletes.map((a) => a.profile.name));
  let i = athletes.length + 1;
  let name = `Athlete ${i}`;
  while (used.has(name)) name = `Athlete ${++i}`;
  return strapName && strapName.length <= 24 && !/^(polar|wahoo|tickr|hrm|coospo|garmin|heart)/i.test(strapName) ? strapName : name;
}

function addAthlete(id: string, strapName: string, profile: Profile, source: Source): Athlete {
  const a = {} as Athlete;
  Object.assign(a, {
    id, strapName, profile, source,
    acc: new Accumulator(() => a.profile),
    last: null, status: 'connecting' as LinkStatus, battery: null,
  });
  a.el = buildTile(a);
  athletes.push(a);
  $('grid').append(a.el.root);
  layoutGrid();
  updateButtons();
  renderTile(a, now());
  return a;
}

function removeAthlete(a: Athlete) {
  if (session.state !== 'idle' && a.acc.stats.countedSeconds > 0) {
    departed.push({ ...summarizeAthlete(a.profile, a.strapName, maxHrFor(a.profile), a.acc.stats), leftEarly: true });
  }
  if (a.source.kind === 'ble') a.source.strap.close();
  a.el.root.remove();
  athletes.splice(athletes.indexOf(a), 1);
  layoutGrid();
  updateButtons();
}

function onPacket(a: Athlete, bytes: DataView | Uint8Array) {
  try {
    const m = parseHeartRateMeasurement(bytes);
    if (m.bpm < 25 || m.bpm > 250) return; // physiologically implausible, usually a strap warming up
    const t = now();
    a.last = { bpm: m.bpm, t, contact: m.contactDetected };
    a.acc.add(m.bpm, t, session.state === 'running');
  } catch {
    /* drop malformed packet */
  }
}

function setStatus(a: Athlete, s: LinkStatus) {
  a.status = s;
  if (s !== 'live') {
    a.acc.breakChain();
    a.last = null;
  }
}

/* ---------- pairing ---------- */

async function pairStrap() {
  if (demoMode) {
    addDemoAthlete();
    return;
  }
  const sup = bluetoothSupport();
  if (!sup.supported) {
    openCheck();
    return;
  }
  if (athletes.length >= limit()) {
    openPro(`The free version shows up to ${CONFIG.FREE_ATHLETE_LIMIT} athletes.`);
    return;
  }
  let device: BluetoothDevice;
  try {
    device = await chooseStrap();
  } catch (e) {
    const name = (e as DOMException)?.name;
    if (name === 'NotFoundError' || name === 'AbortError') return; // picker closed
    if (name === 'SecurityError') toast('Chrome blocked Bluetooth here. Allow it in site settings and try again.');
    else toast(`Could not open the strap picker: ${(e as Error).message}`);
    return;
  }
  await connectDevice(device, true);
}

async function connectDevice(device: BluetoothDevice, askName: boolean, remembered = false) {
  if (athletes.some((a) => a.id === device.id)) {
    toast(`${device.name ?? 'That strap'} is already on the wall.`);
    return;
  }
  const saved = store.getRoster()[device.id];
  const profile: Profile = saved?.profile ?? { name: defaultName(device.name ?? ''), age: null, maxHrOverride: null, weightKg: null, sex: 'unspecified' };
  let a: Athlete | null = null;
  const strap = new Strap(device, {
    onMeasurement: (m) => a && onPacketParsed(a, m.bpm, m.contactDetected),
    onStatus: (s) => a && setStatus(a, s),
    onBattery: (p) => a && (a.battery = p),
  });
  a = addAthlete(device.id, device.name ?? 'Heart rate strap', profile, { kind: 'ble', strap });
  if (remembered) {
    await strap.startOrRetry();
    if (strap.status === 'live') toast(`${a.profile.name} is back.`);
    return;
  }
  try {
    await strap.start();
    store.saveRosterEntry(device.id, { profile: a.profile, strapName: a.strapName, lastSeen: Date.now() });
    track('strap_paired', { count: athletes.length });
    if (askName && !saved) openAthlete(a, true);
    else toast(`${a.profile.name} is live.`);
  } catch (e) {
    removeAthlete(a);
    const msg = (e as Error).message || '';
    toast(/timed out/.test(msg)
      ? `${device.name ?? 'The strap'} did not answer. Wet the pads, close other apps using it, and try again.`
      : `Could not connect to ${device.name ?? 'the strap'}. ${athletes.length >= 4 ? 'This laptop may be at its Bluetooth limit.' : 'Try again.'}`, 7000);
  }
}

function onPacketParsed(a: Athlete, bpm: number, contact: boolean | null) {
  if (bpm < 25 || bpm > 250) return;
  const t = now();
  a.last = { bpm, t, contact };
  a.acc.add(bpm, t, session.state === 'running');
}

async function readdStraps() {
  if (demoMode) return toast('Leave demo mode to pair real straps.');
  const roster = store.getRoster();
  const known = await rememberedStraps();
  const todo = known.filter((d) => roster[d.id] && !athletes.some((a) => a.id === d.id));
  if (!known.length) {
    const names = Object.values(roster).sort((x, y) => y.lastSeen - x.lastSeen).slice(0, 8).map((r) => r.profile.name);
    toast(names.length
      ? `Chrome needs you to pick each strap again. Click Add strap. ${names.join(', ')} will get their names back automatically.`
      : 'No saved straps yet. Pair them once with Add strap.', 9000);
    return;
  }
  if (!todo.length) return toast('Every saved strap is already on the wall.');
  const room = Math.max(0, limit() - athletes.length);
  if (todo.length > room) openPro(`The free version shows up to ${CONFIG.FREE_ATHLETE_LIMIT} athletes.`);
  // Add every tile first, then connect them together, so one strap out of range does not hold up the rest.
  await Promise.all(todo.slice(0, room).map((d) => connectDevice(d, false, true)));
}

/* ---------- demo ---------- */

function startDemo() {
  if (athletes.some((a) => a.source.kind === 'ble')) {
    toast('Remove real straps before starting the demo, so the two never mix.');
    return;
  }
  demoMode = true;
  document.body.classList.add('is-demo');
  $('demo-banner').hidden = false;
  const sp = Number(params.get('speed'));
  if (sp > 0) setSpeed(sp);
  demoStart = now();
  const n = Math.min(store.isPro() ? 6 : CONFIG.FREE_ATHLETE_LIMIT, DEMO_ROSTER.length);
  for (let i = 0; i < n; i++) addDemoAthlete();
  const tickMs = 1000 / (sp > 0 ? Math.min(120, sp) : 1);
  demoTimer = setInterval(demoTick, tickMs);
  demoTick();
  track('demo_start');
  toast('Demo running. Press Start to begin a simulated class.');
}

function addDemoAthlete() {
  if (athletes.length >= limit()) {
    openPro(`The free version shows up to ${CONFIG.FREE_ATHLETE_LIMIT} athletes. This is the same in demo mode.`);
    return;
  }
  const d = DEMO_ROSTER.find((r) => !athletes.some((a) => a.id === r.id));
  if (!d) return toast('All simulated athletes are already on the wall.');
  const a = addAthlete(d.id, 'Simulated strap', { ...d.profile, name: d.profile.name }, { kind: 'demo', demo: d, state: { hr: d.restHr + 8, energyKj: 0 } });
  a.status = 'live';
}

function demoTick() {
  const t = (now() - demoStart) / 1000;
  for (const a of athletes) {
    if (a.source.kind !== 'demo') continue;
    const { demo, state } = a.source;
    if (inDropout(demo, t)) {
      if (a.status === 'live') setStatus(a, 'reconnecting');
      continue;
    }
    if (a.status !== 'live') setStatus(a, 'live');
    onPacket(a, stepDemo(demo, state, t, 1, demoRand));
  }
}

function leaveDemo() {
  if (demoTimer) clearInterval(demoTimer);
  demoTimer = null;
  for (const a of [...athletes]) if (a.source.kind === 'demo') removeAthlete(a);
  demoMode = false;
  setSpeed(1);
  document.body.classList.remove('is-demo');
  $('demo-banner').hidden = true;
  resetSession();
}

/* ---------- session ---------- */

function startPause() {
  if (session.state === 'idle') {
    session.state = 'running';
    session.startedAt = Date.now();
    session.elapsedBefore = 0;
    session.resumedAt = now();
    athletes.forEach((a) => { a.acc.reset(); });
    departed = [];
    lastPhaseKey = '';
    track('session_start', { athletes: athletes.length, demo: demoMode ? 1 : 0 });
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
  syncWakeLock();
}

function endSession() {
  if (session.state === 'idle') return;
  const durationSec = elapsedMs() / 1000;
  session.elapsedBefore = elapsedMs();
  session.state = 'paused';
  const brand = store.getBrand();
  lastSummary = {
    id: `s${session.startedAt}`,
    startedAt: session.startedAt,
    durationSec,
    demo: demoMode,
    gymName: store.isPro() ? brand.gymName : '',
    athletes: [
      ...athletes.map((a) => summarizeAthlete(a.profile, a.strapName, maxHrFor(a.profile), a.acc.stats)),
      ...departed,
    ],
  };
  let saved = false;
  if (store.isPro() && !demoMode) saved = store.addHistory(lastSummary);
  showSummary(lastSummary, saved);
  updateButtons();
  syncWakeLock();
  track('session_end', { athletes: athletes.length, minutes: Math.round(durationSec / 60), demo: demoMode ? 1 : 0 });
}

function resetSession() {
  departed = [];
  session.state = 'idle';
  session.elapsedBefore = 0;
  session.startedAt = 0;
  athletes.forEach((a) => a.acc.reset());
  updateButtons();
  void syncWakeLock();
}

function updateButtons() {
  const start = $<HTMLButtonElement>('btn-start');
  start.disabled = athletes.length === 0 && session.state === 'idle';
  start.textContent = session.state === 'idle' ? 'Start' : session.state === 'running' ? 'Pause' : 'Resume';
  start.setAttribute('aria-pressed', String(session.state === 'running'));
  $<HTMLButtonElement>('btn-end').disabled = session.state === 'idle';
  $('btn-add').textContent = demoMode ? 'Add athlete' : 'Add strap';
  document.body.dataset.session = session.state;
}

/* ---------- clock + render loop ---------- */

/** Keep the laptop screen on while a class is running, so the TV never goes dark mid-set. */
async function syncWakeLock() {
  const want = session.state === 'running' && document.visibilityState === 'visible';
  const wl = (navigator as Navigator & { wakeLock?: { request(t: 'screen'): Promise<{ release(): Promise<void>; addEventListener(e: string, f: () => void): void }> } }).wakeLock;
  if (want && !wakeLock && wl && !wakeLockPending) {
    wakeLockPending = true;
    try {
      const lock = await wl.request('screen');
      if (session.state !== 'running') {
        // Paused or ended while the request was pending.
        lock.release().catch(() => {});
      } else {
        wakeLock = lock;
        lock.addEventListener('release', () => { if (wakeLock === lock) wakeLock = null; });
      }
    } catch {
      if (!wakeLockWarned) {
        wakeLockWarned = true;
        toast('This laptop may dim the screen during class. Turn off sleep in power settings to be safe.', 7000);
      }
    } finally {
      wakeLockPending = false;
    }
  } else if (!want && wakeLock) {
    const l = wakeLock;
    wakeLock = null;
    l.release().catch(() => {});
  }
}

function beepOnce(freq: number) {
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    audioCtx ??= new Ctx();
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

function renderClock() {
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
  if (plan.enabled) {
    const p = intervalPhase(plan, e);
    document.body.dataset.phase = p.phase;
    const key = `${p.phase}${p.round}`;
    if (key !== lastPhaseKey && lastPhaseKey && session.state === 'running' && beep) beepOnce(p.phase === 'work' ? 880 : 440);
    lastPhaseKey = key;
    if (p.phase === 'done') {
      main.textContent = formatDuration(e);
      sub.textContent = 'Intervals done';
    } else {
      main.textContent = formatDuration(Math.ceil(p.remainingSec));
      const label = p.phase === 'warmup' ? 'Warm up' : `${p.phase === 'work' ? 'Work' : 'Rest'} · round ${p.round} of ${p.rounds}`;
      sub.textContent = `${label} · ${formatDuration(e)} total${session.state === 'paused' ? ' · paused' : ''}`;
    }
  } else {
    main.textContent = formatDuration(e);
    sub.textContent = session.state === 'paused' ? 'Paused' : 'Class running';
  }
}

function loop() {
  const t = now();
  for (const a of athletes) renderTile(a, t);
  renderClock();
}

/* ---------- dialogs ---------- */

function openAthlete(a: Athlete, isNew = false) {
  editing = a;
  const f = $<HTMLFormElement>('form-athlete');
  const p = a.profile;
  (f.elements.namedItem('name') as HTMLInputElement).value = p.name;
  (f.elements.namedItem('age') as HTMLInputElement).value = p.age?.toString() ?? '';
  (f.elements.namedItem('maxHr') as HTMLInputElement).value = p.maxHrOverride?.toString() ?? '';
  (f.elements.namedItem('weight') as HTMLInputElement).value = p.weightKg?.toString() ?? '';
  (f.elements.namedItem('sex') as HTMLSelectElement).value = p.sex;
  $('athlete-strap').textContent = a.source.kind === 'demo'
    ? 'Simulated athlete (demo mode)'
    : `${isNew ? 'New strap: ' : 'Strap: '}${a.strapName}${a.status === 'lost' ? '. Not connected, retrying.' : ''}`;
  $('athlete-remove').textContent = a.status === 'lost' ? 'Remove' : 'Remove from wall';
  ($('dlg-athlete') as HTMLDialogElement).showModal();
  if (a.status === 'lost' && a.source.kind === 'ble') a.source.strap.retryNow();
}

function numOrNull(v: string, lo: number, hi: number) {
  const n = Number(v);
  return v.trim() !== '' && Number.isFinite(n) && n >= lo && n <= hi ? n : null;
}

function saveAthlete() {
  if (!editing) return;
  const f = $<HTMLFormElement>('form-athlete');
  const val = (n: string) => (f.elements.namedItem(n) as HTMLInputElement).value;
  editing.profile = {
    name: val('name').trim().slice(0, 24) || editing.profile.name,
    age: numOrNull(val('age'), 8, 99),
    maxHrOverride: numOrNull(val('maxHr'), 100, 240),
    weightKg: numOrNull(val('weight'), 20, 250),
    sex: val('sex') as Sex,
  };
  if (editing.source.kind === 'ble') {
    store.saveRosterEntry(editing.id, { profile: editing.profile, strapName: editing.strapName, lastSeen: Date.now() });
  }
  renderTile(editing, now());
}

function openPro(reason = '') {
  $('pro-reason').textContent = reason || (store.isPro() ? 'Pro is active on this laptop. Thank you.' : 'For coaches who run this every week.');
  document.querySelectorAll('.free-limit').forEach((e) => (e.textContent = String(CONFIG.FREE_ATHLETE_LIMIT)));
  $('pro-price').textContent = CONFIG.pro.priceLabel;
  const help = $('pro-help');
  if (CONFIG.pro.supportEmail) {
    help.replaceChildren('Lost your key or paid and did not get one? Email ', h('a', { href: `mailto:${CONFIG.pro.supportEmail}` }, CONFIG.pro.supportEmail), '.');
    help.hidden = false;
  } else {
    help.hidden = true;
  }
  const pay = $<HTMLAnchorElement>('pro-pay');
  $('pro-how').textContent = CONFIG.pro.paypalLink
    ? 'Pay through PayPal and you get a key by email. Paste it here. The key is checked on this laptop, so it works offline.'
    : 'Pro opens soon. If you already have a key, paste it here.';
  if (CONFIG.pro.paypalLink) {
    pay.href = CONFIG.pro.paypalLink;
    pay.hidden = false;
    $('pro-pay-missing').hidden = true;
  } else {
    pay.removeAttribute('href');
    pay.hidden = true;
    $('pro-pay-missing').hidden = false;
    console.info('HR Wall: set CONFIG.pro.paypalLink in src/config.ts to turn on payments.');
  }
  $<HTMLInputElement>('pro-key').value = store.getLicense();
  $('pro-msg').textContent = store.isPro() ? 'Active.' : '';
  ($('dlg-pro') as HTMLDialogElement).showModal();
  track('pro_open');
}

function activatePro(e: Event) {
  const raw = $<HTMLInputElement>('pro-key').value;
  if (!raw.trim()) return;
  e.preventDefault();
  if (!isValidKey(raw)) {
    $('pro-msg').textContent = 'That key does not look right. Check for typos; it starts with HRW.';
    return;
  }
  store.setLicense(formatKey(normalizeKey(raw)));
  $('pro-msg').textContent = 'Pro is active on this laptop.';
  applyBrand();
  track('pro_activated');
  setTimeout(() => ($('dlg-pro') as HTMLDialogElement).close(), 900);
}

function openBrand() {
  if (!store.isPro()) return openPro('Branding is part of Pro.');
  const b = store.getBrand();
  const f = $<HTMLFormElement>('form-brand');
  (f.elements.namedItem('gymName') as HTMLInputElement).value = b.gymName;
  (f.elements.namedItem('accent') as HTMLInputElement).value = b.accent;
  (f.elements.namedItem('logo') as HTMLInputElement).value = '';
  $('brand-msg').textContent = b.logo ? 'A logo is saved.' : '';
  ($('dlg-brand') as HTMLDialogElement).showModal();
}

async function saveBrand() {
  const f = $<HTMLFormElement>('form-brand');
  const b = store.getBrand();
  b.gymName = (f.elements.namedItem('gymName') as HTMLInputElement).value.trim().slice(0, 40);
  b.accent = (f.elements.namedItem('accent') as HTMLInputElement).value;
  const file = (f.elements.namedItem('logo') as HTMLInputElement).files?.[0];
  if (file) {
    if (file.size > 200 * 1024) {
      toast('That logo is over 200 KB. Use a smaller PNG or SVG.');
    } else {
      b.logo = await new Promise<string>((res) => {
        const r = new FileReader();
        r.onload = () => res(String(r.result));
        r.readAsDataURL(file);
      });
    }
  }
  if (!store.setBrand(b)) toast('Could not save branding. Browser storage may be full.');
  applyBrand();
}

function applyBrand() {
  const pro = store.isPro();
  const b = store.getBrand();
  document.documentElement.style.setProperty('--accent', pro ? b.accent : '#ff5a36');
  document.body.classList.toggle('branded', pro && !!b.accent && b.accent.toLowerCase() !== '#ff5a36');
  $('brand-name').textContent = pro && b.gymName ? b.gymName : 'HR Wall';
  const logo = $<HTMLImageElement>('brand-logo');
  if (pro && b.logo) {
    logo.src = b.logo;
    logo.hidden = false;
  } else {
    logo.hidden = true;
  }
}

function showSummary(s: SessionSummary, saved: boolean) {
  $('summary-meta').textContent = `${new Date(s.startedAt).toLocaleString()} · ${formatDuration(s.durationSec)} · ${s.athletes.length} athlete${s.athletes.length === 1 ? '' : 's'}${s.demo ? ' · DEMO, simulated data' : ''}`;
  const t = $('summary-table');
  const head = h('tr', {}, ...['Athlete', 'Avg', 'Peak', 'Rest', 'Z1', 'Z2', 'Z3', 'Z4', 'Z5', 'Z3+ min', 'kcal'].map((x) => h('th', { scope: 'col' }, x)));
  const rows = s.athletes.map((a) => h('tr', {},
    h('th', { scope: 'row' }, a.name, ...(a.leftEarly ? [h('br'), h('small', { class: 'left-early' }, 'left early')] : [])),
    h('td', {}, a.avgBpm ? String(a.avgBpm) : '--'),
    h('td', {}, a.peakBpm ? String(a.peakBpm) : '--'),
    ...a.zoneMinutes.map((m, z) => h('td', { class: `zc z${z}` }, m.toFixed(1))),
    h('td', {}, a.effortMinutes.toFixed(1)),
    h('td', {}, `${Math.round(a.kcal)}${a.kcalRough ? '*' : ''}`),
  ));
  t.replaceChildren(h('thead', {}, head), h('tbody', {}, ...rows));
  const notes: string[] = [window.innerWidth > 480 ? 'Zone columns are minutes.' : 'Zone minutes are in the CSV and the image.'];
  if (s.athletes.some((a) => a.kcalRough)) notes.push('* Rough calories. Add age, weight and sex on the tile for a better estimate.');
  if (saved) notes.push('Saved to session history on this laptop.');
  else if (!store.isPro() && !s.demo) notes.push('Pro keeps a history of every class on this laptop.');
  if (s.demo) notes.push('Demo sessions are never saved to history.');
  $('summary-note').textContent = notes.join(' ');
  $('sum-share').hidden = typeof navigator.canShare !== 'function';
  ($('dlg-summary') as HTMLDialogElement).showModal();
}

async function summaryImage(s: SessionSummary) {
  return renderShareImage(s, store.getBrand(), { pro: store.isPro() });
}

function openHistory() {
  if (!store.isPro()) return openPro('Session history is part of Pro.');
  const list = $('history-list');
  const items = store.getHistory();
  if (!items.length) {
    list.replaceChildren(h('li', { class: 'muted' }, 'No saved classes yet. End a session and it lands here.'));
  } else {
    list.replaceChildren(...items.map((s) => {
      const csv = h('button', { class: 'btn small', type: 'button' }, 'CSV');
      const img = h('button', { class: 'btn small', type: 'button' }, 'Image');
      const view = h('button', { class: 'btn small', type: 'button' }, 'View');
      const del = h('button', { class: 'btn small danger', type: 'button', 'aria-label': 'Delete this session' }, 'Delete');
      csv.onclick = () => download(exportFileName(s, 'csv'), csvBlob(s));
      img.onclick = async () => download(exportFileName(s, 'png'), await summaryImage(s));
      view.onclick = () => {
        ($('dlg-history') as HTMLDialogElement).close();
        lastSummary = s;
        showSummary(s, true);
      };
      del.onclick = () => {
        if (confirm('Delete this class from history? This cannot be undone.')) {
          store.deleteHistory(s.id);
          openHistory();
        }
      };
      return h('li', {},
        h('span', {}, h('strong', {}, new Date(s.startedAt).toLocaleString()), ` · ${formatDuration(s.durationSec)} · ${s.athletes.map((a) => a.name).join(', ')}`),
        h('span', { class: 'history-actions' }, view, csv, img, del));
    }));
  }
  const d = $('dlg-history') as HTMLDialogElement;
  if (!d.open) d.showModal();
}

function openIntervals() {
  const p = store.getIntervals();
  const f = $<HTMLFormElement>('form-intervals');
  (f.elements.namedItem('enabled') as HTMLInputElement).checked = p.enabled;
  (f.elements.namedItem('beep') as HTMLInputElement).checked = beep;
  for (const k of ['warmupSec', 'workSec', 'restSec', 'rounds'] as const) {
    (f.elements.namedItem(k) as HTMLInputElement).value = String(p[k]);
  }
  ($('dlg-intervals') as HTMLDialogElement).showModal();
}

function saveIntervals() {
  const f = $<HTMLFormElement>('form-intervals');
  const n = (k: string, lo: number, hi: number, d: number) => numOrNull((f.elements.namedItem(k) as HTMLInputElement).value, lo, hi) ?? d;
  const cur = store.getIntervals();
  store.setIntervals({
    enabled: (f.elements.namedItem('enabled') as HTMLInputElement).checked,
    warmupSec: n('warmupSec', 0, 1800, cur.warmupSec),
    workSec: n('workSec', 5, 1800, cur.workSec),
    restSec: n('restSec', 0, 1800, cur.restSec),
    rounds: n('rounds', 1, 99, cur.rounds),
  });
  beep = (f.elements.namedItem('beep') as HTMLInputElement).checked;
}

async function openCheck() {
  const d = $('dlg-check') as HTMLDialogElement;
  d.showModal();
  await renderCheck($('check-full'), {
    liveCount: athletes.filter((a) => a.source.kind === 'ble' && a.status === 'live').length,
    rememberSupported: 'getDevices' in (navigator.bluetooth ?? {}),
  });
}

/* ---------- menu + fullscreen ---------- */

function toggleMenu(open?: boolean) {
  const menu = $('menu');
  const btn = $('btn-menu');
  const show = open ?? menu.hidden;
  menu.hidden = !show;
  btn.setAttribute('aria-expanded', String(show));
  if (show) (menu.querySelector('button') as HTMLButtonElement)?.focus();
}

async function toggleFullscreen() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    toast('Fullscreen was blocked. Press F11, or Ctrl+Cmd+F on a Mac.');
  }
}

let idleTimer: ReturnType<typeof setTimeout> | null = null;
function wake() {
  document.body.classList.remove('idle');
  if (idleTimer) clearTimeout(idleTimer);
  if (document.fullscreenElement) idleTimer = setTimeout(() => document.body.classList.add('idle'), 3000);
}

/* ---------- wiring ---------- */

function init() {
  initAnalytics();
  applyBrand();
  updateButtons();
  layoutGrid();

  $('btn-add').onclick = pairStrap;
  $('empty-add').onclick = pairStrap;
  $('empty-demo').onclick = startDemo;
  $('leave-demo').onclick = leaveDemo;
  $('btn-start').onclick = startPause;
  $('btn-end').onclick = endSession;
  $('btn-menu').onclick = (e) => { e.stopPropagation(); toggleMenu(); };
  document.addEventListener('click', (e) => {
    if (!$('menu').hidden && !(e.target as HTMLElement).closest('#menu')) toggleMenu(false);
  });
  $('menu').addEventListener('keydown', (e) => {
    const items = [...$('menu').querySelectorAll<HTMLButtonElement>('button')];
    const i = items.indexOf(document.activeElement as HTMLButtonElement);
    if (e.key === 'ArrowDown') { e.preventDefault(); items[(i + 1) % items.length].focus(); }
    if (e.key === 'ArrowUp') { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
    if (e.key === 'Escape') { toggleMenu(false); $('btn-menu').focus(); }
  });
  $('menu').addEventListener('click', (e) => {
    const act = (e.target as HTMLElement).closest('button')?.dataset.act;
    toggleMenu(false);
    if (act === 'fullscreen') toggleFullscreen();
    if (act === 'intervals') openIntervals();
    if (act === 'readd') readdStraps();
    if (act === 'check') openCheck();
    if (act === 'history') openHistory();
    if (act === 'brand') openBrand();
    if (act === 'pro') openPro();
  });

  const athleteDlg = $('dlg-athlete') as HTMLDialogElement;
  athleteDlg.addEventListener('close', () => {
    if (athleteDlg.returnValue === 'save') saveAthlete();
    editing = null;
  });
  $('athlete-remove').onclick = () => {
    if (!editing) return;
    const a = editing;
    if (session.state !== 'idle' && !confirm(`Remove ${a.profile.name} from the wall? Their numbers so far stay in this session's summary.`)) return;
    athleteDlg.close('cancel');
    removeAthlete(a);
    toast(`${a.profile.name} removed.`);
  };

  $('form-pro').addEventListener('submit', activatePro);
  $('form-brand').addEventListener('submit', () => void saveBrand());
  $('brand-clear').onclick = () => {
    const b = store.getBrand();
    b.logo = '';
    store.setBrand(b);
    applyBrand();
    $('brand-msg').textContent = 'Logo cleared.';
  };
  const intDlg = $('dlg-intervals') as HTMLDialogElement;
  intDlg.addEventListener('close', () => intDlg.returnValue === 'save' && saveIntervals());
  $('history-close').onclick = () => ($('dlg-history') as HTMLDialogElement).close();
  $('check-close').onclick = () => ($('dlg-check') as HTMLDialogElement).close();

  $('sum-csv').onclick = () => lastSummary && download(exportFileName(lastSummary, 'csv'), csvBlob(lastSummary));
  $('sum-png').onclick = async () => lastSummary && download(exportFileName(lastSummary, 'png'), await summaryImage(lastSummary));
  $('sum-share').onclick = async () => {
    if (!lastSummary) return;
    const file = new File([await summaryImage(lastSummary)], exportFileName(lastSummary, 'png'), { type: 'image/png' });
    if (navigator.canShare?.({ files: [file] })) {
      try { await navigator.share({ files: [file], title: 'Class summary' }); } catch { /* cancelled */ }
    } else {
      download(file.name, file);
    }
  };
  $('sum-close').onclick = () => ($('dlg-summary') as HTMLDialogElement).close();
  $('sum-new').onclick = () => {
    ($('dlg-summary') as HTMLDialogElement).close();
    resetSession();
  };

  document.addEventListener('keydown', (e) => {
    if ((e.target as HTMLElement).closest('input, select, textarea, dialog')) return;
    if (e.key === 'f' || e.key === 'F') toggleFullscreen();
    if (e.key === ' ' && !(e.target as HTMLElement).closest('button, a')) {
      e.preventDefault();
      if (athletes.length || session.state !== 'idle') startPause();
    }
  });
  document.addEventListener('fullscreenchange', () => {
    document.body.classList.toggle('tv', !!document.fullscreenElement);
    wake();
    requestAnimationFrame(layoutGrid);
  });
  ['mousemove', 'keydown', 'pointerdown'].forEach((ev) => document.addEventListener(ev, wake, { passive: true }));
  window.addEventListener('resize', layoutGrid);
  document.addEventListener('visibilitychange', () => void syncWakeLock());
  window.addEventListener('beforeunload', (e) => {
    if (session.state !== 'idle' && !demoMode) e.preventDefault();
  });

  renderCheck($('check-inline'), { liveCount: 0, rememberSupported: false }, true);
  if (params.has('demo')) startDemo();
  if (location.hash === '#pro') openPro();
  setInterval(loop, 250);
  loop();

  // Expose read-only state for e2e tests. Harmless in production.
  (window as unknown as { __hrw: unknown }).__hrw = { athletes, session, isDemo: () => demoMode };
}

init();
