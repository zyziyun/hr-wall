import { CONFIG } from './core/config';
import { initAnalytics } from './analytics';
import { renderCheck } from './app/check';

initAnalytics();

const list = document.getElementById('strap-list');
if (list) {
  let anyLink = false;
  for (const s of CONFIG.straps) {
    const li = document.createElement('li');
    const name = document.createElement(s.url ? 'a' : 'strong');
    name.textContent = s.name;
    if (s.url) {
      anyLink = true;
      (name as HTMLAnchorElement).href = s.url;
      (name as HTMLAnchorElement).rel = 'sponsored noopener';
      (name as HTMLAnchorElement).target = '_blank';
    }
    const note = document.createElement('span');
    note.textContent = s.note;
    li.append(name, note);
    list.append(li);
  }
  const aff = document.getElementById('affiliate-note');
  if (aff) aff.hidden = !anyLink;
}

const check = document.getElementById('landing-check');
if (check) {
  renderCheck(check, { liveCount: 0, rememberSupported: false }, true).then(() => {
    const p = document.createElement('p');
    p.className = 'fine';
    p.innerHTML = 'Both green? Grab one strap and press <a href="/app/">Add strap</a>. Not green? <a href="/app/?demo">The demo</a> still runs.';
    check.append(p);
  });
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
