import type { SavedTab } from '../newtab/types';
import { normalizeSavedTabs } from '../newtab/savedTabLogic';
import { ExtensionError } from '../types';
import { normalizeError } from '../utils/error';

export const SAVED_TABS_KEY = 'smartTabGroups.savedTabs.v1';

async function saveSavedTabs(tabs: readonly SavedTab[]): Promise<SavedTab[]> {
  const normalized = normalizeSavedTabs([...tabs]);
  await chrome.storage.sync.set({ [SAVED_TABS_KEY]: normalized });
  return normalized;
}

/** Reads bounded, canonical saved tabs from synchronized storage. */
export async function getSavedTabs(): Promise<SavedTab[]> {
  try {
    const stored = await chrome.storage.sync.get(SAVED_TABS_KEY);
    return normalizeSavedTabs(stored[SAVED_TABS_KEY]);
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
    const current = await getSavedTabs();
    if (current.some((tab) => tab.url === candidate.url && !tab.completed)) {
      return current;
    }
    return saveSavedTabs([candidate, ...current]);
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
    const current = await getSavedTabs();
    const completedAt = completed ? new Date().toISOString() : null;
    return saveSavedTabs(
      current.map((tab) =>
        tab.id === id ? { ...tab, completed, completedAt } : tab,
      ),
    );
  } catch (error: unknown) {
    throw normalizeError(error, 'SAVED_TAB_UPDATE_FAILED');
  }
}

/** Permanently removes one saved item. */
export async function removeSavedTab(id: string): Promise<SavedTab[]> {
  try {
    const current = await getSavedTabs();
    return saveSavedTabs(current.filter((tab) => tab.id !== id));
  } catch (error: unknown) {
    throw normalizeError(error, 'SAVED_TAB_DELETE_FAILED');
  }
}
