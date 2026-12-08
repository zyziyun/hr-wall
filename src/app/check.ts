import { adapterAvailable, bluetoothSupport } from './ble';
import { h } from './dom';
import { m, t } from './i18n';

type Reason = 'ios' | 'safari' | 'firefox' | 'insecure' | 'other';
const reason = (r: string | undefined) => m.check[(['ios', 'safari', 'firefox', 'insecure'].includes(r ?? '') ? r : 'other') as Reason];

export interface CheckInfo {
  liveCount: number;
  rememberSupported: boolean;
}

function line(ok: boolean | null, title: string, detail: string) {
  const mark = ok === true ? 'ok' : ok === false ? 'bad' : 'unknown';
  const label = ok === true ? m.check.yes : ok === false ? m.check.no : m.check.unknown;
  return h('li', { class: `check-item ${mark}` },
    h('span', { class: 'check-mark', 'aria-hidden': 'true' }, ok === true ? '✓' : ok === false ? '✕' : '?'),
    h('span', {}, h('strong', {}, `${title}${m.check.sep}`), h('span', { class: 'sr' }, `${label}. `), detail));
}

export async function renderCheck(target: HTMLElement, info: CheckInfo, compact = false) {
  const sup = bluetoothSupport();
  const list = h('ul', { class: 'check-list' });
  const c = m.check;
  list.append(line(sup.supported, c.browser, sup.supported ? c.browserOk : reason(sup.reason)));
  if (sup.supported) {
    const avail = await adapterAvailable();
    list.append(line(avail, c.adapter, avail === true ? c.adapterOk : avail === false ? c.adapterOff : c.adapterUnknown));
    if (!compact) {
      list.append(line(info.liveCount > 0 ? true : null, c.live, t(c.liveDetail, { n: info.liveCount })));
      list.append(line(info.rememberSupported, c.remember, info.rememberSupported ? c.rememberYes : c.rememberNo));
    }
  }
  target.replaceChildren(list);
}
