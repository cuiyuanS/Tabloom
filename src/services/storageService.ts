import {
  DEFAULT_SETTINGS,
  STORAGE_KEYS,
  STORAGE_SCHEMA_VERSION,
  SYNC_ITEM_BYTE_BUDGET,
} from '../constants';
import type { ExtensionSettings, GroupingSummary } from '../types';
import { normalizeError } from '../utils/error';

const MAX_DOMAIN_ITEMS = 100;
const MAX_CUSTOM_RULES = 100;
const MAX_QUICK_LINKS = 50;
const MAX_DOMAIN_LENGTH = 253;
const MAX_LABEL_LENGTH = 120;
const MAX_URL_LENGTH = 2048;

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function booleanOrDefault(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback;
}

function normalizeStringList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return [
    ...new Set(
      value.flatMap((item) => {
        if (typeof item !== 'string') return [];
        const normalized = item.trim().toLowerCase();
        return normalized.length > 0 && normalized.length <= MAX_DOMAIN_LENGTH
          ? [normalized]
          : [];
      }),
    ),
  ].slice(0, MAX_DOMAIN_ITEMS);
}

function isHttpUrl(value: string): boolean {
  if (value.length > MAX_URL_LENGTH) return false;
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

function getSerializedByteLength(value: unknown): number {
  return new TextEncoder().encode(JSON.stringify(value)).byteLength;
}

function trimSettingsToSyncBudget(
  settings: ExtensionSettings,
): ExtensionSettings {
  const trimmed: ExtensionSettings = {
    ...settings,
    ignoredDomains: [...settings.ignoredDomains],
    blockedDomains: [...settings.blockedDomains],
    customRules: settings.customRules.map((rule) => ({ ...rule })),
    quickLinks: settings.quickLinks.map((link) => ({ ...link })),
  };
  const collections = [
    trimmed.quickLinks,
    trimmed.customRules,
    trimmed.blockedDomains,
    trimmed.ignoredDomains,
  ] as Array<unknown[]>;

  while (getSerializedByteLength(trimmed) > SYNC_ITEM_BYTE_BUDGET) {
    const candidate = collections
      .filter((collection) => collection.length > 0)
      .sort((left, right) => {
        const leftSize = getSerializedByteLength(left.at(-1));
        const rightSize = getSerializedByteLength(right.at(-1));
        return rightSize - leftSize;
      })[0];
    if (!candidate) break;
    candidate.pop();
  }
  return trimmed;
}

/** Converts untrusted synchronized data into bounded extension settings. */
export function normalizeSettings(value: unknown): ExtensionSettings {
  const settings = isObject(value) ? value : {};
  const customRules = Array.isArray(settings.customRules)
    ? settings.customRules
        .flatMap((item) => {
          if (!isObject(item)) return [];
          const domain =
            typeof item.domain === 'string'
              ? item.domain.trim().toLowerCase()
              : '';
          const groupName =
            typeof item.groupName === 'string' ? item.groupName.trim() : '';
          return domain.length > 0 &&
            domain.length <= MAX_DOMAIN_LENGTH &&
            groupName.length > 0 &&
            groupName.length <= MAX_LABEL_LENGTH
            ? [{ domain, groupName }]
            : [];
        })
        .slice(0, MAX_CUSTOM_RULES)
    : [];
  const quickLinks = Array.isArray(settings.quickLinks)
    ? settings.quickLinks
        .flatMap((item) => {
          if (!isObject(item)) return [];
          const id = typeof item.id === 'string' ? item.id.trim() : '';
          const title = typeof item.title === 'string' ? item.title.trim() : '';
          const url = typeof item.url === 'string' ? item.url.trim() : '';
          return id.length > 0 &&
            id.length <= MAX_LABEL_LENGTH &&
            title.length > 0 &&
            title.length <= MAX_LABEL_LENGTH &&
            isHttpUrl(url)
            ? [{ id, title, url }]
            : [];
        })
        .slice(0, MAX_QUICK_LINKS)
    : DEFAULT_SETTINGS.quickLinks.map((link) => ({ ...link }));
  return trimSettingsToSyncBudget({
    collapseGroups: booleanOrDefault(
      settings.collapseGroups,
      DEFAULT_SETTINGS.collapseGroups,
    ),
    autoGroupNewTabs: booleanOrDefault(
      settings.autoGroupNewTabs,
      DEFAULT_SETTINGS.autoGroupNewTabs,
    ),
    ignoredDomains: normalizeStringList(settings.ignoredDomains),
    blockedDomains: normalizeStringList(settings.blockedDomains),
    customRules,
    themeMode:
      settings.themeMode === 'light' ||
      settings.themeMode === 'dark' ||
      settings.themeMode === 'auto'
        ? settings.themeMode
        : DEFAULT_SETTINGS.themeMode,
    accentTheme:
      settings.accentTheme === 'teal' ||
      settings.accentTheme === 'blue' ||
      settings.accentTheme === 'coral' ||
      settings.accentTheme === 'violet'
        ? settings.accentTheme
        : DEFAULT_SETTINGS.accentTheme,
    autoFreezeTabs: booleanOrDefault(
      settings.autoFreezeTabs,
      DEFAULT_SETTINGS.autoFreezeTabs,
    ),
    quickLinks,
    clipboardEnabled: booleanOrDefault(
      settings.clipboardEnabled,
      DEFAULT_SETTINGS.clipboardEnabled,
    ),
  });
}

/** Reads extension settings from synchronized Chrome storage with defaults applied. */
export async function getSettings(): Promise<ExtensionSettings> {
  try {
    const stored = await chrome.storage.sync.get([
      STORAGE_KEYS.settings,
      STORAGE_KEYS.schemaVersion,
    ]);
    const settings: unknown = stored[STORAGE_KEYS.settings] as unknown;
    const schemaVersion = stored[STORAGE_KEYS.schemaVersion] as
      number | undefined;
    const merged = normalizeSettings(settings);

    if (
      schemaVersion !== STORAGE_SCHEMA_VERSION ||
      JSON.stringify(settings) !== JSON.stringify(merged)
    ) {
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
    const settings = normalizeSettings({ ...current, ...patch });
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
