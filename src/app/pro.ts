import { color } from '../core/tokens';
import { track } from '../analytics';
import { CONFIG } from '../core/config';
import { formatKey, isValidKey, normalizeKey } from '../core/license';
import { dlg } from './dialogs';
import { $, h, toast } from './dom';
import * as store from './store';

export function openPro(reason = '') {
  $('pro-reason').textContent = reason || (store.isPro() ? 'Pro is active on this laptop. Thank you.' : 'For coaches who run this every week.');
  document.querySelectorAll('.free-limit').forEach((e) => (e.textContent = String(CONFIG.FREE_ATHLETE_LIMIT)));
  $('pro-price').textContent = CONFIG.pro.priceLabel;
  const help = $('pro-help');
  help.hidden = !CONFIG.pro.supportEmail;
  if (CONFIG.pro.supportEmail) {
    help.replaceChildren('Lost your key or paid and did not get one? Email ', h('a', { href: `mailto:${CONFIG.pro.supportEmail}` }, CONFIG.pro.supportEmail), '.');
  }
  const pay = $<HTMLAnchorElement>('pro-pay');
  const link = CONFIG.pro.paypalLink;
  $('pro-how').textContent = link
    ? 'Pay through PayPal and you get a key by email. Paste it here. The key is checked on this laptop, so it works offline.'
    : 'Pro opens soon. If you already have a key, paste it here.';
  if (link) pay.href = link;
  else pay.removeAttribute('href');
  pay.hidden = !link;
  $('pro-pay-missing').hidden = !!link;
  if (!link && import.meta.env.DEV) console.info('HR Wall: set CONFIG.pro.paypalLink in src/config.ts to turn on payments.');
  $<HTMLInputElement>('pro-key').value = store.getLicense();
  $('pro-msg').textContent = store.isPro() ? 'Active.' : '';
  dlg('dlg-pro').showModal();
  track('pro_open');
}

export function activatePro(e: Event) {
  const raw = $<HTMLInputElement>('pro-key').value;
  if (!raw.trim()) return;
  e.preventDefault();
  if (!isValidKey(raw)) {
    $('pro-msg').textContent = 'That key does not look right. Check for typos; it starts with HRW.';
    return;
  }
  store.setLicense(formatKey(normalizeKey(raw)));
  $('pro-msg').textContent = 'Pro is active on this laptop.';
  applyBrand();
  track('pro_activated');
  setTimeout(() => dlg('dlg-pro').close(), 900);
}

export function openBrand() {
  if (!store.isPro()) return openPro('Branding is part of Pro.');
  const b = store.getBrand();
  const f = $<HTMLFormElement>('form-brand');
  (f.elements.namedItem('gymName') as HTMLInputElement).value = b.gymName;
  (f.elements.namedItem('accent') as HTMLInputElement).value = b.accent;
  (f.elements.namedItem('logo') as HTMLInputElement).value = '';
  $('brand-msg').textContent = b.logo ? 'A logo is saved.' : '';
  dlg('dlg-brand').showModal();
}

export async function saveBrand() {
  const f = $<HTMLFormElement>('form-brand');
  const b = store.getBrand();
  b.gymName = (f.elements.namedItem('gymName') as HTMLInputElement).value.trim().slice(0, 40);
  b.accent = (f.elements.namedItem('accent') as HTMLInputElement).value;
  const file = (f.elements.namedItem('logo') as HTMLInputElement).files?.[0];
  if (file && file.size > 200 * 1024) {
    toast('That logo is over 200 KB. Use a smaller PNG or SVG.');
  } else if (file) {
    b.logo = await new Promise<string>((res) => {
      const r = new FileReader();
      r.onload = () => res(String(r.result));
      r.readAsDataURL(file);
    });
  }
  if (!store.setBrand(b)) toast('Could not save branding. Browser storage may be full.');
  applyBrand();
}

export function clearLogo() {
  const b = store.getBrand();
  b.logo = '';
  store.setBrand(b);
  applyBrand();
  $('brand-msg').textContent = 'Logo cleared.';
}

export function applyBrand() {
  const pro = store.isPro();
  const b = store.getBrand();
  document.documentElement.style.setProperty('--accent', pro ? b.accent : color.accent);
  document.body.classList.toggle('branded', pro && !!b.accent && b.accent.toLowerCase() !== color.accent.toLowerCase());
  $('brand-name').textContent = pro && b.gymName ? b.gymName : 'HR Wall';
  const logo = $<HTMLImageElement>('brand-logo');
  logo.hidden = !(pro && b.logo);
  if (pro && b.logo) logo.src = b.logo;
}
