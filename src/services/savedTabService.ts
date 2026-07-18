import type { SavedTab } from '../newtab/types';
import {
  getSavedTabStorageKey,
  hasSameSavedTabIds,
  isSavedTabStorageKey,
  normalizeSavedTab,
  normalizeSavedTabs,
} from '../newtab/savedTabLogic';
import { ExtensionError } from '../types';
import { normalizeError } from '../utils/error';

export const SAVED_TABS_KEY = 'smartTabGroups.savedTabs.v1';

interface SavedTabStorageSnapshot {
  legacyPresent: boolean;
  tabs: SavedTab[];
}

async function readSavedTabStorage(): Promise<SavedTabStorageSnapshot> {
  const stored = await chrome.storage.sync.get(null);
  const recordEntries = Object.entries(stored).filter(([key]) =>
    isSavedTabStorageKey(key),
  );
  const records = recordEntries.flatMap(([, value]) => {
    const tab = normalizeSavedTab(value);
    return tab ? [tab] : [];
  });
  const legacyValue: unknown = stored[SAVED_TABS_KEY] as unknown;
  const legacy: unknown[] = Array.isArray(legacyValue) ? legacyValue : [];
  return {
    legacyPresent: Array.isArray(legacyValue),
    tabs: normalizeSavedTabs([...records, ...legacy]),
  };
}

async function saveSavedTabs(
  tabs: readonly SavedTab[],
  removeKeys: readonly string[] = [],
): Promise<SavedTab[]> {
  const normalized = normalizeSavedTabs([...tabs]);
  const values = Object.fromEntries(
    normalized.map((tab) => [getSavedTabStorageKey(tab.id), tab]),
  );
  if (Object.keys(values).length > 0) await chrome.storage.sync.set(values);
  if (removeKeys.length > 0) await chrome.storage.sync.remove([...removeKeys]);
  return normalized;
}

/** Reads bounded, canonical saved tabs from synchronized storage. */
export async function getSavedTabs(): Promise<SavedTab[]> {
  try {
    return (await readSavedTabStorage()).tabs;
  } catch (error: unknown) {
    throw normalizeError(error, 'SAVED_TAB_READ_FAILED');
  }
}

/** Saves one supported tab unless its active queue already contains the URL. */
export async function addSavedTab(input: {
  title: string;
  url: string;
}): Promise<SavedTab[]> {
  const candidate = normalizeSavedTabs([
    {
      id: crypto.randomUUID(),
      title: input.title || input.url,
      url: input.url,
      savedAt: new Date().toISOString(),
      completedAt: null,
      completed: false,
    },
  ])[0];
  if (!candidate) {
    throw new ExtensionError(
      'INVALID_SAVED_TAB',
      'The tab could not be saved.',
    );
  }
  try {
    const current = await readSavedTabStorage();
    if (
      current.tabs.some((tab) => tab.url === candidate.url && !tab.completed)
    ) {
      return current.legacyPresent
        ? saveSavedTabs(current.tabs, [SAVED_TABS_KEY])
        : current.tabs;
    }
    const next = normalizeSavedTabs([candidate, ...current.tabs]);
    if (
      next.length !== current.tabs.length + 1 ||
      !next.some(({ id }) => id === candidate.id) ||
      current.tabs.some(
        ({ id }) => !next.some((candidateTab) => candidateTab.id === id),
      )
    ) {
      throw new ExtensionError(
        'SAVED_TAB_QUOTA_EXCEEDED',
        'Saved tabs have reached the synchronized storage limit.',
      );
    }
    return saveSavedTabs(next, current.legacyPresent ? [SAVED_TABS_KEY] : []);
  } catch (error: unknown) {
    throw normalizeError(error, 'SAVED_TAB_WRITE_FAILED');
  }
}

/** Updates one saved item's queue/archive state. */
export async function updateSavedTabCompleted(
  id: string,
  completed: boolean,
): Promise<SavedTab[]> {
  try {
    const current = await readSavedTabStorage();
    const completedAt = completed ? new Date().toISOString() : null;
    const updated = current.tabs.map((tab) =>
      tab.id === id ? { ...tab, completed, completedAt } : tab,
    );
    const next = normalizeSavedTabs(updated);
    if (!hasSameSavedTabIds(current.tabs, next)) {
      throw new ExtensionError(
        'SAVED_TAB_QUOTA_EXCEEDED',
        'Saved tabs have reached the synchronized storage limit.',
      );
    }
    return saveSavedTabs(next, current.legacyPresent ? [SAVED_TABS_KEY] : []);
  } catch (error: unknown) {
    throw normalizeError(error, 'SAVED_TAB_UPDATE_FAILED');
  }
}

/** Permanently removes one saved item. */
export async function removeSavedTab(id: string): Promise<SavedTab[]> {
  try {
    const current = await readSavedTabStorage();
    return saveSavedTabs(
      current.tabs.filter((tab) => tab.id !== id),
      [
        getSavedTabStorageKey(id),
        ...(current.legacyPresent ? [SAVED_TABS_KEY] : []),
      ],
    );
  } catch (error: unknown) {
    throw normalizeError(error, 'SAVED_TAB_DELETE_FAILED');
  }
}
