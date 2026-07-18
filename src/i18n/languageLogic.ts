import type { AppLanguage } from './index';

/** Checks whether an untrusted stored value is a supported interface language. */
export function isAppLanguage(value: unknown): value is AppLanguage {
  return value === 'en' || value === 'zh-CN';
}

/** Applies a storage snapshot only when no newer language event superseded it. */
export function resolveContentLanguageSnapshot(
  current: string,
  stored: unknown,
  _requestRevision: number,
  _currentRevision: number,
): string {
  if (_requestRevision !== _currentRevision) return current;
  return isAppLanguage(stored) ? stored : current;
}

/** Persists a language before exposing it as the active interface state. */
export async function persistAppLanguage(
  value: AppLanguage,
  persist: (value: AppLanguage) => Promise<void>,
  apply: (value: AppLanguage) => void,
): Promise<void> {
  await persist(value);
  apply(value);
}
