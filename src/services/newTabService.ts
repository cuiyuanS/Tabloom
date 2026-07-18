import type { DashboardTab, NewTabSnapshot, SavedTab } from '../newtab/types';
import type { QuickLink } from '../types';
import { countDuplicateTabs, groupDashboardTabs } from '../newtab/newTabLogic';
import { extractHostname } from '../utils/domain';
import { normalizeError } from '../utils/error';
import { updateExtensionSettings } from '../popup/runtimeClient';
import { getSettings } from './storageService';

const SAVED_TABS_KEY = 'smartTabGroups.savedTabs.v1';

/** Loads all open web tabs and synchronized saved items for the new-tab dashboard. */
export async function getNewTabSnapshot(): Promise<NewTabSnapshot> {
  try {
    const [chromeTabs, savedTabs, settings] = await Promise.all([
      chrome.tabs.query({}),
      getSavedTabs(),
      getSettings(),
    ]);
    const ownNewTabIds = getOwnNewTabIds(chromeTabs);
    const tabs = chromeTabs.flatMap(toDashboardTab);

    return {
      tabs,
      groups: groupDashboardTabs(tabs),
      duplicateCount: countDuplicateTabs(tabs),
      duplicateNewTabCount: Math.max(0, ownNewTabIds.length - 1),
      savedTabs,
      quickLinks: settings.quickLinks,
    };
  } catch (error: unknown) {
    throw normalizeError(error, 'NEW_TAB_SNAPSHOT_FAILED');
  }
}

/** Opens a synchronized quick link in a new active tab. */
export async function openQuickLink(link: QuickLink): Promise<void> {
  await chrome.tabs.create({ url: link.url, active: true });
}

/** Replaces the synchronized quick-launch collection. */
export async function setQuickLinks(
  links: readonly QuickLink[],
): Promise<void> {
  await updateExtensionSettings({
    quickLinks: links.map((link) => ({ ...link })),
  });
}

/** Activates a tab and focuses the Chrome window containing it. */
export async function focusDashboardTab(tab: DashboardTab): Promise<void> {
  try {
    await chrome.tabs.update(tab.id, { active: true });
    await chrome.windows.update(tab.windowId, { focused: true });
  } catch (error: unknown) {
    throw normalizeError(error, 'TAB_FOCUS_FAILED');
  }
}

/** Closes one or more tabs by their immutable Chrome tab IDs. */
export async function closeDashboardTabs(
  tabIds: readonly number[],
): Promise<void> {
  if (tabIds.length === 0) {
    return;
  }

  try {
    await chrome.tabs.remove([...tabIds]);
  } catch (error: unknown) {
    throw normalizeError(error, 'TAB_CLOSE_FAILED');
  }
}

/** Closes exact URL duplicates while preserving one copy of each URL. */
export async function closeExactDuplicates(): Promise<number> {
  try {
    const tabs = await chrome.tabs.query({});
    const webTabs = tabs.flatMap(toDashboardTab);
    const byUrl = new Map<string, DashboardTab[]>();
    for (const tab of webTabs) {
      const matches = byUrl.get(tab.url) ?? [];
      matches.push(tab);
      byUrl.set(tab.url, matches);
    }

    const ids = [...byUrl.values()].flatMap((matches) => {
      if (matches.length < 2) {
        return [];
      }
      const keeper = matches.find((tab) => tab.active) ?? matches[0];
      return matches
        .filter((tab) => tab.id !== keeper?.id)
        .map((tab) => tab.id);
    });
    await closeDashboardTabs(ids);
    return ids.length;
  } catch (error: unknown) {
    throw normalizeError(error, 'DUPLICATE_CLEANUP_FAILED');
  }
}

/** Closes exact URL duplicates within one dashboard group. */
export async function closeGroupDuplicates(
  tabs: readonly DashboardTab[],
): Promise<number> {
  try {
    const byUrl = new Map<string, DashboardTab[]>();
    for (const tab of tabs) {
      const matches = byUrl.get(tab.url) ?? [];
      matches.push(tab);
      byUrl.set(tab.url, matches);
    }
    const ids = [...byUrl.values()].flatMap((matches) => {
      const keeper = matches.find((tab) => tab.active) ?? matches[0];
      return matches.length < 2
        ? []
        : matches.filter((tab) => tab.id !== keeper?.id).map((tab) => tab.id);
    });
    await closeDashboardTabs(ids);
    return ids.length;
  } catch (error: unknown) {
    throw normalizeError(error, 'GROUP_DUPLICATE_CLEANUP_FAILED');
  }
}

/** Closes extra extension new-tab pages while preserving the visible page. */
export async function closeExtraNewTabs(): Promise<number> {
  try {
    const tabs = await chrome.tabs.query({});
    const ownTabs = tabs.filter(isOwnNewTab);
    if (ownTabs.length < 2) {
      return 0;
    }

    const currentWindow = await chrome.windows.getCurrent();
    const keeper =
      ownTabs.find((tab) => tab.active && tab.windowId === currentWindow.id) ??
      ownTabs.find((tab) => tab.active) ??
      ownTabs[0];
    const ids = ownTabs
      .filter((tab) => tab.id !== undefined && tab.id !== keeper?.id)
      .map((tab) => tab.id)
      .filter((id): id is number => id !== undefined);
    await closeDashboardTabs(ids);
    return ids.length;
  } catch (error: unknown) {
    throw normalizeError(error, 'NEW_TAB_CLEANUP_FAILED');
  }
}

/** Saves a tab to synchronized storage, then closes the open tab. */
export async function saveTabForLater(tab: DashboardTab): Promise<void> {
  try {
    const savedTabs = await getSavedTabs();
    const existing = savedTabs.find(
      (item) => item.url === tab.url && !item.completed,
    );
    if (existing === undefined) {
      savedTabs.unshift({
        id: crypto.randomUUID(),
        title: tab.title || tab.url,
        url: tab.url,
        savedAt: new Date().toISOString(),
        completedAt: null,
        completed: false,
      });
      await setSavedTabs(savedTabs);
    }
    await closeDashboardTabs([tab.id]);
  } catch (error: unknown) {
    throw normalizeError(error, 'SAVE_FOR_LATER_FAILED');
  }
}

/** Marks a saved item complete or returns it to the active queue. */
export async function setSavedTabCompleted(
  id: string,
  completed: boolean,
): Promise<void> {
  try {
    const savedTabs = await getSavedTabs();
    const next = savedTabs.map((tab) =>
      tab.id === id
        ? {
            ...tab,
            completed,
            completedAt: completed ? new Date().toISOString() : null,
          }
        : tab,
    );
    await setSavedTabs(next);
  } catch (error: unknown) {
    throw normalizeError(error, 'SAVED_TAB_UPDATE_FAILED');
  }
}

/** Opens an archived item and restores it to the active saved queue. */
export async function restoreSavedTab(tab: SavedTab): Promise<void> {
  try {
    await chrome.tabs.create({ url: tab.url, active: true });
    await setSavedTabCompleted(tab.id, false);
  } catch (error: unknown) {
    throw normalizeError(error, 'SAVED_TAB_RESTORE_FAILED');
  }
}

/** Opens a saved URL in a new active Chrome tab. */
export async function openSavedTab(tab: SavedTab): Promise<void> {
  try {
    await chrome.tabs.create({ url: tab.url, active: true });
  } catch (error: unknown) {
    throw normalizeError(error, 'SAVED_TAB_OPEN_FAILED');
  }
}

/** Permanently removes one saved item from synchronized storage. */
export async function deleteSavedTab(id: string): Promise<void> {
  try {
    const savedTabs = await getSavedTabs();
    await setSavedTabs(savedTabs.filter((tab) => tab.id !== id));
  } catch (error: unknown) {
    throw normalizeError(error, 'SAVED_TAB_DELETE_FAILED');
  }
}

async function getSavedTabs(): Promise<SavedTab[]> {
  const stored = await chrome.storage.sync.get(SAVED_TABS_KEY);
  const candidate: unknown = stored[SAVED_TABS_KEY];
  if (!Array.isArray(candidate)) {
    return [];
  }
  return candidate.filter(isSavedTab);
}

async function setSavedTabs(tabs: readonly SavedTab[]): Promise<void> {
  await chrome.storage.sync.set({ [SAVED_TABS_KEY]: [...tabs] });
}

function toDashboardTab(tab: chrome.tabs.Tab): DashboardTab[] {
  if (
    tab.id === undefined ||
    tab.windowId === undefined ||
    tab.url === undefined ||
    isOwnNewTab(tab)
  ) {
    return [];
  }

  const hostname = extractHostname(tab.url);
  const isFile = tab.url.startsWith('file:');
  if (hostname.length === 0 && !isFile) {
    return [];
  }

  return [
    {
      id: tab.id,
      windowId: tab.windowId,
      title: tab.title ?? tab.url,
      url: tab.url,
      hostname: isFile ? 'Local files' : hostname,
      faviconUrl: tab.favIconUrl ?? '',
      active: tab.active,
    },
  ];
}

function getOwnNewTabIds(tabs: readonly chrome.tabs.Tab[]): number[] {
  return tabs
    .filter(isOwnNewTab)
    .map((tab) => tab.id)
    .filter((id): id is number => id !== undefined);
}

function isOwnNewTab(tab: chrome.tabs.Tab): boolean {
  const ownUrl = chrome.runtime.getURL('newtab.html');
  return tab.url === 'chrome://newtab/' || tab.url?.startsWith(ownUrl) === true;
}

function isSavedTab(value: unknown): value is SavedTab {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const record = value as Record<string, unknown>;
  return (
    typeof record.id === 'string' &&
    typeof record.title === 'string' &&
    typeof record.url === 'string' &&
    typeof record.savedAt === 'string' &&
    (typeof record.completedAt === 'string' || record.completedAt === null) &&
    typeof record.completed === 'boolean'
  );
}

export const newTabService = {
  getNewTabSnapshot,
  focusDashboardTab,
  closeDashboardTabs,
  closeExactDuplicates,
  closeGroupDuplicates,
  closeExtraNewTabs,
  saveTabForLater,
  setSavedTabCompleted,
  restoreSavedTab,
  openSavedTab,
  deleteSavedTab,
  openQuickLink,
  setQuickLinks,
};
