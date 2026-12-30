import { useEffect } from 'react';

import { DEFAULT_SETTINGS, STORAGE_KEYS } from '../constants';
import type { AccentTheme, ExtensionSettings, ThemeMode } from '../types';

const DARK_SCHEME_QUERY = '(prefers-color-scheme: dark)';

/** Applies the synchronized Tabloom theme to the current extension document. */
export function useTheme(): void {
  useEffect(() => {
    let active = true;
    let themeMode: ThemeMode = DEFAULT_SETTINGS.themeMode;
    const mediaQuery = window.matchMedia(DARK_SCHEME_QUERY);

    const applyTheme = (accentTheme: AccentTheme): void => {
      if (!active) return;
      const resolvedTheme = resolveThemeMode(themeMode, mediaQuery.matches);
      document.documentElement.dataset.theme = resolvedTheme;
      document.documentElement.dataset.accent = accentTheme;
      document.documentElement.style.colorScheme = resolvedTheme;
    };

    const loadTheme = async (): Promise<void> => {
      try {
        const stored = await chrome.storage.sync.get(STORAGE_KEYS.settings);
        const storedTheme = resolveStoredTheme(stored[STORAGE_KEYS.settings]);
        themeMode = storedTheme.themeMode;
        applyTheme(storedTheme.accentTheme);
      } catch {
        applyTheme(DEFAULT_SETTINGS.accentTheme);
      }
    };

    const getCurrentAccent = (): AccentTheme => {
      const value = document.documentElement.dataset.accent;
      return isAccentTheme(value) ? value : DEFAULT_SETTINGS.accentTheme;
    };
    const handleSchemeChange = (): void => {
      if (themeMode === 'auto') applyTheme(getCurrentAccent());
    };
    const handleStorageChange = (
      changes: Record<string, chrome.storage.StorageChange>,
      areaName: string,
    ): void => {
      try {
        if (areaName !== 'sync') return;
        const change = changes[STORAGE_KEYS.settings];
        if (change === undefined) return;
        const storedTheme = resolveStoredTheme(change.newValue);
        themeMode = storedTheme.themeMode;
        applyTheme(storedTheme.accentTheme);
      } catch {
        // Ignore storage events raised after the extension context is invalid
        // (e.g. during a reload or update).
      }
    };
    void loadTheme();
    mediaQuery.addEventListener('change', handleSchemeChange);
    chrome.storage.onChanged.addListener(handleStorageChange);
    return () => {
      active = false;
      mediaQuery.removeEventListener('change', handleSchemeChange);
      chrome.storage.onChanged.removeListener(handleStorageChange);
    };
  }, []);
}

/** Resolves automatic mode from the browser's preferred color scheme. */
export function resolveThemeMode(
  mode: ThemeMode,
  prefersDark: boolean,
): Exclude<ThemeMode, 'auto'> {
  return mode === 'auto' ? (prefersDark ? 'dark' : 'light') : mode;
}

/** Normalizes synchronized theme fields, including a removed settings item. */
export function resolveStoredTheme(value: unknown): {
  themeMode: ThemeMode;
  accentTheme: AccentTheme;
} {
  const settings =
    typeof value === 'object' && value !== null
      ? (value as Partial<ExtensionSettings>)
      : undefined;
  return {
    themeMode: isThemeMode(settings?.themeMode)
      ? settings.themeMode
      : DEFAULT_SETTINGS.themeMode,
    accentTheme: isAccentTheme(settings?.accentTheme)
      ? settings.accentTheme
      : DEFAULT_SETTINGS.accentTheme,
  };
}

function isThemeMode(value: unknown): value is ThemeMode {
  return value === 'auto' || value === 'light' || value === 'dark';
}

function isAccentTheme(value: unknown): value is AccentTheme {
  return (
    value === 'teal' ||
    value === 'blue' ||
    value === 'coral' ||
    value === 'violet'
  );
}
