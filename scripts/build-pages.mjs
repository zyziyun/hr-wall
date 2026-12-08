// Writes every static page in every locale, the localized sitemap, health.json, and fills the English
// text into app/index.html. Runs before every build, so no page, date or translation is edited by hand.
// English lives at the root, the other locales under /zh/, /fr/ and /es/.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { dirname } from 'node:path';
import { en } from '../src/core/i18n/en.ts';
import { zh } from '../src/core/i18n/zh.ts';
import { fr } from '../src/core/i18n/fr.ts';
import { es } from '../src/core/i18n/es.ts';
import { content as enContent } from '../src/core/content/en.ts';
import { content as zhContent } from '../src/core/content/zh.ts';
import { content as frContent } from '../src/core/content/fr.ts';
import { content as esContent } from '../src/core/content/es.ts';
import { LANG_SCRIPT, LANG_TAG, LOCALES, SITE, ampFix, esc, fmt, links, localePath, longDate, page } from './site/layout.mjs';
import { landingBody, landingJsonLd } from './site/landing.mjs';

const MESSAGES = { en, zh, fr, es };
const CONTENT = { en: enContent, zh: zhContent, fr: frContent, es: esContent };
const write = (path, text) => { mkdirSync(dirname(path) || '.', { recursive: true }); writeFileSync(path, text); };
const out = (locale, path) => `${localePath(locale, path).slice(1)}index.html`;

for (const locale of LOCALES) {
  const M = MESSAGES[locale];
  const C = CONTENT[locale];
  const K = links(locale);
  const P = M.pages;

  write(out(locale, '/'), page({
    locale, M, path: '/', type: 'website', mainClass: '',
    fullTitle: M.landing.title,
    title: M.landing.ogTitle,
    description: M.landing.description,
    ogDescription: M.landing.ogDescription,
    ogAlt: M.landing.ogAlt,
    jsonLd: landingJsonLd(locale, M),
    anchors: [['#how', M.landing.nav.how], ['#straps', M.landing.nav.straps], ['#pricing', M.landing.nav.pricing], ['#faq', M.landing.nav.faq]],
    body: landingBody(locale, M, C.guides),
  }));

  for (const g of C.guides) {
    const path = `/guides/${g.slug}/`;
    write(out(locale, path), page({
      locale, M, path, title: g.title, description: g.description,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: g.title,
        description: g.description,
        inLanguage: M.meta.htmlLang,
        dateModified: g.updated,
        datePublished: g.updated,
        mainEntityOfPage: `${SITE}${localePath(locale, path)}`,
        publisher: { '@type': 'Organization', name: 'HR Wall', url: `${SITE}/` },
      },
      body: `    <p class="crumbs"><a href="${K.guides}">${esc(M.common.guides)}</a></p>
    <h1>${esc(g.title)}</h1>
    <p class="updated">${esc(fmt(M.common.updated, { date: longDate(g.updated, locale) }))}</p>
${ampFix(g.body)}
    <aside class="next" aria-label="${esc(P.moreGuides)}">
      <h2>${esc(P.moreGuides)}</h2>
      <ul>${C.guides.filter((o) => o.slug !== g.slug).map((o) => `<li><a href="${K.guides}${o.slug}/">${esc(o.title)}</a></li>`).join('')}</ul>
      <p><a class="btn primary" href="${K.demo}">${esc(P.tryDemo)}</a></p>
    </aside>`,
    }));
  }

  write(out(locale, '/guides/'), page({
    locale, M, path: '/guides/', type: 'website', title: P.guidesTitle, description: P.guidesDescription,
    body: `    <h1>${esc(M.common.guides)}</h1>
    <p class="lede">${esc(P.guidesLede)}</p>
    <ul class="guide-list">
${C.guides.map((g) => `      <li><a href="${K.guides}${g.slug}/"><strong>${esc(g.title)}</strong><span>${esc(g.description)}</span></a></li>`).join('\n')}
    </ul>`,
  }));

  write(out(locale, '/changelog/'), page({
    locale, M, path: '/changelog/', type: 'website', title: M.common.changelog, description: P.changelogDescription,
    body: `    <h1>${esc(M.common.changelog)}</h1>
    <p class="lede">${esc(P.changelogLede)}</p>
${C.changelog.map((c) => `    <section class="release">
      <h2>${esc(c.title)}</h2>
      <p class="updated"><time datetime="${c.date}">${esc(longDate(c.date, locale))}</time></p>
      <ul>${c.items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>
    </section>`).join('\n')}`,
  }));

  write(out(locale, '/privacy/'), page({
    locale, M, path: '/privacy/', title: P.privacyTitle, description: P.privacyDescription,
    body: `    <h1>${esc(P.privacyTitle)}</h1>
    <p class="updated">${esc(fmt(M.common.updated, { date: longDate(C.privacyUpdated, locale) }))}</p>
${ampFix(C.privacy)}`,
  }));
}

// One 404 for the whole site, in all four languages, since the host serves it for any missing path.
write('404.html', `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${esc(en.pages.notFoundTitle)}: HR Wall</title>
  <meta name="robots" content="noindex" />
  <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
  <link rel="stylesheet" href="/src/landing.css" />
</head>
<body>
  <header class="top"><a class="logo" href="/"><span class="dot" aria-hidden="true"></span>HR Wall</a></header>
  <main id="main" class="prose">
${LOCALES.map((l) => {
  const M = MESSAGES[l];
  const tag = l === 'en' ? 'h1' : 'h2';
  return `    <section lang="${LANG_TAG[l]}">
      <${tag}>${esc(M.pages.notFoundH1)}</${tag}>
      <p>${fmt(M.pages.notFoundHtml, links(l))}</p>
    </section>`;
}).join('\n')}
  </main>
</body>
</html>
`);

// Fill the English text into the wall's HTML so it reads right before the script runs and without it.
// The source of truth stays en.ts; the runtime swaps in other languages through the same data-i18n keys.
{
  const get = (key) => key.split('.').reduce((v, k) => v?.[k], en);
  const lk = links('en');
  let html = readFileSync('app/index.html', 'utf8');
  html = html.replace(/(<(\w+)\b[^>]*?\sdata-i18n="([^"]+)"[^>]*>)([\s\S]*?)(<\/\2>)/g, (all, open, tag, key, _inner, close) => {
    const v = get(key);
    if (typeof v !== 'string') throw new Error(`app/index.html: no English message for ${key}`);
    return open + (key.endsWith('Html') ? fmt(v, lk) : esc(v)) + close;
  });
  html = html.replace(/<[^>]*\sdata-i18n-attr="([^"]+)"[^>]*>/g, (tagText, spec) => {
    let t = tagText;
    for (const pair of spec.split(';')) {
      const [attr, key] = pair.split(':').map((x) => x.trim());
      const v = get(key);
      if (typeof v !== 'string') throw new Error(`app/index.html: no English message for ${key}`);
      const re = new RegExp(`(\\s${attr}=")[^"]*(")`);
      t = re.test(t) ? t.replace(re, `$1${esc(v)}$2`) : t.replace(/\s*\/?>$/, (end) => ` ${attr}="${esc(v)}"${end}`);
    }
    return t;
  });
  write('app/index.html', html);
}

// Sitemap: every page in every locale, each with its alternates and its own date.
const newest = [...enContent.guides.map((g) => g.updated), ...enContent.changelog.map((c) => c.date)].sort().at(-1);
const paths = [
  ['/', newest],
  ['/guides/', newest],
  ...enContent.guides.map((g) => [`/guides/${g.slug}/`, g.updated]),
  ['/changelog/', enContent.changelog[0].date],
  ['/privacy/', enContent.privacyUpdated],
];
const alt = (p) => [
  ...LOCALES.map((l) => `    <xhtml:link rel="alternate" hreflang="${LANG_TAG[l]}" href="${SITE}${localePath(l, p)}"/>`),
  `    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}${p}"/>`,
].join('\n');
const urls = paths.flatMap(([p, d]) => LOCALES.map((l) => `  <url>
    <loc>${SITE}${localePath(l, p)}</loc>
    <lastmod>${d}</lastmod>
${alt(p)}
  </url>`));
write('public/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>
`);

// The language redirect, as a file so no inline script is needed.
write('public/lang.js', LANG_SCRIPT + '\n');

// Health check for uptime monitors: a static file, so it answers even if the app bundle is broken.
let commit = process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) || 'unknown';
try { commit = execSync('git rev-parse --short HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch { /* not a git checkout */ }
write('public/health.json', JSON.stringify({ status: 'ok', commit, built: new Date().toISOString(), locales: LOCALES }) + '\n');

console.log(`pages: ${LOCALES.length} locales x (${enContent.guides.length} guides + 4 pages), 404, app text, sitemap (${urls.length} urls), health.json`);
