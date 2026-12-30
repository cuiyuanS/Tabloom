import { CATALOGS } from './generated/catalogManifest';
import type { MessageCatalog } from './catalog';
import type { AppLanguage } from './locales';
import { injectCatalog } from './index';

/**
 * Loads a locale catalog from the statically bundled manifest. Used by the
 * content script, whose execution context cannot rely on dynamic chunk
 * imports the way the extension pages can.
 */
let injectedLanguage: AppLanguage | null = null;

/** Injects the static catalog for a language once per language change. */
export function ensureStaticMessages(language: AppLanguage): void {
  if (language === injectedLanguage) return;
  const catalog: MessageCatalog | undefined = CATALOGS[language];
  if (catalog !== undefined) {
    injectCatalog(language, catalog);
    injectedLanguage = language;
  }
}
