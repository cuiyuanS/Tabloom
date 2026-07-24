import {
  isLanguagePreference,
  resolveLanguage,
  type LanguagePreference,
} from './locales';

export { isAppLanguage } from './locales';

/** Applies a storage snapshot only when no newer language event superseded it. */
export function resolveContentLanguageSnapshot(
  current: string,
  stored: unknown,
  _requestRevision: number,
  _currentRevision: number,
): string {
  if (_requestRevision !== _currentRevision) return current;
  return isLanguagePreference(stored) && stored !== 'system' ? stored : current;
}

/** Resolves the system setting to the browser locale while preserving explicit choices. */
export function resolveEffectiveLanguage(
  preference: LanguagePreference,
  browserLocale: string | undefined,
): string {
  return preference === 'system' ? resolveLanguage(browserLocale) : preference;
}

/** Persists a language before exposing it as the active interface state. */
export async function persistAppLanguage<T extends LanguagePreference>(
  value: T,
  persist: (value: T) => Promise<void>,
  apply: (value: T) => void,
): Promise<void> {
  await persist(value);
  apply(value);
}
