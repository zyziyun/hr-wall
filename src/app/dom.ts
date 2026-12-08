import { sessionCsv, type SessionSummary } from '../core/summary';
import { m } from './i18n';
export const $ = <T extends HTMLElement = HTMLElement>(id: string) => {
  const el = document.getElementById(id);
  if (!el) throw new Error(`missing #${id}`);
  return el as T;
};

export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attrs: Record<string, string> = {},
  ...children: (Node | string)[]
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') el.className = v;
    else el.setAttribute(k, v);
  }
  for (const c of children) el.append(c);
  return el;
}

let toastTimer: ReturnType<typeof setTimeout> | null = null;
export function toast(msg: string, ms = 4000) {
  const t = $('toast');
  t.textContent = msg;
  t.classList.add('show');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), ms);
}

export function hideToast() {
  $('toast').classList.remove('show');
}

export function download(name: string, blob: Blob) {
  const url = URL.createObjectURL(blob);
  const a = h('a', { href: url, download: name });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

/** CSV as a Blob with a UTF-8 BOM, so Excel shows accented names correctly. */
export function csvBlob(s: SessionSummary): Blob {
  return new Blob(['\uFEFF' + sessionCsv(s, m.app.csv)], { type: 'text/csv;charset=utf-8' });
}
