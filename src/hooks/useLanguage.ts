import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';

import { LANGUAGE_STORAGE_KEY } from '../constants';
import {
  ensureMessages,
  getMessageVersion,
  getTextDirection,
  MESSAGES,
  resolveBrowserLocale,
  subscribeToMessages,
} from '../i18n';
import type { AppLanguage, LanguagePreference } from '../i18n';
import {
  persistAppLanguage,
  resolveEffectiveLanguage,
  resolveLanguageStorageValue,
} from '../i18n/languageLogic';

/** Loads, persists, and synchronizes the selected interface language. */
export function useLanguage() {
  const [preference, setPreference] = useState<LanguagePreference>('system');
  const language: AppLanguage = resolveEffectiveLanguage(
    preference,
    resolveBrowserLocale(),
  );
  // Re-render once a lazily loaded locale catalog finishes loading.
  useSyncExternalStore(subscribeToMessages, getMessageVersion);

  useEffect(() => {
    void ensureMessages(language);
  }, [language]);

  useEffect(() => {
    let active = true;
    const loadLanguage = async (): Promise<void> => {
      try {
        const stored = await chrome.storage.sync.get(LANGUAGE_STORAGE_KEY);
        if (active) {
          setPreference(
            resolveLanguageStorageValue(stored[LANGUAGE_STORAGE_KEY]),
          );
        }
      } catch {
        // Browser language remains the safe fallback when sync storage is unavailable.
      }
    };
    void loadLanguage();

    const handleStorageChange = (
      changes: Record<string, chrome.storage.StorageChange>,
      areaName: string,
    ): void => {
      if (areaName !== 'sync') return;
      const change = changes[LANGUAGE_STORAGE_KEY];
      if (change === undefined) return;
      setPreference(resolveLanguageStorageValue(change.newValue));
    };
    chrome.storage.onChanged.addListener(handleStorageChange);
    return () => {
      active = false;
      chrome.storage.onChanged.removeListener(handleStorageChange);
    };
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = getTextDirection(language);
  }, [language]);

  const setLanguage = useCallback(async (value: LanguagePreference): Promise<void> => {
    try {
      await persistAppLanguage(
        value,
        async (nextLanguage) => {
          await chrome.storage.sync.set({
            [LANGUAGE_STORAGE_KEY]: nextLanguage,
          });
        },
        setPreference,
      );
    } catch {
      // Keep the last persisted language when synchronized storage is unavailable.
    }
  }, []);

  return { language, preference, messages: MESSAGES[language], setLanguage };
}
