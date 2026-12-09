import { dlg } from './dialogs';
import { $, csvBlob, download, h } from './dom';
import { openPro } from './pro';
import { renderShareImage } from './shareImage';
import { app } from './state';
import * as store from './store';
import { byEffort, classLength, exportFileName, type AthleteSummary, type SessionSummary } from '../core/summary';
import { initialsFor } from './tiles';
import { LANG_TAG } from '../core/i18n';
import { locale, m, t, tp } from './i18n';
import { mountInSummary } from './xcard';

const when = (ms: number) => new Date(ms).toLocaleString(LANG_TAG[locale], { dateStyle: 'medium', timeStyle: 'short' });
const length = (sec: number) => classLength(sec, m.app.summary);

function card(a: AthleteSummary) {
  const total = a.zoneMinutes.slice(1).reduce((p, q) => p + q, 0);
  const bar = h('div', { class: 'sum-bar', 'aria-hidden': 'true' },
    ...a.zoneMinutes.slice(1).map((min, i) => h('i', { class: `z${i + 1}`, style: `flex-grow:${total ? min / total : 0}` })));
  const zones = h('dl', { class: 'sum-zones' },
    ...a.zoneMinutes.slice(1).flatMap((min, i) => [
      h('dt', { class: `z${i + 1}`, title: m.zones[i + 1] }, `Z${i + 1}`),
      h('dd', {}, min.toFixed(1)),
    ]));
  return h('article', { class: 'sum-card' },
    h('header', {},
      h('span', { class: 'avatar', 'aria-hidden': 'true' }, initialsFor(a.name)),
      h('h3', {}, a.name),
      ...(a.leftEarly ? [h('span', { class: 'left-early' }, m.app.summary.leftEarly)] : [])),
    h('p', { class: 'sum-effort' }, h('strong', {}, a.effortMinutes.toFixed(1)), m.app.summary.effort),
    bar,
    zones,
    h('p', { class: 'sum-meta' },
      t(m.app.summary.meta, { avg: a.avgBpm || '--', peak: a.peakBpm || '--', kcal: `${a.kcalRough ? '~' : ''}${Math.round(a.kcal)}` })
        .replace(/ (bpm|kcal)/g, '\u00a0$1')),
  );
}

export function showSummary(s: SessionSummary, saved: boolean) {
  const S = m.app.summary;
  $('summary-meta').textContent = [when(s.startedAt), length(s.durationSec), tp(s.athletes.length, { one: S.athletes_one, other: S.athletes_other }), ...(s.demo ? [S.demo] : [])].join(' · ');
  $('summary-cards').replaceChildren(...byEffort(s.athletes).map(card));
  const notes: string[] = [S.noteZones];
  if (s.athletes.some((a) => a.kcalRough)) notes.push(S.noteRough);
  if (saved) notes.push(S.noteSaved);
  else if (!store.isPro() && !s.demo) notes.push(S.notePro);
  if (s.demo) notes.push(S.noteDemo);
  $('summary-note').textContent = notes.join(' ');
  $('sum-share').hidden = typeof navigator.canShare !== 'function';
  mountInSummary($('summary-note'));
  dlg('dlg-summary').showModal();
}

export const summaryImage = (s: SessionSummary) => renderShareImage(s, store.getBrand(), { pro: store.isPro() });

export async function shareSummary(s: SessionSummary) {
  const file = new File([await summaryImage(s)], exportFileName(s, 'png'), { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], title: m.app.summary.shareTitle }); } catch { /* cancelled */ }
  } else {
    download(file.name, file);
  }
}

export function openHistory() {
  if (!store.isPro()) return openPro(m.app.history.proOnly);
  const list = $('history-list');
  const items = store.getHistory();
  if (!items.length) {
    list.replaceChildren(h('li', { class: 'muted' }, m.app.history.empty));
  } else {
    list.replaceChildren(...items.map((s) => {
      const btn = (label: string, fn: () => void, extra = '') => {
        const b = h('button', { class: `btn small ${extra}`, type: 'button' }, label);
        b.onclick = fn;
        return b;
      };
      return h('li', {},
        h('span', {}, h('strong', {}, when(s.startedAt)), ` · ${length(s.durationSec)} · ${s.athletes.map((a) => a.name).join(', ')}`),
        h('span', { class: 'history-actions' },
          btn(m.app.history.view, () => { dlg('dlg-history').close(); app.lastSummary = s; showSummary(s, true); }),
          btn(m.app.history.csv, () => download(exportFileName(s, 'csv'), csvBlob(s))),
          btn(m.app.history.image, async () => download(exportFileName(s, 'png'), await summaryImage(s))),
          btn(m.app.history.delete, () => {
            if (confirm(m.app.history.confirmDelete)) {
              store.deleteHistory(s.id);
              openHistory();
            }
          }, 'danger')));
    }));
  }
  if (!dlg('dlg-history').open) dlg('dlg-history').showModal();
}
