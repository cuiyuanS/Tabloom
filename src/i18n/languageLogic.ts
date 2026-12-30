import {
  isLanguagePreference,
  resolveLanguage,
  type AppLanguage,
  type LanguagePreference,
} from './locales';

export { isAppLanguage, isLanguagePreference } from './locales';

/** Applies a storage snapshot only when no newer language event superseded it. */
export function resolveContentLanguageSnapshot(
  current: LanguagePreference,
  stored: unknown,
  _requestRevision: number,
  _currentRevision: number,
): LanguagePreference;

/** Allows legacy callers that hold an arbitrary browser locale string. */
export function resolveContentLanguageSnapshot(
  current: string,
  stored: unknown,
  _requestRevision: number,
  _currentRevision: number,
): string;
/** Resolves the current snapshot while preserving a newer event's value. */
export function resolveContentLanguageSnapshot(
  current: string,
  stored: unknown,
  _requestRevision: number,
  _currentRevision: number,
): string {
  if (_requestRevision !== _currentRevision) return current;
  return isLanguagePreference(stored) ? stored : current;
}

/** Resolves the system setting to the browser locale while preserving explicit choices. */
export function resolveEffectiveLanguage(
  preference: LanguagePreference,
  browserLocale: string | undefined,
): AppLanguage {
  return preference === 'system' ? resolveLanguage(browserLocale) : preference;
}

/** Normalizes a synchronized language value, including a removed override. */
export function resolveLanguageStorageValue(
  value: unknown,
): LanguagePreference {
  return isLanguagePreference(value) ? value : 'system';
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
