import { adapterAvailable, bluetoothSupport } from '../hr/ble';
import { h } from './dom';

const REASONS: Record<string, string> = {
  ios: 'iPhone and iPad browsers cannot use Web Bluetooth, including Chrome on iOS. Use a Windows, Mac, Linux or ChromeOS laptop.',
  safari: 'Safari does not support Web Bluetooth. Open this page in Chrome or Edge.',
  firefox: 'Firefox does not support Web Bluetooth. Open this page in Chrome or Edge.',
  insecure: 'Bluetooth only works on https pages. Open the https address of this site.',
  other: 'This browser cannot talk to Bluetooth straps. Use Chrome or Edge on a desktop or laptop.',
};

export interface CheckInfo {
  liveCount: number;
  rememberSupported: boolean;
}

function line(ok: boolean | null, title: string, detail: string) {
  const mark = ok === true ? 'ok' : ok === false ? 'bad' : 'unknown';
  const label = ok === true ? 'Yes' : ok === false ? 'No' : 'Unknown';
  return h('li', { class: `check-item ${mark}` },
    h('span', { class: 'check-mark', 'aria-hidden': 'true' }, ok === true ? '✓' : ok === false ? '✕' : '?'),
    h('span', {}, h('strong', {}, `${title}: `), h('span', { class: 'sr' }, `${label}. `), detail));
}

export async function renderCheck(target: HTMLElement, info: CheckInfo, compact = false) {
  const sup = bluetoothSupport();
  const list = h('ul', { class: 'check-list' });
  list.append(line(sup.supported, 'Browser', sup.supported ? 'Web Bluetooth is available.' : REASONS[sup.reason ?? 'other']));
  if (sup.supported) {
    const avail = await adapterAvailable();
    list.append(line(avail, 'Bluetooth adapter', avail === true ? 'Found and switched on.' : avail === false ? 'Not found or switched off. Turn Bluetooth on in system settings.' : 'Chrome did not say. Try adding a strap.'));
    if (!compact) {
      list.append(line(info.liveCount > 0 ? true : null, 'Straps connected now', `${info.liveCount}. Add straps one at a time. If a new one will not connect while the others stay live, you have found this laptop's limit. Public reports range from about 4 to 7.`));
      list.append(line(info.rememberSupported, 'Reconnect after reload', info.rememberSupported
        ? 'Chrome can reconnect known straps without the picker.'
        : 'Chrome will ask you to pick each strap again after a reload. Names and max HR still come back automatically.'));
    }
  }
  target.replaceChildren(list);
}
