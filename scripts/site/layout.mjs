// Shared head, header, footer and language switcher for every static page in every locale.
import { DEFAULT_LOCALE, LANG_TAG, LOCALE_LABEL, LOCALES, fmt, localePath } from '../../src/core/i18n/locales.ts';
import { color } from '../../src/core/tokens.ts';

export const SITE = 'https://hr-wall.pages.dev';
export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/** Bare & in trusted HTML bodies becomes &amp;, leaving real entities alone. */
export const ampFix = (html) => html.replace(/&(?![a-zA-Z]+;|#\d+;)/g, '&amp;');

export const longDate = (d, locale) =>
  new Date(`${d}T12:00:00Z`).toLocaleDateString(LANG_TAG[locale], { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });

/** The wall has one URL; the page language rides along as a ?lang hint. */
export function appHref(locale, query = '', hash = '') {
  const parts = query ? [query] : [];
  if (locale !== DEFAULT_LOCALE) parts.push(`lang=${locale}`);
  return `/app/${parts.length ? `?${parts.join('&amp;')}` : ''}${hash}`; // HTML attribute context
}

export const links = (locale) => ({
  home: localePath(locale, '/'),
  guides: localePath(locale, '/guides/'),
  changelog: localePath(locale, '/changelog/'),
  privacy: localePath(locale, '/privacy/'),
  app: appHref(locale),
  demo: appHref(locale, 'demo'),
});

/**
 * Served as /lang.js and loaded blocking in <head>, so it runs before first paint and the CSP can stay
 * script-src 'self'. Mirrors pickLocale in src/core/i18n/locales.ts, kept tiny and inline so a
 * visitor never sees the wrong language flash: ?lang hint, then a saved switcher choice, then the browser
 * languages. Only English pages at the root redirect on their own; a /zh/ link from a Chinese channel stays put.
 */
export const LANG_SCRIPT = `(function(){var L=${JSON.stringify(LOCALES)},K="hrw.lang",cur=document.documentElement.dataset.locale;
document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("a[data-lang]");if(a)try{localStorage.setItem(K,a.dataset.lang)}catch(x){}});
var rest=location.pathname.replace(/^\\/(zh|fr|es)(?=\\/)/,"");
function ok(l){return L.indexOf(l)>=0}
function go(l){var p=(l==="en"?"":"/"+l)+rest;if(p!==location.pathname)location.replace(p+location.hash)}
var q=(new URLSearchParams(location.search).get("lang")||"").slice(0,2).toLowerCase();
if(ok(q))return go(q);
if(cur!=="en")return;
var s=null;try{s=localStorage.getItem(K)}catch(x){}
if(ok(s))return go(s);
var n=navigator.languages||[navigator.language||""];
for(var i=0;i<n.length;i++){var b=String(n[i]).slice(0,2).toLowerCase();if(ok(b))return go(b)}})();`;

export function switcher(locale, path, M) {
  return `<nav class="langs" aria-label="${esc(M.common.language)}">${LOCALES.map((l) =>
    `<a href="${localePath(l, path)}" hreflang="${LANG_TAG[l]}" lang="${LANG_TAG[l]}" data-lang="${l}" title="${esc(LOCALE_LABEL[l].name)}"${l === locale ? ' aria-current="true"' : ''}>${esc(LOCALE_LABEL[l].short)}</a>`).join('')}</nav>`;
}

export function header(locale, path, M, anchors = []) {
  const L = links(locale);
  const nav = [
    ...anchors.map(([href, label]) => `<a href="${href}">${esc(label)}</a>`),
    `<a href="${L.guides}">${esc(M.common.guides)}</a>`,
    ...(anchors.length ? [] : [`<a href="${L.changelog}">${esc(M.common.changelog)}</a>`]),
    `<a class="btn small primary" href="${L.app}">${esc(M.common.openWall)}</a>`,
  ];
  return `  <a class="skip" href="#main">${esc(M.common.skip)}</a>
  <header class="top">
    <a class="logo" href="${L.home}"><span class="dot" aria-hidden="true"></span>HR Wall</a>
    <nav class="main-nav" aria-label="${esc(M.common.mainNav)}">
      ${nav.join('\n      ')}
    </nav>
    ${switcher(locale, path, M)}
  </header>`;
}

export function footer(locale, M) {
  const L = links(locale);
  return `  <footer class="foot">
    <p>${esc(M.common.notMedical)}</p>
    <p class="foot-links"><a href="${L.guides}">${esc(M.common.guides)}</a><a href="${L.changelog}">${esc(M.common.changelog)}</a><a href="${L.privacy}">${esc(M.common.privacy)}</a><a href="https://github.com/zyziyun/hr-wall">${esc(M.common.source)}</a><a href="${L.app}">${esc(M.common.openWall)}</a></p>
  </footer>`;
}

/** hreflang for all four locales plus x-default, which points at the English root. */
export function alternates(path) {
  return [
    ...LOCALES.map((l) => `  <link rel="alternate" hreflang="${LANG_TAG[l]}" href="${SITE}${localePath(l, path)}" />`),
    `  <link rel="alternate" hreflang="x-default" href="${SITE}${localePath(DEFAULT_LOCALE, path)}" />`,
  ].join('\n');
}

/** Landing gets the laptop check and the X card; guide pages get only the X card; everything else stays script-free. */
function pageScript(path) {
  if (path === '/') return '  <script type="module" src="/src/landing.ts"></script>\n';
  if (path.startsWith('/guides')) return '  <script type="module" src="/src/guides.ts"></script>\n';
  return '';
}

export function page({ locale, M, path, title, fullTitle, description, body, jsonLd = [], type = 'article', ogTitle, ogDescription, ogAlt, mainClass = 'prose', anchors }) {
  const url = `${SITE}${localePath(locale, path)}`;
  const t = fullTitle ?? `${title}: HR Wall`;
  const lds = (Array.isArray(jsonLd) ? jsonLd : [jsonLd]).filter(Boolean);
  return `<!doctype html>
<html lang="${LANG_TAG[locale]}" data-locale="${locale}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${esc(t)}</title>
  <meta name="description" content="${esc(description)}" />
  <link rel="canonical" href="${url}" />
${alternates(path)}
  <meta name="theme-color" content="${color.bg}" />
  <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
  <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
  <meta property="og:type" content="${type}" />
  <meta property="og:site_name" content="HR Wall" />
  <meta property="og:locale" content="${M.meta.ogLocale}" />
  <meta property="og:title" content="${esc(ogTitle ?? title)}" />
  <meta property="og:description" content="${esc(ogDescription ?? description)}" />
  <meta property="og:url" content="${url}" />
  <meta property="og:image" content="${SITE}/og.png" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
${ogAlt ? `  <meta property="og:image:alt" content="${esc(ogAlt)}" />\n` : ''}  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(ogTitle ?? title)}" />
  <meta name="twitter:description" content="${esc(ogDescription ?? description)}" />
  <meta name="twitter:image" content="${SITE}/og.png" />
${lds.map((ld) => `  <script type="application/ld+json">${JSON.stringify(ld)}</script>\n`).join('')}  <script src="/lang.js"></script>
  <link rel="stylesheet" href="/src/landing.css" />
</head>
<body>
${header(locale, path, M, anchors)}
  <main id="main"${mainClass ? ` class="${mainClass}"` : ''}>
${body}
  </main>
${footer(locale, M)}
${pageScript(path)}</body>
</html>
`;
}

export { fmt, localePath, LOCALES, LANG_TAG };
