import { ZONE_NAMES } from '../hr/zones';
import { dlg } from './dialogs';
import { $, download, h } from './dom';
import { openPro } from './pro';
import { renderShareImage } from './shareImage';
import { app } from './state';
import * as store from './store';
import { csvBlob, exportFileName, type AthleteSummary, type SessionSummary } from './summary';
import { hueFor, initialsFor } from './tiles';

const when = (ms: number) => new Date(ms).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
/** Class length for people, not for a stopwatch: "42 min", or "1 h 05 min". */
export function classLength(sec: number) {
  const m = Math.round(sec / 60);
  return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} min`;
}

function card(a: AthleteSummary) {
  const total = a.zoneMinutes.slice(1).reduce((p, q) => p + q, 0);
  const bar = h('div', { class: 'sum-bar', 'aria-hidden': 'true' },
    ...a.zoneMinutes.slice(1).map((m, i) => h('i', { class: `z${i + 1}`, style: `flex-grow:${total ? m / total : 0}` })));
  const zones = h('dl', { class: 'sum-zones' },
    ...a.zoneMinutes.slice(1).flatMap((m, i) => [
      h('dt', { class: `z${i + 1}`, title: ZONE_NAMES[i + 1] }, `Z${i + 1}`),
      h('dd', {}, m.toFixed(1)),
    ]));
  return h('article', { class: 'sum-card', style: `--hue:${hueFor(a.name)}` },
    h('header', {},
      h('span', { class: 'avatar', 'aria-hidden': 'true' }, initialsFor(a.name)),
      h('h3', {}, a.name),
      ...(a.leftEarly ? [h('span', { class: 'left-early' }, 'left early')] : [])),
    h('p', { class: 'sum-effort' }, h('strong', {}, a.effortMinutes.toFixed(1)), ' min in Z3 and up'),
    bar,
    zones,
    h('p', { class: 'sum-meta' },
      `Avg ${a.avgBpm || '--'} · Peak ${a.peakBpm || '--'} bpm · ${a.kcalRough ? '~' : ''}${Math.round(a.kcal)} kcal`),
  );
}

export function showSummary(s: SessionSummary, saved: boolean) {
  $('summary-meta').textContent = `${when(s.startedAt)} · ${classLength(s.durationSec)} · ${s.athletes.length} athlete${s.athletes.length === 1 ? '' : 's'}${s.demo ? ' · DEMO, simulated data' : ''}`;
  const ranked = [...s.athletes].sort((x, y) => y.effortMinutes - x.effortMinutes);
  $('summary-cards').replaceChildren(...ranked.map(card));
  const notes: string[] = ['Zone numbers are minutes. Cards are sorted by minutes in Z3 and up.'];
  if (s.athletes.some((a) => a.kcalRough)) notes.push('~ means rough calories. Add age, weight and sex on the tile for a better estimate.');
  if (saved) notes.push('Saved to session history on this laptop.');
  else if (!store.isPro() && !s.demo) notes.push('Pro keeps a history of every class on this laptop.');
  if (s.demo) notes.push('Demo sessions are never saved to history.');
  $('summary-note').textContent = notes.join(' ');
  $('sum-share').hidden = typeof navigator.canShare !== 'function';
  dlg('dlg-summary').showModal();
}

export const summaryImage = (s: SessionSummary) => renderShareImage(s, store.getBrand(), { pro: store.isPro() });

export async function shareSummary(s: SessionSummary) {
  const file = new File([await summaryImage(s)], exportFileName(s, 'png'), { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], title: 'Class summary' }); } catch { /* cancelled */ }
  } else {
    download(file.name, file);
  }
}

export function openHistory() {
  if (!store.isPro()) return openPro('Session history is part of Pro.');
  const list = $('history-list');
  const items = store.getHistory();
  if (!items.length) {
    list.replaceChildren(h('li', { class: 'muted' }, 'No saved classes yet. End a session and it lands here.'));
  } else {
    list.replaceChildren(...items.map((s) => {
      const btn = (label: string, fn: () => void, extra = '') => {
        const b = h('button', { class: `btn small ${extra}`, type: 'button' }, label);
        b.onclick = fn;
        return b;
      };
      return h('li', {},
        h('span', {}, h('strong', {}, when(s.startedAt)), ` · ${classLength(s.durationSec)} · ${s.athletes.map((a) => a.name).join(', ')}`),
        h('span', { class: 'history-actions' },
          btn('View', () => { dlg('dlg-history').close(); app.lastSummary = s; showSummary(s, true); }),
          btn('CSV', () => download(exportFileName(s, 'csv'), csvBlob(s))),
          btn('Image', async () => download(exportFileName(s, 'png'), await summaryImage(s))),
          btn('Delete', () => {
            if (confirm('Delete this class from history? This cannot be undone.')) {
              store.deleteHistory(s.id);
              openHistory();
            }
          }, 'danger')));
    }));
  }
  if (!dlg('dlg-history').open) dlg('dlg-history').showModal();
}
