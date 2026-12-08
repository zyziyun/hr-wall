import { CONFIG } from './core/config';

declare global {
  interface Window { plausible?: (e: string, o?: { props?: Record<string, string | number> }) => void }
}

/** Loads Plausible only when the owner configured a domain. No cookies, no personal data. */
export function initAnalytics() {
  const d = CONFIG.analytics.plausibleDomain;
  if (!d || document.querySelector('script[data-domain]')) return;
  // Plausible's queue stub: events fired before the script loads are kept and sent after.
  type Q = { (...a: unknown[]): void; q?: unknown[][] };
  const stub: Q = function (...a: unknown[]) { (stub.q = stub.q || []).push(a); };
  window.plausible = window.plausible || (stub as unknown as typeof window.plausible);
  const s = document.createElement('script');
  s.defer = true;
  s.dataset.domain = d;
  s.src = 'https://plausible.io/js/script.tagged-events.js';
  document.head.append(s);
}

export function track(event: string, props?: Record<string, string | number>) {
  try {
    window.plausible?.(event, props ? { props } : undefined);
  } catch {
    /* analytics must never break the wall */
  }
}
