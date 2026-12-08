import type { LinkStatus } from './ble';
import { effortMinutes } from '../core/hr/session';
import { calorieInputsComplete, maxHrFor, percentOfMax, zoneFor } from '../core/hr/zones';
import { chooseLayout, WIDE_MIN_W } from '../core/layout';
import { $, h } from './dom';
import { m, t } from './i18n';
import { app, athletes, STALE_MS, type Athlete, type TileEls } from './state';

/**
 * One lane per athlete: who, BPM, zone with a Z1 to Z5 track, and minutes.
 * The DOM is built once per athlete and only text and attributes change after that.
 */

const statusText = (s: LinkStatus) => m.app.tile.status[s];

/** "Z3 Aerobic", or just the name for resting. */
export const zoneLabel = (z: number) => (z > 0 ? `Z${z} ${m.zones[z]}` : z === 0 ? m.zones[0] : '');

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
    h('div', { class: 'bpm' }, bpm, h('span', { class: 'unit', 'data-i18n': 'app.tile.bpm' }, m.app.tile.bpm)),
    h('div', { class: 'zonecol' },
      h('div', { class: 'zone-head' }, zone, pct),
      h('div', { class: 'track', 'aria-hidden': 'true' }, ...segs, h('i', { class: 'track-marker' })),
    ),
    h('div', { class: 'stats' },
      h('div', { class: 'effort-row' }, effort, h('span', { class: 'effort-unit', 'data-i18n': 'app.tile.effortUnit' }, m.app.tile.effortUnit)),
      kcal,
      h('div', { class: 'zmins', 'aria-hidden': 'true' }, ...zmins),
    ),
    alert,
    edit,
  );
  return { root, avatar, name, status, battery, bpm, pct, zone, effort, kcal, zmins, alert, editLabel, labelKey: '', fitKey: '' };
}

export function renderTile(a: Athlete, nowMs: number) {
  const el = a.el;
  const maxHr = maxHrFor(a.profile);
  const stale = !a.last || nowMs - a.last.t > STALE_MS;
  const showBpm = a.status === 'live' && !stale && !!a.last;
  const bpm = showBpm ? a.last!.bpm : null;
  const z = bpm !== null ? zoneFor(bpm, maxHr) : -1;
  const pct = bpm !== null ? percentOfMax(bpm, maxHr) : null;
  const demo = a.source.kind === 'demo';

  el.root.dataset.id = a.id;
  el.root.dataset.zone = String(z);
  el.root.dataset.status = showBpm ? 'live' : a.status === 'live' ? 'stale' : a.status;
  // 0 at 50% of max, 1 at 100%: the marker's position on the Z1 to Z5 track
  el.root.style.setProperty('--fill', pct !== null ? String(Math.max(0, Math.min(1, (pct - 50) / 50))) : '0');

  el.avatar.textContent = initialsFor(a.profile.name);
  el.name.textContent = a.profile.name;
  // Long names step down a size and wrap instead of being cut off.
  el.name.dataset.long = a.profile.name.length > 12 ? (a.profile.name.length > 18 ? '2' : '1') : '0';
  fitName(el);
  el.status.textContent = a.status === 'live' && stale
    ? (a.last ? m.app.tile.noSignal : m.app.tile.waiting)
    : demo && a.status === 'live' ? m.app.tile.simulated : statusText(a.status);
  el.status.dataset.s = a.status === 'live' && stale ? 'stale' : demo && a.status === 'live' ? 'demo' : a.status;
  el.battery.textContent = a.battery !== null && a.battery <= 20 ? t(m.app.tile.battery, { n: a.battery }) : '';
  el.bpm.textContent = bpm !== null ? String(bpm) : '--';
  el.pct.textContent = pct !== null ? `${pct}%` : '';
  el.zone.textContent = zoneLabel(z);

  const s = a.acc.stats;
  el.effort.textContent = effortMinutes(s).toFixed(1);
  el.zmins.forEach((chip, i) => { chip.textContent = `Z${i + 1} ${(s.zoneSeconds[i + 1] / 60).toFixed(1)}`; });
  const rough = !calorieInputsComplete(a.profile);
  el.kcal.textContent = t(m.app.tile.kcal, { n: `${rough ? '~' : ''}${Math.round(s.kcal)}` });
  el.kcal.title = rough ? m.app.tile.kcalRough : m.app.tile.kcalKeytel;

  let alert = '';
  if (a.status === 'live' && a.last && a.last.contact === false) alert = m.app.tile.alertContact;
  else if (a.status === 'live' && a.last && stale) alert = m.app.tile.alertStale;
  else if (a.status === 'reconnecting') alert = m.app.tile.alertReconnecting;
  else if (a.status === 'lost') alert = m.app.tile.alertLost;
  el.alert.textContent = alert;
  el.alert.hidden = !alert;

  // Only rewrite the label when something a listener cares about changes, not on every beat.
  const key = `${a.profile.name}|${z}|${bpm === null ? '' : Math.round(bpm / 5)}|${el.status.textContent}|${alert}`;
  if (key !== el.labelKey) {
    el.labelKey = key;
    const tile = m.app.tile;
    el.editLabel.textContent = [
      t(demo ? tile.editLabelDemo : tile.editLabel, { name: a.profile.name }),
      z >= 0 ? t(tile.about, { bpm: Math.round(bpm! / 5) * 5, zone: el.zone.textContent }) : el.status.textContent,
      alert,
    ].filter(Boolean).join(' ');
  }
}

/**
 * Names never break inside a word. If the longest word is wider than the name column at the CSS size,
 * step the font down until it fits, never below 18 px; past that the CSS ellipsis takes over and the
 * full name stays in the title. Only re-measured when the name or the lane size changes.
 */
function fitName(el: TileEls) {
  const n = el.name;
  const key = `${n.textContent}|${el.root.clientWidth}x${el.root.clientHeight}|${$('grid').dataset.shape}`;
  if (key === el.fitKey) return;
  el.fitKey = key;
  n.style.fontSize = '';
  n.title = '';
  let px = parseFloat(getComputedStyle(n).fontSize);
  const words = (n.textContent ?? '').split(/\s+/).filter(Boolean);
  const probe = document.createElement('span');
  probe.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;font:inherit';
  n.append(probe);
  const widest = () => Math.max(...words.map((w) => { probe.textContent = w; return probe.offsetWidth; }), 0);
  const room = n.clientWidth;
  while (room > 0 && px > 18 && widest() > room) {
    px = Math.max(18, px * 0.92);
    n.style.fontSize = `${px}px`;
  }
  probe.remove();
  if (room > 0 && widest() > room) n.title = n.textContent ?? '';
}

const PHONE = window.matchMedia('(max-width: 760px)');

/** Column count and lane shape come from the space each lane would get, see core/layout.ts. */
export function layoutGrid() {
  const grid = $('grid');
  const n = athletes.length;
  grid.dataset.count = String(n);
  $('empty').hidden = n > 0;
  grid.hidden = n === 0;
  if (!n) return;
  if (PHONE.matches) {
    grid.dataset.shape = 'phone';
    grid.dataset.cols = '1';
    delete grid.dataset.dense;
    grid.style.gridTemplateColumns = grid.style.gridTemplateRows = '';
    return;
  }
  const gap = parseFloat(getComputedStyle(grid).rowGap) || 12;
  const l = chooseLayout(n, grid.clientWidth, grid.clientHeight, gap);
  grid.dataset.cols = String(l.cols);
  grid.dataset.shape = l.shape;
  grid.dataset.dense = l.dense ? '1' : '0';
  grid.dataset.compact = l.shape === 'wide' && l.laneW < WIDE_MIN_W ? '1' : '0';
  grid.style.gridTemplateColumns = `repeat(${l.cols}, minmax(0, 1fr))`;
  grid.style.gridTemplateRows = `repeat(${l.rows}, minmax(0, 1fr))`;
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
