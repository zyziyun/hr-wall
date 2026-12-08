import type { LinkStatus } from '../hr/ble';
import { effortMinutes } from '../hr/session';
import { calorieInputsComplete, maxHrFor, percentOfMax, zoneFor, ZONE_NAMES } from '../hr/zones';
import { $, h } from './dom';
import { app, athletes, STALE_MS, type Athlete, type TileEls } from './state';

/**
 * One lane per athlete: who, BPM, zone with a Z1 to Z5 track, and minutes.
 * The DOM is built once per athlete and only text and attributes change after that.
 */

const STATUS_TEXT: Record<LinkStatus, string> = {
  connecting: 'Connecting',
  live: 'Live',
  reconnecting: 'Reconnecting',
  lost: 'Lost, still trying',
  closed: 'Removed',
};

/** A stable hue per name, so each person keeps their color mark between classes. */
export function hueFor(name: string): number {
  let x = 0;
  for (const ch of name) x = (x * 31 + ch.charCodeAt(0)) % 360;
  return x;
}

export function initialsFor(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  const first = [...parts[0]][0] ?? '?';
  const second = parts.length > 1 ? [...parts[parts.length - 1]][0] ?? '' : '';
  return (first + second).toUpperCase();
}

export function buildTile(onEdit: () => void): TileEls {
  const avatar = h('span', { class: 'avatar', 'aria-hidden': 'true' });
  const name = h('span', { class: 'name' });
  const status = h('span', { class: 'status' });
  const battery = h('span', { class: 'battery' });
  const bpm = h('span', { class: 'num' }, '--');
  const pct = h('span', { class: 'pctnum' });
  const zone = h('span', { class: 'zone-label' });
  const segs = [1, 2, 3, 4, 5].map((z) => h('i', { class: `seg z${z}` }, `Z${z}`));
  const effort = h('strong', { class: 'effort' });
  const kcal = h('span', { class: 'kcal' });
  const zmins = [1, 2, 3, 4, 5].map((z) => h('span', { class: `zm z${z}` }));
  const alert = h('div', { class: 'tile-alert', role: 'note' });
  const editLabel = h('span', { class: 'sr' });
  const edit = h('button', { type: 'button', class: 'tile-edit' }, editLabel);
  edit.addEventListener('click', onEdit);

  const root = h('div', { class: 'tile' },
    h('div', { class: 'who' }, avatar, h('div', { class: 'who-text' }, name, h('span', { class: 'badges' }, status, battery))),
    h('div', { class: 'bpm' }, bpm, h('span', { class: 'unit' }, 'bpm')),
    h('div', { class: 'zonecol' },
      h('div', { class: 'zone-head' }, zone, pct),
      h('div', { class: 'track', 'aria-hidden': 'true' }, ...segs, h('i', { class: 'track-marker' })),
    ),
    h('div', { class: 'stats' },
      h('div', { class: 'effort-row' }, effort, h('span', { class: 'effort-unit' }, 'min Z3+')),
      kcal,
      h('div', { class: 'zmins', 'aria-hidden': 'true' }, ...zmins),
    ),
    alert,
    edit,
  );
  return { root, avatar, name, status, battery, bpm, pct, zone, effort, kcal, zmins, alert, editLabel, labelKey: '' };
}

export function renderTile(a: Athlete, t: number) {
  const el = a.el;
  const maxHr = maxHrFor(a.profile);
  const stale = !a.last || t - a.last.t > STALE_MS;
  const showBpm = a.status === 'live' && !stale && !!a.last;
  const bpm = showBpm ? a.last!.bpm : null;
  const z = bpm !== null ? zoneFor(bpm, maxHr) : -1;
  const pct = bpm !== null ? percentOfMax(bpm, maxHr) : null;
  const demo = a.source.kind === 'demo';

  el.root.dataset.id = a.id;
  el.root.dataset.zone = String(z);
  el.root.dataset.status = showBpm ? 'live' : a.status === 'live' ? 'stale' : a.status;
  el.root.style.setProperty('--hue', String(hueFor(a.profile.name)));
  // 0 at 50% of max, 1 at 100%: the marker's position on the Z1 to Z5 track
  el.root.style.setProperty('--fill', pct !== null ? String(Math.max(0, Math.min(1, (pct - 50) / 50))) : '0');

  el.avatar.textContent = initialsFor(a.profile.name);
  el.name.textContent = a.profile.name;
  // Long names step down a size and wrap instead of being cut off.
  el.name.dataset.long = a.profile.name.length > 12 ? (a.profile.name.length > 18 ? '2' : '1') : '0';
  el.status.textContent = a.status === 'live' && stale
    ? (a.last ? 'No signal' : 'Waiting for data')
    : demo && a.status === 'live' ? 'Simulated' : STATUS_TEXT[a.status];
  el.status.dataset.s = a.status === 'live' && stale ? 'stale' : demo && a.status === 'live' ? 'demo' : a.status;
  el.battery.textContent = a.battery !== null && a.battery <= 20 ? `Battery ${a.battery}%` : '';
  el.bpm.textContent = bpm !== null ? String(bpm) : '--';
  el.pct.textContent = pct !== null ? `${pct}%` : '';
  el.zone.textContent = z > 0 ? `Z${z} ${ZONE_NAMES[z]}` : z === 0 ? ZONE_NAMES[0] : '';

  const s = a.acc.stats;
  el.effort.textContent = effortMinutes(s).toFixed(1);
  el.zmins.forEach((m, i) => { m.textContent = `Z${i + 1} ${(s.zoneSeconds[i + 1] / 60).toFixed(1)}`; });
  const rough = !calorieInputsComplete(a.profile);
  el.kcal.textContent = `${rough ? '~' : ''}${Math.round(s.kcal)} kcal`;
  el.kcal.title = rough ? 'Rough estimate. Add age, weight and sex for a better one.' : 'Estimated from heart rate with the Keytel 2005 equation';

  let alert = '';
  if (a.status === 'live' && a.last && a.last.contact === false) alert = 'Check strap contact: wet the pads';
  else if (a.status === 'live' && a.last && stale) alert = 'No heart rate for a few seconds. Check the strap is on and wet.';
  else if (a.status === 'reconnecting') alert = 'Strap dropped. Reconnecting on its own.';
  else if (a.status === 'lost') alert = 'Out of range or strap off. Still trying. Click to retry or remove.';
  el.alert.textContent = alert;
  el.alert.hidden = !alert;

  // Only rewrite the label when something a listener cares about changes, not on every beat.
  const key = `${a.profile.name}|${z}|${bpm === null ? '' : Math.round(bpm / 5)}|${el.status.textContent}|${alert}`;
  if (key !== el.labelKey) {
    el.labelKey = key;
    el.editLabel.textContent = `Edit ${a.profile.name}${demo ? ', simulated athlete' : ''}. ${z >= 0 ? `About ${Math.round(bpm! / 5) * 5} bpm, ${el.zone.textContent}` : el.status.textContent}.${alert ? ' ' + alert + '.' : ''}`;
  }
}

const PHONE = window.matchMedia('(max-width: 760px)');

/** Lanes stack in one column; two columns on wide screens once there are 6 or more. */
export function layoutGrid() {
  const grid = $('grid');
  const n = athletes.length;
  grid.dataset.count = String(n);
  $('empty').hidden = n > 0;
  grid.hidden = n === 0;
  if (!n) return;
  const cols = n >= 6 && grid.clientWidth >= 1400 ? 2 : 1;
  grid.dataset.cols = String(cols);
  // Under about 1000 px a lane is too short and wide for four columns of content, so it stacks.
  grid.dataset.shape = PHONE.matches ? 'phone' : grid.clientWidth / cols < 1000 ? 'stacked' : 'wide';
  grid.style.gridTemplateColumns = `repeat(${cols}, minmax(0, 1fr))`;
  grid.style.gridTemplateRows = `repeat(${Math.ceil(n / cols)}, minmax(0, 1fr))`;
}

/** In ranked mode lanes are ordered by effort minutes, highest first, with a rank badge. */
export function applyRanking() {
  const order = app.ranked
    ? [...athletes].sort((x, y) => effortMinutes(y.acc.stats) - effortMinutes(x.acc.stats))
    : athletes;
  order.forEach((a, i) => {
    a.el.root.style.order = String(i);
    if (app.ranked) a.el.avatar.dataset.rank = String(i + 1);
    else delete a.el.avatar.dataset.rank;
  });
}
