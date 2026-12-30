import {
  DEFAULT_SETTINGS,
  MAX_URL_LENGTH,
  STORAGE_KEYS,
  STORAGE_SCHEMA_VERSION,
  SYNC_ITEM_BYTE_BUDGET,
} from '../constants';
import type {
  AutoFreezeDelayMinutes,
  ExtensionSettings,
  GroupingSummary,
  QuickLink,
} from '../types';
import { ExtensionError } from '../types';
import { normalizeError } from '../utils/error';

const MAX_DOMAIN_ITEMS = 100;
const MAX_CUSTOM_RULES = 100;
const MAX_QUICK_LINKS = 50;
const MAX_DOMAIN_LENGTH = 253;
const MAX_LABEL_LENGTH = 120;

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function booleanOrDefault(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback;
}

function normalizeFreezeDelay(value: unknown): AutoFreezeDelayMinutes {
  return value === 15 || value === 30 || value === 60 || value === 120
    ? value
    : DEFAULT_SETTINGS.autoFreezeDelayMinutes;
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
    autoFreezeIgnoredDomains: [...settings.autoFreezeIgnoredDomains],
    clipboardPausedDomains: [...settings.clipboardPausedDomains],
    customRules: settings.customRules.map((rule) => ({ ...rule })),
    quickLinks: settings.quickLinks.map((link) => ({ ...link })),
  };
  const collections = [
    trimmed.quickLinks,
    trimmed.customRules,
    trimmed.blockedDomains,
    trimmed.ignoredDomains,
    trimmed.autoFreezeIgnoredDomains,
    trimmed.clipboardPausedDomains,
  ] as Array<unknown[]>;

  let currentByteLength = getSerializedByteLength(trimmed);

  while (currentByteLength > SYNC_ITEM_BYTE_BUDGET) {
    const sizes = collections.map(
      (collection) =>
        collection.length > 0
          ? getSerializedByteLength(collection.at(-1))
          : -1,
    );
    let bestIndex = -1;
    let bestSize = -1;
    for (let index = 0; index < sizes.length; index += 1) {
      const size = sizes[index];
      if (size !== undefined && size > bestSize) {
        bestSize = size;
        bestIndex = index;
      }
    }
    if (bestIndex < 0) {
      console.warn(
        'trimSettingsToSyncBudget: settings still exceed the sync budget after emptying all collections.',
        `byteLength=${currentByteLength}`,
      );
      break;
    }
    const collection = collections[bestIndex];
    if (!collection) break;
    const removed = collection.pop();
    currentByteLength = getSerializedByteLength(trimmed);
    console.warn(
      'trimSettingsToSyncBudget: removed one entry to stay within the sync item budget.',
      { removed, byteLength: currentByteLength },
    );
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
    // Only seed the Google/Baidu defaults when the field is entirely absent
    // (fresh install). An explicitly present but invalid value (e.g. null from a
    // corrupted or cross-device sync) must not be silently resurrected into the
    // defaults, which would overwrite a user's real links. This matches the
    // behaviour of the other collections, which fall back to an empty array.
    : settings.quickLinks === undefined
      ? DEFAULT_SETTINGS.quickLinks.map((link) => ({ ...link }))
      : [];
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
    autoFreezeDelayMinutes: normalizeFreezeDelay(
      settings.autoFreezeDelayMinutes,
    ),
    autoFreezeIgnoredDomains: normalizeStringList(
      settings.autoFreezeIgnoredDomains,
    ),
    quickLinks,
    clipboardEnabled: booleanOrDefault(
      settings.clipboardEnabled,
      DEFAULT_SETTINGS.clipboardEnabled,
    ),
    clipboardPausedDomains: normalizeStringList(
      settings.clipboardPausedDomains,
    ),
    mirrorNativeGroups: booleanOrDefault(
      settings.mirrorNativeGroups,
      DEFAULT_SETTINGS.mirrorNativeGroups,
    ),
  });
}

async function readSettingsState(): Promise<{
  settings: unknown;
  schemaVersion: number | undefined;
  normalized: ExtensionSettings;
}> {
  const stored = await chrome.storage.sync.get([
    STORAGE_KEYS.settings,
    STORAGE_KEYS.schemaVersion,
  ]);
  const settings: unknown = stored[STORAGE_KEYS.settings] as unknown;
  const schemaVersion = stored[STORAGE_KEYS.schemaVersion] as
    number | undefined;
  return {
    settings,
    schemaVersion,
    normalized: normalizeSettings(settings),
  };
}

/** Reads extension settings without mutating synchronized storage. */
export async function getSettings(): Promise<ExtensionSettings> {
  try {
    return (await readSettingsState()).normalized;
  } catch (error: unknown) {
    throw normalizeError(error, 'STORAGE_READ_FAILED');
  }
}

/** Explicitly persists schema migration and canonical synchronized settings. */
export async function migrateSettings(): Promise<ExtensionSettings> {
  try {
    const { settings, schemaVersion, normalized } = await readSettingsState();
    if (
      schemaVersion !== STORAGE_SCHEMA_VERSION ||
      JSON.stringify(settings) !== JSON.stringify(normalized)
    ) {
      await chrome.storage.sync.set({
        [STORAGE_KEYS.settings]: normalized,
        [STORAGE_KEYS.schemaVersion]: STORAGE_SCHEMA_VERSION,
      });
    }
    return normalized;
  } catch (error: unknown) {
    throw normalizeError(error, 'STORAGE_WRITE_FAILED');
  }
}

/** Merges and persists a settings patch in synchronized Chrome storage. */
export async function updateSettings(
  patch: Partial<ExtensionSettings>,
): Promise<ExtensionSettings> {
  try {
    const current = await getSettings();
    // Drop keys explicitly set to undefined or null so a partial patch (e.g. a
    // message payload that round-tripped through JSON) cannot silently wipe
    // collections like quickLinks that the caller never intended to touch.
    const cleanPatch = Object.fromEntries(
      Object.entries(patch).filter(([, value]) => value != null),
    ) as Partial<ExtensionSettings>;
    const settings = normalizeSettings({ ...current, ...cleanPatch });
    await chrome.storage.sync.set({
      [STORAGE_KEYS.settings]: settings,
      [STORAGE_KEYS.schemaVersion]: STORAGE_SCHEMA_VERSION,
    });
    return settings;
  } catch (error: unknown) {
    throw normalizeError(error, 'STORAGE_WRITE_FAILED');
  }
}

/** Adds one quick link without replacing concurrent links from another page. */
export async function addQuickLink(
  link: QuickLink,
): Promise<ExtensionSettings> {
  const current = await getSettings();
  if (
    current.quickLinks.some(
      (candidate) => candidate.id === link.id || candidate.url === link.url,
    )
  ) {
    return current;
  }
  const expectedLinks = [...current.quickLinks, link];
  const next = normalizeSettings({ ...current, quickLinks: expectedLinks });
  const preservesCurrentData =
    next.quickLinks.length === expectedLinks.length &&
    expectedLinks.every(({ id }) =>
      next.quickLinks.some((candidate) => candidate.id === id),
    ) &&
    JSON.stringify({ ...next, quickLinks: [] }) ===
      JSON.stringify({ ...current, quickLinks: [] });
  if (!preservesCurrentData) {
    throw new ExtensionError(
      'QUICK_LINK_QUOTA_EXCEEDED',
      'Quick links have reached the synchronized storage limit.',
    );
  }
  await chrome.storage.sync.set({
    [STORAGE_KEYS.settings]: next,
    [STORAGE_KEYS.schemaVersion]: STORAGE_SCHEMA_VERSION,
  });
  return next;
}

/** Removes one quick link by ID without replacing the remaining collection. */
export async function deleteQuickLink(id: string): Promise<ExtensionSettings> {
  const current = await getSettings();
  return updateSettings({
    quickLinks: current.quickLinks.filter((link) => link.id !== id),
  });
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
  addQuickLink,
  deleteQuickLink,
  getSettings,
  migrateSettings,
  updateSettings,
  saveLastSummary,
};
