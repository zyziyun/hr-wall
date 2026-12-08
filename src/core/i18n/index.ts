import { en, type Messages } from './en';
import type { Locale } from './locales';

export * from './locales';
export { en, type Messages };

/** English is bundled; the other locales load on demand so the wall does not ship four copies. */
export async function loadMessages(locale: Locale): Promise<Messages> {
  switch (locale) {
    case 'zh': return (await import('./zh')).zh;
    case 'fr': return (await import('./fr')).fr;
    case 'es': return (await import('./es')).es;
    default: return en;
  }
}
