import { CONFIG } from './core/config';
import { initAnalytics } from './analytics';
import { renderCheck } from './app/check';
import { appHref, href, initPageLocale, m, t } from './app/i18n';
import { mountOnPage } from './app/xcard';

/* Static pages are rendered per locale at build time. This file only adds the live laptop check and the ad slot. */
initAnalytics();

const ready = initPageLocale();
void ready.then(() => mountOnPage());

const check = document.getElementById('landing-check');
if (check) {
  void ready.then(() => renderCheck(check, { liveCount: 0, rememberSupported: false }, true).then(() => {
    const p = document.createElement('p');
    p.className = 'fine';
    p.innerHTML = t(m.check.landingNextHtml, { app: appHref(), demo: appHref('demo'), guides: href('/guides/') });
    check.append(p);
  }));
}

if (CONFIG.ads.adsenseClient && CONFIG.ads.adsenseSlot) {
  const slot = document.getElementById('ad-slot');
  if (slot) {
    slot.hidden = false;
    const s = document.createElement('script');
    s.async = true;
    s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(CONFIG.ads.adsenseClient)}`;
    s.crossOrigin = 'anonymous';
    document.head.append(s);
    const ins = document.createElement('ins');
    ins.className = 'adsbygoogle';
    ins.style.display = 'block';
    ins.dataset.adClient = CONFIG.ads.adsenseClient;
    ins.dataset.adSlot = CONFIG.ads.adsenseSlot;
    ins.dataset.adFormat = 'auto';
    ins.dataset.fullWidthResponsive = 'true';
    slot.append(ins);
    const w = window as unknown as { adsbygoogle?: unknown[] };
    (w.adsbygoogle = w.adsbygoogle || []).push({});
  }
}
