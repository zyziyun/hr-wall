import { m } from './i18n';
import '../xcard.css';

/**
 * "Follow the maker on X" card, per indie-launchpad/02_tradeoff/x_follow_card.md.
 * Shown only after real use: at the end of a class summary, or on the landing and guide pages
 * after a few seconds and a scroll to the footer. Never on the live wall that is projected in class.
 */
export const XCARD_KEY = 'xcard:dismissed';
export const X_URL = 'https://x.com/Wendy_YunZi';
const HANDLE = '@Wendy_YunZi';
const BIO = 'Software engineer, for now';
export const XCARD_DELAY_MS = 4000;

export function isDismissed(): boolean {
  try { return localStorage.getItem(XCARD_KEY) === '1'; } catch { return false; }
}

function dismiss(card: HTMLElement) {
  try { localStorage.setItem(XCARD_KEY, '1'); } catch { /* private mode: hidden for this visit only */ }
  const onKey = escHandlers.get(card);
  if (onKey) document.removeEventListener('keydown', onKey);
  card.remove();
}

const escHandlers = new WeakMap<HTMLElement, (e: KeyboardEvent) => void>();

const X_LOGO = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path fill="currentColor" d="M18.9 1.2h3.7l-8 9.2 9.4 12.4h-7.4l-5.8-7.6-6.6 7.6H.5l8.6-9.8L.1 1.2h7.6l5.2 6.9 6-6.9Zm-1.3 19.4h2L6.5 3.3H4.3l13.3 17.3Z"/></svg>';

export function buildCard(mode: 'float' | 'inline'): HTMLElement {
  const X = m.xcard;
  const card = document.createElement('aside');
  card.className = `xcard xcard-${mode}`;
  card.id = 'xcard';
  card.setAttribute('aria-label', X.label);

  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'xcard-close';
  close.setAttribute('aria-label', X.close);
  close.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
  close.onclick = () => dismiss(card);

  const who = document.createElement('div');
  who.className = 'xcard-who';
  const img = document.createElement('img');
  img.src = '/x_avatar_160.jpg';
  img.srcset = '/x_avatar_160.jpg 160w, /x_avatar_400.jpg 400w';
  img.sizes = '48px';
  img.width = 48;
  img.height = 48;
  img.alt = '';
  img.loading = 'lazy';
  const names = document.createElement('div');
  const handle = document.createElement('strong');
  handle.textContent = HANDLE;
  const bio = document.createElement('span');
  bio.lang = 'en';
  bio.textContent = BIO;
  names.append(handle, bio);
  who.append(img, names);

  const head = document.createElement('p');
  head.className = 'xcard-head';
  head.textContent = X.headline;
  const body = document.createElement('p');
  body.className = 'xcard-body';
  body.textContent = X.body;

  const follow = document.createElement('a');
  follow.className = 'btn xcard-follow';
  follow.href = X_URL;
  follow.target = '_blank';
  follow.rel = 'noopener';
  follow.innerHTML = X_LOGO;
  follow.append(document.createTextNode(X.follow));
  follow.addEventListener('click', () => {
    // let the new tab open first, then fold the card away
    setTimeout(() => dismiss(card), 0);
  });

  card.append(close, who, head, body, follow);

  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && card.isConnected && (mode === 'float' || card.contains(document.activeElement))) {
      e.preventDefault(); // inside the summary dialog, close the card and not the dialog
      e.stopPropagation();
      dismiss(card);
    }
  };
  escHandlers.set(card, onKey);
  document.addEventListener('keydown', onKey);
  return card;
}

/** Summary dialog: inline at the end of the result, so it never covers the cards or the actions. */
export function mountInSummary(anchor: HTMLElement) {
  document.getElementById('xcard')?.remove();
  if (isDismissed()) return;
  anchor.after(buildCard('inline'));
}

/**
 * Static pages: wait until the visitor has been here a few seconds and has reached the footer.
 * Wide screens get a corner card; phones get the card inline right before the footer.
 */
export function mountOnPage(delayMs = XCARD_DELAY_MS) {
  if (isDismissed()) return;
  const footer = document.querySelector('body > footer') ?? document.querySelector('footer');
  if (!footer) return;
  let timeUp = false;
  let reached = false;
  let shown = false;
  const show = () => {
    if (shown || !timeUp || !reached || isDismissed()) return;
    shown = true;
    io.disconnect();
    if (window.matchMedia('(max-width: 640px)').matches) footer.before(buildCard('inline'));
    else document.body.append(buildCard('float'));
  };
  const io = new IntersectionObserver((entries) => {
    if (entries.some((e) => e.isIntersecting)) { reached = true; show(); }
  });
  io.observe(footer);
  setTimeout(() => { timeUp = true; show(); }, delayMs);
}
