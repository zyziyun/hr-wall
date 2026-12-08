import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

// src/core is shared with future native and mini program shells, so it must not touch the DOM or browser APIs.
const files = (dir: string): string[] => readdirSync(dir).flatMap((f) => {
  const p = join(dir, f);
  return statSync(p).isDirectory() ? files(p) : p.endsWith('.ts') ? [p] : [];
});

describe('src/core stays platform free', () => {
  it.each(files('src/core'))('%s uses no browser globals or web shell imports', (f) => {
    // Drop string literals first (copy says words like "window"), then comments.
    const raw = readFileSync(f, 'utf8');
    const code = raw
      .replace(/`(?:\\[\s\S]|[^`\\])*`|'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"/g, '""')
      .replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
    expect(code).not.toMatch(/\b(window|document|navigator|localStorage|sessionStorage|Blob|HTMLElement|fetch)\b/);
    expect(raw).not.toMatch(/from ['"](\.\.\/)+(app|web)\b/);
  });
});

describe('Radix tokens meet WCAG contrast', async () => {
  const { color, zoneColors, zoneShades, contrast } = await import('../../src/core/tokens');
  it('body and muted text on every background reach 4.5:1', () => {
    for (const bg of [color.bg, color.panel, color.panel2]) {
      expect(contrast(color.text, bg)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(color.muted, bg)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(color.link, bg)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(color.warnText, bg)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(color.danger, bg)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(color.ok, bg)).toBeGreaterThanOrEqual(4.5);
    }
  });
  it('white text on zone shades reaches 4.5:1', () => {
    for (const z of zoneShades.slice(1)) expect(contrast(color.onSolid, z)).toBeGreaterThanOrEqual(4.5);
  });
  it('dark labels on the zone track and on amber reach 3:1 for large text', () => {
    for (const z of zoneColors.slice(2)) expect(contrast(color.onBright, z)).toBeGreaterThanOrEqual(3);
    expect(contrast(color.onBright, color.warn)).toBeGreaterThanOrEqual(4.5);
  });
  it('muted labels on the dim inactive zone tint (30% zone over the panel) reach 4.5:1', () => {
    const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
    const mix = (a: string, b: string, p: number) =>
      '#' + hex(a).map((v, i) => Math.round(v * p + hex(b)[i] * (1 - p)).toString(16).padStart(2, '0')).join('');
    for (const z of zoneColors.slice(1)) expect(contrast(color.muted, mix(z, color.panel, 0.3)), z).toBeGreaterThanOrEqual(4.5);
  });
  it('white on the primary button reaches 3:1, and buttons use 19px bold so that counts as large text', () => {
    expect(contrast(color.onSolid, color.primary)).toBeGreaterThanOrEqual(3);
  });
  it('the zone track solids stand out from the lane at 3:1 for UI parts', () => {
    for (const z of zoneColors.slice(2)) expect(contrast(z, color.panel)).toBeGreaterThanOrEqual(3);
  });
});

describe('no stray colors outside the token file', () => {
  it.each(['src/app/app.css', 'src/app/styles/base.css', 'src/app/styles/bar.css', 'src/app/styles/lanes.css', 'src/app/styles/panels.css', 'src/app/styles/screens.css', 'src/landing.css', 'src/app/shareImage.ts', 'src/app/tiles.ts', 'src/app/pro.ts', 'src/app/store.ts'])('%s has no hex colors', (f) => {
    expect(readFileSync(f, 'utf8')).not.toMatch(/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b(?![\w-])/);
  });
});

describe('i18n', async () => {
  const { pickLocale, matchLocale, localePath, stripLocale, fmt, plural, LOCALES } = await import('../../src/core/i18n/locales');
  const { en } = await import('../../src/core/i18n/en');
  const all = {
    zh: (await import('../../src/core/i18n/zh')).zh,
    fr: (await import('../../src/core/i18n/fr')).fr,
    es: (await import('../../src/core/i18n/es')).es,
  };
  const content = {
    en: (await import('../../src/core/content/en')).content,
    zh: (await import('../../src/core/content/zh')).content,
    fr: (await import('../../src/core/content/fr')).content,
    es: (await import('../../src/core/content/es')).content,
  };

  it('a link hint beats the saved choice, which beats the browser, which beats English', () => {
    expect(pickLocale({ query: 'zh', saved: 'fr', languages: ['es-MX'] })).toEqual({ locale: 'zh', source: 'query' });
    expect(pickLocale({ path: 'es', saved: 'fr' })).toEqual({ locale: 'es', source: 'path' });
    expect(pickLocale({ saved: 'fr', languages: ['es-MX'] })).toEqual({ locale: 'fr', source: 'saved' });
    expect(pickLocale({ languages: ['de-DE', 'zh-TW', 'en'] })).toEqual({ locale: 'zh', source: 'browser' });
    expect(pickLocale({ query: 'de', languages: ['ja'] })).toEqual({ locale: 'en', source: 'default' });
    expect(matchLocale('FR_ca')).toBe('fr');
    expect(matchLocale('es-419')).toBe('es');
  });

  it('English sits at the root and other locales under a prefix', () => {
    expect(localePath('en', '/zh/guides/')).toBe('/guides/');
    expect(localePath('zh', '/guides/tv-setup/')).toBe('/zh/guides/tv-setup/');
    expect(localePath('fr', '/')).toBe('/fr/');
    expect(stripLocale('/es')).toEqual({ locale: 'es', rest: '/' });
    expect(stripLocale('/zhx/')).toEqual({ locale: null, rest: '/zhx/' });
  });

  it('fills placeholders and picks plural forms per language', () => {
    expect(fmt('{a} and {b}', { a: 1 })).toBe('1 and {b}');
    expect(plural('en', 1, { one: '{n} athlete', other: '{n} athletes' })).toBe('1 athlete');
    expect(plural('fr', 0, { one: '{n} athlète', other: '{n} athlètes' })).toBe('0 athlète');
    expect(plural('en', 0, { one: '{n} athlete', other: '{n} athletes' })).toBe('0 athletes');
  });

  // Every leaf: same key path, same placeholders, same inline tags, no em dashes.
  const leaves = (o: unknown, p = ''): [string, string][] =>
    typeof o === 'string' ? [[p, o]] : Object.entries(o as object).flatMap(([k, v]) => leaves(v, p ? `${p}.${k}` : k));
  const vars = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join(',');
  const tags = (s: string) => (s.match(/<\/?\w+/g) ?? []).sort().join(',');
  const enLeaves = new Map(leaves(en));

  it.each(Object.keys(all) as (keyof typeof all)[])('%s has every English key with the same placeholders and tags', (l) => {
    const got = new Map(leaves(all[l]));
    expect([...got.keys()].sort()).toEqual([...enLeaves.keys()].sort());
    for (const [k, v] of enLeaves) {
      expect(vars(got.get(k)!), `${l} ${k}`).toBe(vars(v));
      expect(tags(got.get(k)!), `${l} ${k}`).toBe(tags(v));
      expect(got.get(k), `${l} ${k}`).not.toMatch(/—/);
    }
  });

  it.each(LOCALES)('%s content mirrors the English pages', (l) => {
    const c = content[l];
    expect(c.guides.map((g) => [g.slug, g.updated])).toEqual(content.en.guides.map((g) => [g.slug, g.updated]));
    expect(c.changelog.map((r) => [r.date, r.items.length])).toEqual(content.en.changelog.map((r) => [r.date, r.items.length]));
    for (const g of c.guides) {
      expect(tags(g.body), `${l} ${g.slug}`).toBe(tags(content.en.guides.find((e) => e.slug === g.slug)!.body));
      expect(g.body + g.title + g.description, `${l} ${g.slug}`).not.toMatch(/—/);
      // Internal links stay in the reader's language.
      if (l !== 'en') {
        for (const [, href] of g.body.matchAll(/href="(\/[^"]*)"/g)) {
          expect(href.startsWith(`/${l}/`) || href.includes(`lang=${l}`), `${l} ${g.slug} ${href}`).toBe(true);
        }
      }
    }
  });
});
