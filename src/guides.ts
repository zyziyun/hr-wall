import { initPageLocale } from './app/i18n';
import { mountOnPage } from './app/xcard';

/* Guide pages: only the follow-on-X card, once the reader reaches the end. */
void initPageLocale().then(() => mountOnPage());
