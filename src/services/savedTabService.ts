import type { SavedTab } from '../newtab/types';
import {
  getSavedTabStorageKey,
  hasSameSavedTabIds,
  isSavedTabStorageKey,
  LEGACY_SAVED_TAB_STORAGE_KEY,
  normalizeSavedTab,
  normalizeSavedTabs,
} from '../newtab/savedTabLogic';
import { ExtensionError } from '../types';
import { normalizeError } from '../utils/error';

export const SAVED_TABS_KEY = LEGACY_SAVED_TAB_STORAGE_KEY;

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

/** Writes only the given saved-tab entries (not the whole collection) and
 *  removes the requested keys. Writing just the changed rows keeps each
 *  mutation to a single set()/remove() instead of re-persisting every tab,
 *  which previously burned chrome.storage.sync write quota (120 ops/min). */
async function writeSavedTabEntries(
  writeTabs: readonly SavedTab[],
  removeKeys: readonly string[] = [],
): Promise<void> {
  if (writeTabs.length > 0) {
    await chrome.storage.sync.set(
      Object.fromEntries(
        writeTabs.map((tab) => [getSavedTabStorageKey(tab.id), tab]),
      ),
    );
  }
  if (removeKeys.length > 0) await chrome.storage.sync.remove([...removeKeys]);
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
      // Nothing new to save, but if legacy storage is present we still migrate
      // it to isolated keys (which requires persisting every tab once).
      if (current.legacyPresent) {
        await writeSavedTabEntries(current.tabs, [SAVED_TABS_KEY]);
      }
      return current.tabs;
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
    // Legacy migration must rewrite every tab as an isolated key; otherwise only
    // the newly added candidate needs to be persisted.
    await writeSavedTabEntries(
      current.legacyPresent ? next : [candidate],
      current.legacyPresent ? [SAVED_TABS_KEY] : [],
    );
    return next;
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
    const changed = next.find((tab) => tab.id === id);
    await writeSavedTabEntries(
      current.legacyPresent ? next : changed ? [changed] : [],
      current.legacyPresent ? [SAVED_TABS_KEY] : [],
    );
    return next;
  } catch (error: unknown) {
    throw normalizeError(error, 'SAVED_TAB_UPDATE_FAILED');
  }
}

/** Updates several saved items' queue/archive state in one storage write. */
export async function updateSavedTabsCompleted(
  ids: readonly string[],
  completed: boolean,
): Promise<SavedTab[]> {
  try {
    const idSet = new Set(ids);
    const current = await readSavedTabStorage();
    const completedAt = completed ? new Date().toISOString() : null;
    const updated = current.tabs.map((tab) =>
      idSet.has(tab.id) ? { ...tab, completed, completedAt } : tab,
    );
    const next = normalizeSavedTabs(updated);
    if (!hasSameSavedTabIds(current.tabs, next)) {
      throw new ExtensionError(
        'SAVED_TAB_QUOTA_EXCEEDED',
        'Saved tabs have reached the synchronized storage limit.',
      );
    }
    const changed = next.filter((tab) => idSet.has(tab.id));
    await writeSavedTabEntries(
      current.legacyPresent ? next : changed,
      current.legacyPresent ? [SAVED_TABS_KEY] : [],
    );
    return next;
  } catch (error: unknown) {
    throw normalizeError(error, 'SAVED_TAB_UPDATE_FAILED');
  }
}

/** Permanently removes several saved items in one storage operation. */
export async function removeSavedTabs(ids: readonly string[]): Promise<SavedTab[]> {
  try {
    const idSet = new Set(ids);
    const current = await readSavedTabStorage();
    const next = normalizeSavedTabs(
      current.tabs.filter((tab) => !idSet.has(tab.id)),
    );
    const removedKeys = current.tabs
      .filter((tab) => idSet.has(tab.id))
      .map((tab) => getSavedTabStorageKey(tab.id));
    await writeSavedTabEntries(
      current.legacyPresent ? next : [],
      [
        ...removedKeys,
        ...(current.legacyPresent ? [SAVED_TABS_KEY] : []),
      ],
    );
    return next;
  } catch (error: unknown) {
    throw normalizeError(error, 'SAVED_TAB_DELETE_FAILED');
  }
}

/** Permanently removes one saved item. */
export async function removeSavedTab(id: string): Promise<SavedTab[]> {
  try {
    const current = await readSavedTabStorage();
    const next = normalizeSavedTabs(
      current.tabs.filter((tab) => tab.id !== id),
    );
    await writeSavedTabEntries(
      // Only legacy migration needs to (re)write the remaining tabs; a plain
      // delete just removes the one key.
      current.legacyPresent ? next : [],
      [
        getSavedTabStorageKey(id),
        ...(current.legacyPresent ? [SAVED_TABS_KEY] : []),
      ],
    );
    return next;
  } catch (error: unknown) {
    throw normalizeError(error, 'SAVED_TAB_DELETE_FAILED');
  }
}
