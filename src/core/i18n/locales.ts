/**
 * Locale rules shared by the web app, the static page build and any future native app.
 * No imports, no browser globals: callers pass in what they read from the URL, storage and the OS.
 */

export const LOCALES = ['en', 'zh', 'fr', 'es'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'en';
export const STORAGE_KEY = 'hrw.lang';

/** hreflang and html lang per locale. Chinese copy is Simplified, for mainland channels. */
export const LANG_TAG: Record<Locale, string> = { en: 'en', zh: 'zh-Hans', fr: 'fr', es: 'es' };
/** Short label for the switcher, written in its own language. */
export const LOCALE_LABEL: Record<Locale, { short: string; name: string }> = {
  en: { short: 'EN', name: 'English' },
  zh: { short: '中文', name: '简体中文' },
  fr: { short: 'FR', name: 'Français' },
  es: { short: 'ES', name: 'Español' },
};

export const isLocale = (v: unknown): v is Locale => typeof v === 'string' && (LOCALES as readonly string[]).includes(v);

/** "zh-CN", "zh_TW", "FR-ca" and "es-419" map to a supported locale; anything else is null. */
export function matchLocale(tag: string | null | undefined): Locale | null {
  if (!tag) return null;
  const base = tag.trim().toLowerCase().split(/[-_]/)[0];
  return isLocale(base) ? base : null;
}

export interface LocaleInputs {
  /** ?lang= from the URL, the channel hint. */
  query?: string | null;
  /** Locale from a path prefix such as /zh/, also a channel hint. */
  path?: string | null;
  /** What the person picked in the switcher earlier. */
  saved?: string | null;
  /** navigator.languages, or Accept-Language split into tags. */
  languages?: readonly string[];
}

export type LocaleSource = 'query' | 'path' | 'saved' | 'browser' | 'default';

/**
 * Order: a channel hint in the link wins, then the saved choice, then the browser languages, then English.
 * A hint never overwrites the saved choice; only the switcher saves.
 */
export function pickLocale(i: LocaleInputs): { locale: Locale; source: LocaleSource } {
  const q = matchLocale(i.query);
  if (q) return { locale: q, source: 'query' };
  const p = matchLocale(i.path);
  if (p) return { locale: p, source: 'path' };
  const s = matchLocale(i.saved);
  if (s) return { locale: s, source: 'saved' };
  for (const tag of i.languages ?? []) {
    const b = matchLocale(tag);
    if (b) return { locale: b, source: 'browser' };
  }
  return { locale: DEFAULT_LOCALE, source: 'default' };
}

/** English lives at the root, the others under a prefix: localePath('zh', '/guides/') is '/zh/guides/'. */
export function localePath(locale: Locale, path: string): string {
  const rest = stripLocale(path).rest;
  return locale === DEFAULT_LOCALE ? rest : `/${locale}${rest}`;
}

export function stripLocale(path: string): { locale: Locale | null; rest: string } {
  const m = /^\/(zh|fr|es)(\/.*)?$/.exec(path);
  return m ? { locale: m[1] as Locale, rest: m[2] || '/' } : { locale: null, rest: path || '/' };
}

/** Fills {name} placeholders. Unknown names stay visible so a missing value is caught in review. */
export function fmt(tpl: string, vars: Record<string, string | number> = {}): string {
  return tpl.replace(/\{(\w+)\}/g, (all, k: string) => (k in vars ? String(vars[k]) : all));
}

/** Picks key_one or key_other from a message group with Intl plural rules. */
export function plural(locale: Locale, n: number, forms: { one: string; other: string }): string {
  const cat = new Intl.PluralRules(LANG_TAG[locale]).select(n);
  return fmt(cat === 'one' ? forms.one : forms.other, { n });
}
