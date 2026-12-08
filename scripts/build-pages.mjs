// Writes the guide pages, the changelog, sitemap.xml and health.json from scripts/pages.mjs.
// Runs before every build, so the sitemap dates and the health build stamp are never hand edited.
import { mkdirSync, writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { dirname } from 'node:path';
import { changelog, guides } from './pages.mjs';

const SITE = 'https://hrwall.vercel.app';
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const longDate = (d) => new Date(`${d}T12:00:00Z`).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
const write = (path, text) => { mkdirSync(dirname(path), { recursive: true }); writeFileSync(path, text); };

const header = `  <a class="skip" href="#main">Skip to content</a>
  <header class="top">
    <a class="logo" href="/"><span class="dot" aria-hidden="true"></span>HR Wall</a>
    <nav aria-label="Main">
      <a href="/guides/">Guides</a>
      <a href="/changelog/">Changelog</a>
      <a class="btn small primary" href="/app/">Open the wall</a>
    </nav>
  </header>`;
export const footer = `  <footer class="foot">
    <p>HR Wall is not a medical device. Zones and calories are training guides only.</p>
    <p class="foot-links"><a href="/guides/">Guides</a><a href="/changelog/">Changelog</a><a href="/privacy/">Privacy</a><a href="https://github.com/zyziyun/hr-wall">Source on GitHub</a><a href="/app/">Open the wall</a></p>
  </footer>`;

function page({ path, title, description, body, jsonLd, type = 'article' }) {
  const url = `${SITE}${path}`;
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${esc(title)}: HR Wall</title>
  <meta name="description" content="${esc(description)}" />
  <link rel="canonical" href="${url}" />
  <meta name="theme-color" content="#0b1020" />
  <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
  <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
  <meta property="og:type" content="${type}" />
  <meta property="og:site_name" content="HR Wall" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(description)}" />
  <meta property="og:url" content="${url}" />
  <meta property="og:image" content="${SITE}/og.png" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:image" content="${SITE}/og.png" />
${jsonLd ? `  <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>\n` : ''}  <link rel="stylesheet" href="/src/landing.css" />
</head>
<body>
${header}
  <main id="main" class="prose">
${body}
  </main>
${footer}
</body>
</html>
`;
}

// Guides
for (const g of guides) {
  const path = `/guides/${g.slug}/`;
  const others = guides.filter((o) => o.slug !== g.slug);
  write(`guides/${g.slug}/index.html`, page({
    path,
    title: g.title,
    description: g.description,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: g.title,
      description: g.description,
      dateModified: g.updated,
      datePublished: g.updated,
      mainEntityOfPage: `${SITE}${path}`,
      publisher: { '@type': 'Organization', name: 'HR Wall', url: `${SITE}/` },
    },
    body: `    <p class="crumbs"><a href="/guides/">Guides</a></p>
    <h1>${esc(g.title)}</h1>
    <p class="updated">Updated ${longDate(g.updated)}</p>
${g.body}
    <aside class="next" aria-label="More guides">
      <h2>More guides</h2>
      <ul>${others.map((o) => `<li><a href="/guides/${o.slug}/">${esc(o.title)}</a></li>`).join('')}</ul>
      <p><a class="btn primary" href="/app/?demo">Try the wall with simulated athletes</a></p>
    </aside>`,
  }));
}

write('guides/index.html', page({
  path: '/guides/',
  title: 'Guides for running a heart rate wall',
  description: 'Set up the TV, pick zones for HIIT, fix strap pairing, compare group heart rate tools, and see exactly how HR Wall calculates every number.',
  type: 'website',
  body: `    <h1>Guides</h1>
    <p class="lede">Short, practical pages for coaches who put heart rate on a screen.</p>
    <ul class="guide-list">
${guides.map((g) => `      <li><a href="/guides/${g.slug}/"><strong>${esc(g.title)}</strong><span>${esc(g.description)}</span></a></li>`).join('\n')}
    </ul>`,
}));

write('changelog/index.html', page({
  path: '/changelog/',
  title: 'Changelog',
  description: 'What changed in HR Wall and when.',
  type: 'website',
  body: `    <h1>Changelog</h1>
    <p class="lede">Every release, newest first.</p>
${changelog.map((c) => `    <section class="release">
      <h2>${esc(c.title)}</h2>
      <p class="updated"><time datetime="${c.date}">${longDate(c.date)}</time></p>
      <ul>${c.items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>
    </section>`).join('\n')}`,
}));

// Sitemap: each page's own date. The home page takes the newest date of anything on the site.
const newest = [...guides.map((g) => g.updated), ...changelog.map((c) => c.date)].sort().at(-1);
const urls = [
  ['/', newest],
  ['/guides/', newest],
  ...guides.map((g) => [`/guides/${g.slug}/`, g.updated]),
  ['/changelog/', changelog[0].date],
  ['/privacy/', '2026-12-08'],
];
write('public/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(([p, d]) => `  <url><loc>${SITE}${p}</loc><lastmod>${d}</lastmod></url>`).join('\n')}
</urlset>
`);

// Health check for uptime monitors: a static file, so it answers even if the app bundle is broken.
let commit = 'unknown';
try { commit = execSync('git rev-parse --short HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch { /* not a git checkout */ }
write('public/health.json', JSON.stringify({ status: 'ok', commit, built: new Date().toISOString() }) + '\n');

console.log(`pages: ${guides.length} guides, changelog, sitemap (${urls.length} urls), health.json`);
