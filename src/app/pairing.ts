import { track } from '../analytics';
import { CONFIG } from '../core/config';
import { bluetoothSupport, chooseStrap, rememberedStraps, Strap } from './ble';
import type { Profile } from '../core/hr/zones';
import { addAthlete, defaultName, ingest, removeAthlete, setStatus } from './athletes';
import { addDemoAthlete } from './demoRunner';
import { openAthlete, openCheck } from './dialogs';
import { toast } from './dom';
import { openPro } from './pro';
import { app, athletes, limit, type Athlete } from './state';
import * as store from './store';

const FREE_CAP_MSG = () => `The free version shows up to ${CONFIG.FREE_ATHLETE_LIMIT} athletes.`;

export async function pairStrap() {
  if (app.demoMode) return addDemoAthlete();
  if (!bluetoothSupport().supported) return void openCheck();
  if (athletes.length >= limit()) return openPro(FREE_CAP_MSG());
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

export async function connectDevice(device: BluetoothDevice, askName: boolean, remembered = false) {
  if (athletes.some((a) => a.id === device.id)) {
    toast(`${device.name ?? 'That strap'} is already on the wall.`);
    return;
  }
  const saved = store.getRoster()[device.id];
  const profile: Profile = saved?.profile ?? { name: defaultName(device.name ?? ''), age: null, maxHrOverride: null, weightKg: null, sex: 'unspecified' };
  let a: Athlete | null = null;
  const strap = new Strap(device, {
    onMeasurement: (m) => a && ingest(a, m.bpm, m.contactDetected),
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

export async function readdStraps() {
  if (app.demoMode) return toast('Leave demo mode to pair real straps.');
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
  if (todo.length > room) openPro(FREE_CAP_MSG());
  // Add every tile first, then connect them together, so one strap out of range does not hold up the rest.
  await Promise.all(todo.slice(0, room).map((d) => connectDevice(d, false, true)));
}
