import { useCallback, useEffect, useState } from 'react';

import { LANGUAGE_STORAGE_KEY } from '../constants';
import { MESSAGES, resolveLanguage } from '../i18n';
import type { AppLanguage } from '../i18n';
import { isAppLanguage, persistAppLanguage } from '../i18n/languageLogic';

function detectBrowserLanguage(): AppLanguage {
  try {
    return resolveLanguage(chrome.i18n.getUILanguage());
  } catch {
    return resolveLanguage(navigator.language);
  }
}

/** Loads, persists, and synchronizes the selected interface language. */
export function useLanguage() {
  const [language, setLanguageState] = useState<AppLanguage>(
    detectBrowserLanguage,
  );

  useEffect(() => {
    let active = true;
    const loadLanguage = async (): Promise<void> => {
      try {
        const stored = await chrome.storage.sync.get(LANGUAGE_STORAGE_KEY);
        const value: unknown = stored[LANGUAGE_STORAGE_KEY];
        if (active && isAppLanguage(value)) setLanguageState(value);
      } catch {
        // Browser language remains the safe fallback when sync storage is unavailable.
      }
    };
    void loadLanguage();

    const handleStorageChange = (
      changes: Record<string, chrome.storage.StorageChange>,
      areaName: string,
    ): void => {
      const value: unknown = changes[LANGUAGE_STORAGE_KEY]?.newValue;
      if (areaName === 'sync' && isAppLanguage(value)) setLanguageState(value);
    };
    chrome.storage.onChanged.addListener(handleStorageChange);
    return () => {
      active = false;
      chrome.storage.onChanged.removeListener(handleStorageChange);
    };
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const setLanguage = useCallback(async (value: AppLanguage): Promise<void> => {
    try {
      await persistAppLanguage(
        value,
        async (nextLanguage) => {
          await chrome.storage.sync.set({
            [LANGUAGE_STORAGE_KEY]: nextLanguage,
          });
        },
        setLanguageState,
      );
    } catch {
      // Keep the last persisted language when synchronized storage is unavailable.
    }
  }, []);

  return { language, messages: MESSAGES[language], setLanguage };
}
