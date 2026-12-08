import { now } from '../core/clock';
import type { Sex } from '../core/hr/zones';
import { renderCheck } from './check';
import { $ } from './dom';
import { m, t } from './i18n';
import { sound } from './sessionCtl';
import { athletes, type Athlete } from './state';
import * as store from './store';
import { renderTile } from './tiles';

let editing: Athlete | null = null;

export const dlg = (id: string) => $(id) as HTMLDialogElement;
const field = (f: HTMLFormElement, n: string) => f.elements.namedItem(n) as HTMLInputElement;

export function numOrNull(v: string, lo: number, hi: number) {
  const n = Number(v);
  return v.trim() !== '' && Number.isFinite(n) && n >= lo && n <= hi ? n : null;
}

export function editingAthlete() {
  return editing;
}

export function openAthlete(a: Athlete, isNew = false) {
  editing = a;
  const f = $<HTMLFormElement>('form-athlete');
  const p = a.profile;
  field(f, 'name').value = p.name;
  field(f, 'age').value = p.age?.toString() ?? '';
  field(f, 'maxHr').value = p.maxHrOverride?.toString() ?? '';
  field(f, 'weight').value = p.weightKg?.toString() ?? '';
  field(f, 'sex').value = p.sex;
  const d = m.app.athlete;
  const strap = t(isNew ? d.newStrap : d.strap, { strap: a.strapName });
  $('athlete-strap').textContent = a.source.kind === 'demo' ? d.demoStrap : a.status === 'lost' ? t(d.notConnected, { text: strap }) : strap;
  $('athlete-remove').textContent = a.status === 'lost' ? d.removeShort : d.remove;
  dlg('dlg-athlete').showModal();
  if (a.status === 'lost' && a.source.kind === 'ble') a.source.strap.retryNow();
}

export function closeAthlete(save: boolean) {
  if (save && editing) {
    const f = $<HTMLFormElement>('form-athlete');
    const val = (n: string) => field(f, n).value;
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
  editing = null;
}

export function openIntervals() {
  const p = store.getIntervals();
  const f = $<HTMLFormElement>('form-intervals');
  field(f, 'enabled').checked = p.enabled;
  field(f, 'beep').checked = sound.beep;
  for (const k of ['warmupSec', 'workSec', 'restSec', 'rounds'] as const) field(f, k).value = String(p[k]);
  dlg('dlg-intervals').showModal();
}

export function saveIntervals() {
  const f = $<HTMLFormElement>('form-intervals');
  const n = (k: string, lo: number, hi: number, d: number) => numOrNull(field(f, k).value, lo, hi) ?? d;
  const cur = store.getIntervals();
  store.setIntervals({
    enabled: field(f, 'enabled').checked,
    warmupSec: n('warmupSec', 0, 1800, cur.warmupSec),
    workSec: n('workSec', 5, 1800, cur.workSec),
    restSec: n('restSec', 0, 1800, cur.restSec),
    rounds: n('rounds', 1, 99, cur.rounds),
  });
  sound.beep = field(f, 'beep').checked;
}

export async function openCheck() {
  dlg('dlg-check').showModal();
  await renderCheck($('check-full'), {
    liveCount: athletes.filter((a) => a.source.kind === 'ble' && a.status === 'live').length,
    rememberSupported: 'getDevices' in (navigator.bluetooth ?? {}),
  });
}
