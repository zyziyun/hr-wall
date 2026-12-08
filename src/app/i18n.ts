import {
  en, fmt, LANG_TAG, loadMessages, localePath, pickLocale, plural, STORAGE_KEY, stripLocale, matchLocale,
  type Locale, type Messages,
} from '../core/i18n';

/**
 * Browser side of i18n, shared by the wall and the static pages.
 * `m` and `locale` are live bindings: read them at call time, never cache a string.
 */
export let m: Messages = en;
export let locale: Locale = 'en';

export const t = fmt;
export const tp = (n: number, forms: { one: string; other: string }) => plural(locale, n, forms);

/** Site links for the current locale. The wall itself has one URL and takes ?lang as a hint. */
export const href = (path: string) => localePath(locale, path);
export const appHref = (query = '') => {
  const q = new URLSearchParams(query);
  if (locale !== 'en') q.set('lang', locale);
  const s = q.toString().replace(/=(&|$)/g, '$1');
  return `/app/${s ? `?${s}` : ''}`;
};
const linkVars = () => ({ app: appHref(), demo: appHref('demo'), guides: href('/guides/'), home: href('/') });

function lookup(path: string): string {
  let v: unknown = m;
  for (const k of path.split('.')) v = (v as Record<string, unknown>)?.[k];
  if (typeof v !== 'string') {
    if (import.meta.env.DEV) console.warn(`i18n: missing ${path}`);
    return path;
  }
  return v;
}

/**
 * Fills [data-i18n] text and [data-i18n-attr]="aria-label:app.addStrap;title:app.more".
 * Keys ending in Html are trusted copy from the message files and may carry inline tags.
 */
export function applyDom(root: ParentNode = document) {
  root.querySelectorAll<HTMLElement>('[data-i18n]').forEach((el) => {
    const key = el.dataset.i18n!;
    if (key.endsWith('Html')) el.innerHTML = t(lookup(key), linkVars());
    else el.textContent = lookup(key);
  });
  root.querySelectorAll<HTMLElement>('[data-i18n-attr]').forEach((el) => {
    for (const pair of el.dataset.i18nAttr!.split(';')) {
      const [attr, key] = pair.split(':');
      if (attr && key) el.setAttribute(attr.trim(), lookup(key.trim()));
    }
  });
}

function savedLocale(): string | null {
  try { return localStorage.getItem(STORAGE_KEY); } catch { return null; }
}

export async function setLocale(l: Locale, save: boolean) {
  m = await loadMessages(l);
  locale = l;
  document.documentElement.lang = LANG_TAG[l];
  if (save) {
    try { localStorage.setItem(STORAGE_KEY, l); } catch { /* private mode: the choice lasts this visit */ }
  }
}

/** The wall: ?lang hint, then the saved choice, then the browser, then English. */
export async function initAppLocale() {
  const { locale: l } = pickLocale({
    query: new URLSearchParams(location.search).get('lang'),
    saved: savedLocale(),
    languages: navigator.languages,
  });
  await setLocale(l, false);
}

/** Static pages are built per locale, so the page says which one it is. */
export async function initPageLocale() {
  const l = matchLocale(document.documentElement.dataset.locale) ?? stripLocale(location.pathname).locale ?? 'en';
  await setLocale(l, false);
}
