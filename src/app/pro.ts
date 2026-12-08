import { color } from '../core/tokens';
import { track } from '../analytics';
import { CONFIG } from '../core/config';
import { formatKey, isValidKey, normalizeKey } from '../core/license';
import { dlg } from './dialogs';
import { $, h, toast } from './dom';
import { m, t } from './i18n';
import * as store from './store';

export function openPro(reason = '') {
  const p = m.app.pro;
  $('pro-reason').textContent = reason || (store.isPro() ? p.active : p.pitch);
  $('pro-tick4').textContent = t(p.tick4, { n: CONFIG.FREE_ATHLETE_LIMIT });
  $('pro-price').textContent = p.price;
  const help = $('pro-help');
  help.hidden = !CONFIG.pro.supportEmail;
  if (CONFIG.pro.supportEmail) {
    const [before, after] = p.lostKey.split('{email}');
    help.replaceChildren(before, h('a', { href: `mailto:${CONFIG.pro.supportEmail}` }, CONFIG.pro.supportEmail), after ?? '');
  }
  const pay = $<HTMLAnchorElement>('pro-pay');
  const link = CONFIG.pro.paypalLink;
  $('pro-how').textContent = link ? p.howPaid : p.howSoon;
  if (link) pay.href = link;
  else pay.removeAttribute('href');
  pay.hidden = !link;
  $('pro-pay-missing').hidden = !!link;
  if (!link && import.meta.env.DEV) console.info('HR Wall: set CONFIG.pro.paypalLink in src/config.ts to turn on payments.');
  $<HTMLInputElement>('pro-key').value = store.getLicense();
  $('pro-msg').textContent = store.isPro() ? p.activeShort : '';
  dlg('dlg-pro').showModal();
  track('pro_open');
}

export function activatePro(e: Event) {
  const raw = $<HTMLInputElement>('pro-key').value;
  if (!raw.trim()) return;
  e.preventDefault();
  if (!isValidKey(raw)) {
    $('pro-msg').textContent = m.app.pro.badKey;
    return;
  }
  store.setLicense(formatKey(normalizeKey(raw)));
  $('pro-msg').textContent = m.app.pro.activated;
  applyBrand();
  track('pro_activated');
  setTimeout(() => dlg('dlg-pro').close(), 900);
}

export function openBrand() {
  if (!store.isPro()) return openPro(m.app.brand.proOnly);
  const b = store.getBrand();
  const f = $<HTMLFormElement>('form-brand');
  (f.elements.namedItem('gymName') as HTMLInputElement).value = b.gymName;
  (f.elements.namedItem('accent') as HTMLInputElement).value = b.accent;
  (f.elements.namedItem('logo') as HTMLInputElement).value = '';
  $('brand-msg').textContent = b.logo ? m.app.brand.saved : '';
  dlg('dlg-brand').showModal();
}

export async function saveBrand() {
  const f = $<HTMLFormElement>('form-brand');
  const b = store.getBrand();
  b.gymName = (f.elements.namedItem('gymName') as HTMLInputElement).value.trim().slice(0, 40);
  b.accent = (f.elements.namedItem('accent') as HTMLInputElement).value;
  const file = (f.elements.namedItem('logo') as HTMLInputElement).files?.[0];
  if (file && file.size > 200 * 1024) {
    toast(m.app.brand.tooBig);
  } else if (file) {
    b.logo = await new Promise<string>((res) => {
      const r = new FileReader();
      r.onload = () => res(String(r.result));
      r.readAsDataURL(file);
    });
  }
  if (!store.setBrand(b)) toast(m.app.brand.saveFailed);
  applyBrand();
}

export function clearLogo() {
  const b = store.getBrand();
  b.logo = '';
  store.setBrand(b);
  applyBrand();
  $('brand-msg').textContent = m.app.brand.cleared;
}

export function applyBrand() {
  const pro = store.isPro();
  const b = store.getBrand();
  document.documentElement.style.setProperty('--accent', pro ? b.accent : color.accent);
  document.body.classList.toggle('branded', pro && !!b.accent && b.accent.toLowerCase() !== color.accent.toLowerCase());
  $('brand-name').textContent = pro && b.gymName ? b.gymName : 'HR Wall'; // product name, same in every language
  const logo = $<HTMLImageElement>('brand-logo');
  logo.hidden = !(pro && b.logo);
  if (pro && b.logo) logo.src = b.logo;
}
