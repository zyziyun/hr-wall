import { initAnalytics } from '../analytics';
import { removeAthlete } from './athletes';
import { renderCheck } from './check';
import { startDemo, leaveDemo } from './demoRunner';
import { closeAthlete, dlg, editingAthlete, openCheck, openIntervals, saveIntervals } from './dialogs';
import { $, csvBlob, download, toast } from './dom';
import { pairStrap, readdStraps } from './pairing';
import { activatePro, applyBrand, clearLogo, openBrand, openPro, saveBrand } from './pro';
import { endSession, loop, resetSession, startPause, syncWakeLock, updateButtons } from './sessionCtl';
import { app, athletes, params, session } from './state';
import { exportFileName } from '../core/summary';
import { openHistory, shareSummary, summaryImage } from './summaryView';
import { applyRanking, layoutGrid } from './tiles';
import { LANG_TAG, LOCALES, LOCALE_LABEL, type Locale } from '../core/i18n';
import { applyDom, href, initAppLocale, locale, m, setLocale, t } from './i18n';

/* Wiring only. Each feature lives in its own module. */

function toggleMenu(open?: boolean) {
  const menu = $('menu');
  const show = open ?? menu.hidden;
  menu.hidden = !show;
  $('btn-menu').setAttribute('aria-expanded', String(show));
  if (show) menu.querySelector('button')?.focus();
}

async function toggleFullscreen() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    toast(m.app.toast.fullscreenBlocked);
  }
}

function toggleRanking() {
  app.ranked = !app.ranked;
  renderLocaleText();
  document.body.classList.toggle('ranked', app.ranked);
  applyRanking();
  toast(app.ranked ? m.app.toast.ranked : m.app.toast.unranked);
}

/** Text that depends on state as well as language. Runs after every language change. */
function renderLocaleText() {
  applyDom();
  $('menu-rank').textContent = app.ranked ? m.app.menu.unrank : m.app.menu.rank;
  ($('brand-name') as HTMLAnchorElement).href = href('/');
  document.querySelectorAll<HTMLButtonElement>('#menu-langs button').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.lang === locale)));
  document.querySelectorAll<HTMLButtonElement>('#empty-langs button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === locale)));
  updateButtons();
  applyBrand();
}

/** The same four buttons live in the menu and, visible before anyone pairs, on the empty screen. */
function langButton(l: Locale, role?: string) {
  const b = document.createElement('button');
  b.type = 'button';
  if (role) b.setAttribute('role', role);
  b.dataset.lang = l;
  b.lang = LANG_TAG[l];
  b.textContent = LOCALE_LABEL[l].short;
  b.title = LOCALE_LABEL[l].name;
  b.setAttribute('aria-label', LOCALE_LABEL[l].name);
  return b;
}

function buildLanguageMenu() {
  $('menu-langs').replaceChildren(...LOCALES.map((l) => langButton(l, 'menuitemradio')));
  $('empty-langs').replaceChildren(...LOCALES.map((l) => langButton(l)));
  $('empty-langs').addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest('button');
    if (b?.dataset.lang) void chooseLanguage(b.dataset.lang as Locale);
  });
}

async function chooseLanguage(l: Locale) {
  await setLocale(l, true);
  renderLocaleText();
  for (const a of athletes) a.el.labelKey = ''; // re-announce lanes in the new language
  loop();
  void renderCheck($('check-inline'), { liveCount: 0, rememberSupported: false }, true);
}

let idleTimer: ReturnType<typeof setTimeout> | null = null;
function wake() {
  document.body.classList.remove('idle');
  if (idleTimer) clearTimeout(idleTimer);
  if (document.fullscreenElement) idleTimer = setTimeout(() => document.body.classList.add('idle'), 3000);
}

const MENU: Record<string, () => unknown> = {
  fullscreen: toggleFullscreen,
  rank: toggleRanking,
  intervals: openIntervals,
  readd: readdStraps,
  check: openCheck,
  history: openHistory,
  brand: openBrand,
  pro: () => openPro(),
};

function init() {
  initAnalytics();
  buildLanguageMenu();
  renderLocaleText();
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
    const b = (e.target as HTMLElement).closest('button');
    toggleMenu(false);
    if (b?.dataset.lang) void chooseLanguage(b.dataset.lang as Locale);
    else if (b?.dataset.act) void MENU[b.dataset.act]?.();
  });

  const athleteDlg = dlg('dlg-athlete');
  athleteDlg.addEventListener('close', () => closeAthlete(athleteDlg.returnValue === 'save'));
  $('athlete-remove').onclick = () => {
    const a = editingAthlete();
    if (!a) return;
    if (session.state !== 'idle' && !confirm(t(m.app.athlete.confirmRemove, { name: a.profile.name }))) return;
    athleteDlg.close('cancel');
    removeAthlete(a);
    toast(t(m.app.athlete.removed, { name: a.profile.name }));
  };

  $('form-pro').addEventListener('submit', activatePro);
  $('form-brand').addEventListener('submit', () => void saveBrand());
  $('brand-clear').onclick = clearLogo;
  const intDlg = dlg('dlg-intervals');
  intDlg.addEventListener('close', () => intDlg.returnValue === 'save' && saveIntervals());
  $('history-close').onclick = () => dlg('dlg-history').close();
  $('check-close').onclick = () => dlg('dlg-check').close();

  $('sum-csv').onclick = () => app.lastSummary && download(exportFileName(app.lastSummary, 'csv'), csvBlob(app.lastSummary));
  $('sum-png').onclick = async () => app.lastSummary && download(exportFileName(app.lastSummary, 'png'), await summaryImage(app.lastSummary));
  $('sum-share').onclick = () => app.lastSummary && shareSummary(app.lastSummary);
  $('sum-close').onclick = () => dlg('dlg-summary').close();
  $('sum-new').onclick = () => {
    dlg('dlg-summary').close();
    resetSession();
  };

  document.addEventListener('keydown', (e) => {
    if ((e.target as HTMLElement).closest('input, select, textarea, dialog')) return;
    if (e.key === 'f' || e.key === 'F') void toggleFullscreen();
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
    if (session.state !== 'idle' && !app.demoMode) e.preventDefault();
  });

  void renderCheck($('check-inline'), { liveCount: 0, rememberSupported: false }, true);
  if (params.has('demo')) startDemo();
  if (location.hash === '#pro') openPro();
  setInterval(loop, 250);
  loop();

  // Read-only state for poking at the wall in dev builds only.
  if (import.meta.env.DEV) (window as unknown as { __hrw: unknown }).__hrw = { athletes, session, isDemo: () => app.demoMode };
}

void initAppLocale().then(init);
