import {
  DEFAULT_SETTINGS,
  STORAGE_KEYS,
  STORAGE_SCHEMA_VERSION,
} from '../constants';
import type { ExtensionSettings, GroupingSummary } from '../types';
import { normalizeError } from '../utils/error';

function mergeSettings(
  settings?: Partial<ExtensionSettings>,
): ExtensionSettings {
  const cleanSettings = { ...(settings ?? {}) };
  delete (cleanSettings as Record<string, unknown>).rememberColors;
  return {
    ...DEFAULT_SETTINGS,
    ...cleanSettings,
    ignoredDomains: [
      ...(settings?.ignoredDomains ?? DEFAULT_SETTINGS.ignoredDomains),
    ],
    blockedDomains: [
      ...(settings?.blockedDomains ?? DEFAULT_SETTINGS.blockedDomains),
    ],
    customRules: [...(settings?.customRules ?? DEFAULT_SETTINGS.customRules)],
    quickLinks: (settings?.quickLinks ?? DEFAULT_SETTINGS.quickLinks).map(
      (link) => ({ ...link }),
    ),
  };
}

/** Reads extension settings from synchronized Chrome storage with defaults applied. */
export async function getSettings(): Promise<ExtensionSettings> {
  try {
    const stored = await chrome.storage.sync.get([
      STORAGE_KEYS.settings,
      STORAGE_KEYS.schemaVersion,
    ]);
    const settings = stored[STORAGE_KEYS.settings] as
      Partial<ExtensionSettings> | undefined;
    const schemaVersion = stored[STORAGE_KEYS.schemaVersion] as
      number | undefined;
    const merged = mergeSettings(settings);

    if (schemaVersion !== STORAGE_SCHEMA_VERSION) {
      await chrome.storage.sync.set({
        [STORAGE_KEYS.settings]: merged,
        [STORAGE_KEYS.schemaVersion]: STORAGE_SCHEMA_VERSION,
      });
    }

    return merged;
  } catch (error: unknown) {
    throw normalizeError(error, 'STORAGE_READ_FAILED');
  }
}

/** Merges and persists a settings patch in synchronized Chrome storage. */
export async function updateSettings(
  patch: Partial<ExtensionSettings>,
): Promise<ExtensionSettings> {
  try {
    const current = await getSettings();
    const settings = mergeSettings({ ...current, ...patch });
    await chrome.storage.sync.set({
      [STORAGE_KEYS.settings]: settings,
      [STORAGE_KEYS.schemaVersion]: STORAGE_SCHEMA_VERSION,
    });
    return settings;
  } catch (error: unknown) {
    throw normalizeError(error, 'STORAGE_WRITE_FAILED');
  }
}

/** Persists the latest grouping summary for popup status continuity. */
export async function saveLastSummary(summary: GroupingSummary): Promise<void> {
  try {
    await chrome.storage.sync.set({ [STORAGE_KEYS.lastSummary]: summary });
  } catch (error: unknown) {
    throw normalizeError(error, 'STORAGE_WRITE_FAILED');
  }
}

export const storageService = {
  getSettings,
  updateSettings,
  saveLastSummary,
};
