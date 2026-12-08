// The home page body for one locale. Every word comes from the message file.
import { CONFIG } from '../../src/core/config.ts';
import { appHref, esc, links } from './layout.mjs';

export function landingJsonLd(locale, M) {
  const L = M.landing;
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: 'HR Wall',
      url: 'https://hrwall.vercel.app/',
      inLanguage: M.meta.htmlLang,
      applicationCategory: 'HealthApplication',
      operatingSystem: 'Windows, macOS, Linux, ChromeOS (Chrome or Edge)',
      description: L.ldDescription,
      offers: [
        { '@type': 'Offer', price: '0', priceCurrency: 'USD', name: L.ldFree },
        { '@type': 'Offer', price: '39', priceCurrency: 'USD', name: L.ldPro },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      inLanguage: M.meta.htmlLang,
      mainEntity: L.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
    },
  ];
}

export function landingBody(locale, M, guides) {
  const sfx = locale === 'en' ? '' : `-${locale}`; // screenshots are taken in each language by scripts/shots.mjs
  const L = M.landing;
  const K = links(locale);
  const anyAffiliate = CONFIG.straps.some((s) => s.url);
  const strap = (s) => {
    const name = s.url ? `<a href="${esc(s.url)}" rel="sponsored noopener" target="_blank">${esc(s.name)}</a>` : `<strong>${esc(s.name)}</strong>`;
    return `<li>${name}<span>${esc(L.strapNotes[s.key])}</span></li>`;
  };
  const pair = ([a, b]) => `<strong>${esc(a)}</strong> ${esc(b)}`;
  return `    <section class="hero">
      <div class="hero-copy">
        <p class="kicker">${esc(L.kicker)}</p>
        <h1>${esc(L.h1)}</h1>
        <p class="sub">${esc(L.sub)}</p>
        <div class="ctas">
          <a class="btn primary big" href="${K.app}">${esc(M.common.openWall)}</a>
          <a class="btn big" href="${K.demo}">${esc(L.ctaDemo)}</a>
        </div>
        <p class="fine">${esc(L.fine)}</p>
      </div>
      <figure class="hero-shot">
        <picture>
          <source srcset="/wall-demo${sfx}.webp" type="image/webp" />
          <img src="/wall-demo${sfx}.png" width="1280" height="800" alt="${esc(L.heroAlt)}" fetchpriority="high" />
        </picture>
        <figcaption>${esc(L.heroCaption)}</figcaption>
      </figure>
    </section>

    <section class="check-block" aria-labelledby="check-title">
      <h2 id="check-title">${esc(L.checkTitle)}</h2>
      <p>${esc(L.checkText)}</p>
      <div id="landing-check" class="check" aria-live="polite"><noscript>${esc(L.noscript)}</noscript></div>
    </section>

    <section id="how" aria-labelledby="how-title">
      <h2 id="how-title">${esc(L.howTitle)}</h2>
      <ol class="three">
${L.how.map((p) => `        <li>${pair(p)}</li>`).join('\n')}
      </ol>
    </section>

    <section aria-labelledby="wall-title">
      <h2 id="wall-title">${esc(L.wallTitle)}</h2>
      <div class="features">
${L.features.map(([h, p]) => `        <div><h3>${esc(h)}</h3><p>${esc(p)}</p></div>`).join('\n')}
      </div>
    </section>

    <section id="straps" aria-labelledby="straps-title">
      <h2 id="straps-title">${esc(L.strapsTitle)}</h2>
      <p>${esc(L.strapsText)}</p>
      <ul class="straps">
${CONFIG.straps.map((s) => `        ${strap(s)}`).join('\n')}
      </ul>
${anyAffiliate ? `      <p class="fine">${esc(L.affiliate)}</p>\n` : ''}    </section>

    <section aria-labelledby="limits-title" class="limits">
      <h2 id="limits-title">${esc(L.limitsTitle)}</h2>
      <ul>
${L.limits.map((p) => `        <li>${pair(p)}</li>`).join('\n')}
      </ul>
      <p>${esc(L.limitsOutro)}</p>
    </section>

    <section id="pricing" aria-labelledby="pricing-title">
      <h2 id="pricing-title">${esc(L.pricingTitle)}</h2>
      <div class="plans">
        <div class="plan">
          <h3>${esc(L.free)}</h3>
          <p class="price">$0</p>
          <ul>
${L.freeItems.map((i) => `            <li>${esc(i)}</li>`).join('\n')}
          </ul>
          <a class="btn" href="${K.app}">${esc(M.common.openWall)}</a>
        </div>
        <div class="plan pro">
          <h3>${esc(L.pro)}</h3>
          <p class="price">${esc(L.proPrice)} <span>${esc(L.perYear)}</span></p>
          <ul>
${L.proItems.map((i) => `            <li>${esc(i)}</li>`).join('\n')}
          </ul>
          <a class="btn primary" href="${appHref(locale, '', '#pro')}" id="pro-cta">${esc(L.getPro)}</a>
        </div>
        <figure class="plan-sample">
          <img src="/summary-sample${sfx}.png" width="540" height="634" loading="lazy" alt="${esc(L.sampleAlt)}" />
          <figcaption>${esc(L.sampleCaption)}</figcaption>
        </figure>
      </div>
    </section>

    <section id="guides" aria-labelledby="guides-title">
      <h2 id="guides-title">${esc(M.common.guides)}</h2>
      <ul class="guide-cards">
${guides.map((g) => `        <li><a href="${K.guides}${g.slug}/"><strong>${esc(g.title)}</strong><span>${esc(g.description)}</span></a></li>`).join('\n')}
      </ul>
    </section>

    <section id="faq" aria-labelledby="faq-title">
      <h2 id="faq-title">${esc(L.faqTitle)}</h2>
${L.faq.map(([q, a]) => `      <details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n')}
    </section>

    <aside id="ad-slot" class="ad-slot" hidden aria-label="${esc(L.adLabel)}"></aside>`;
}
