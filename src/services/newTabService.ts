import type { DashboardTab, NewTabSnapshot, SavedTab } from '../newtab/types';
import type { CustomGroup, NamedSession, QuickLink } from '../types';
import {
  countDuplicateTabs,
  getDuplicateUrlKey,
  groupDashboardTabs,
} from '../newtab/newTabLogic';
import { extractHostname } from '../utils/domain';
import { normalizeError } from '../utils/error';
import {
  assignTabToGroup,
  createAutoAssignRule,
  createGroupWithTab,
  disbandCustomGroup,
  evaluateRuleSuggestion,
  getCustomGroupLayout,
  renameCustomGroup,
  setCardOrder,
  setPinnedOrder,
  toggleGroupPin,
} from './customGroupService';
import {
  addQuickLink as addQuickLinkRequest,
  addSavedTab,
  deleteQuickLink as deleteQuickLinkRequest,
  deleteSavedTab as deleteSavedTabRequest,
  deleteSavedTabs as deleteSavedTabsRequest,
  getSavedTabs,
  setSavedTabCompleted as setSavedTabCompletedRequest,
  setSavedTabsCompleted as setSavedTabsCompletedRequest,
} from '../popup/runtimeClient';
import {
  isSupportedSavedTabUrl,
  SAVED_TAB_TITLE_LIMIT,
} from '../newtab/savedTabLogic';
import { getSettings } from './storageService';
import {
  deleteNamedSession,
  restoreNamedSession,
  saveNamedSession,
} from './sessionService';
import { getStatsTrend, getTodayStats } from './statsService';

/** Loads all open web tabs and synchronized saved items for the new-tab dashboard. */
export async function getNewTabSnapshot(): Promise<NewTabSnapshot> {
  try {
    const [chromeTabs, savedTabs, settings, layout, todayStats, weeklyStats] =
      await Promise.all([
        chrome.tabs.query({}),
        getSavedTabs(),
        getSettings(),
        getCustomGroupLayout(),
        getTodayStats(),
        getStatsTrend(),
      ]);
    const ownNewTabIds = getOwnNewTabIds(chromeTabs);
    const tabs = chromeTabs.flatMap(toDashboardTab);

    return {
      tabs,
      groups: groupDashboardTabs(tabs, layout),
      duplicateCount: countDuplicateTabs(tabs),
      duplicateNewTabCount: Math.max(0, ownNewTabIds.length - 1),
      savedTabs,
      quickLinks: settings.quickLinks,
      pinnedGroups: layout.pinned ?? [],
      todayStats,
      weeklyStats,
    };
  } catch (error: unknown) {
    throw normalizeError(error, 'NEW_TAB_SNAPSHOT_FAILED');
  }
}

/** Reopens closed tabs in their original windows (best effort per tab). */
export async function reopenClosedTabs(
  tabs: readonly { url: string; windowId: number }[],
): Promise<void> {
  for (const tab of tabs) {
    try {
      await chrome.tabs.create({ url: tab.url, windowId: tab.windowId });
    } catch {
      // The original window may be gone; reopen in any window instead.
      try {
        await chrome.tabs.create({ url: tab.url });
      } catch {
        // Give up on this tab silently; the rest still restore.
      }
    }
  }
}

/** Saves closed tabs into the reading queue without touching open tabs. */
export async function saveClosedTabsForLater(
  tabs: readonly { title: string; url: string }[],
): Promise<number> {
  let saved = 0;
  for (const tab of tabs) {
    if (!isSupportedSavedTabUrl(tab.url)) continue;
    const title = (tab.title.trim() || tab.url).slice(
      0,
      SAVED_TAB_TITLE_LIMIT,
    );
    await addSavedTab(title, tab.url);
    saved += 1;
  }
  return saved;
}

/** Exports one dashboard group as a bookmarks folder under Other bookmarks. */
export async function exportGroupToBookmarks(
  title: string,
  tabs: readonly DashboardTab[],
): Promise<number> {
  try {
    const folder = await chrome.bookmarks.create({
      parentId: '2',
      title: title.slice(0, 80),
    });
    let created = 0;
    for (const tab of tabs) {
      try {
        await chrome.bookmarks.create({
          parentId: folder.id,
          title: tab.title.slice(0, 150),
          url: tab.url,
        });
        created += 1;
      } catch {
        // Unbookmarkable URLs (rare) are skipped individually.
      }
    }
    return created;
  } catch (error: unknown) {
    throw normalizeError(error, 'BOOKMARK_EXPORT_FAILED');
  }
}

/** Saves a named snapshot of every open window. */
export async function saveDashboardSession(
  id: string,
  name: string,
): Promise<NamedSession> {
  return saveNamedSession(id, name);
}

/** Deletes one named session snapshot. */
export async function deleteDashboardSession(id: string): Promise<void> {
  return deleteNamedSession(id);
}

/** Restores a named session into fresh windows, returning the tab count. */
export async function restoreDashboardSession(id: string): Promise<number> {
  return restoreNamedSession(id);
}

/** Persists the dashboard card order. */
export async function setDashboardCardOrder(
  keys: readonly string[],
): Promise<readonly string[]> {
  return setCardOrder(keys);
}

/** Persists the pinned-group order. */
export async function setDashboardPinnedOrder(
  keys: readonly string[],
): Promise<readonly string[]> {
  return setPinnedOrder(keys);
}

/** Records a manual drag hint and reports whether to suggest an auto rule. */
export async function evaluateDashboardRuleSuggestion(
  sourceKey: string,
  targetKey: string,
): Promise<{ suggest: boolean }> {
  return evaluateRuleSuggestion(sourceKey, targetKey);
}

/** Creates or replaces the auto rule for one natural domain key. */
export async function createDashboardAutoAssignRule(
  sourceKey: string,
  targetKey: string,
): Promise<void> {
  return createAutoAssignRule(sourceKey, targetKey);
}

/** Moves every movable tab from other windows into the current window. */
export async function mergeAllWindows(): Promise<number> {
  try {
    const [tabs, current] = await Promise.all([
      chrome.tabs.query({}),
      chrome.windows.getCurrent(),
    ]);
    const movable = tabs.filter(
      (tab) =>
        tab.id !== undefined &&
        tab.windowId !== current.id &&
        tab.url !== undefined &&
        !isOwnNewTab(tab) &&
        (tab.url.startsWith('http:') ||
          tab.url.startsWith('https:') ||
          tab.url.startsWith('file:')),
    );
    const ids = movable.map((tab) => tab.id as number);
    if (ids.length === 0) {
      return 0;
    }
    await chrome.tabs.move(ids, { windowId: current.id, index: -1 });
    return ids.length;
  } catch (error: unknown) {
    throw normalizeError(error, 'WINDOW_MERGE_FAILED');
  }
}

/** Pins or unpins one dashboard group key. */
export async function toggleDashboardGroupPin(
  key: string,
): Promise<readonly string[]> {
  return toggleGroupPin(key);
}

/** Creates a custom dashboard group holding the dropped tab. */
export async function createCustomGroupWithTab(
  id: string,
  title: string,
  url: string,
): Promise<CustomGroup> {
  return createGroupWithTab(id, title, url);
}

/** Moves one tab URL into an existing dashboard group via a persisted override. */
export async function assignDashboardTabToGroup(
  url: string,
  targetKey: string,
): Promise<{ ruleRemoved: boolean }> {
  return assignTabToGroup(url, targetKey);
}

/** Renames one custom dashboard group. */
export async function renameDashboardCustomGroup(
  key: string,
  title: string,
): Promise<void> {
  return renameCustomGroup(key, title);
}

/** Disbands one custom dashboard group, returning its tabs to domain groups. */
export async function disbandDashboardCustomGroup(
  key: string,
): Promise<number> {
  return disbandCustomGroup(key);
}

/** Opens a synchronized quick link in a new active tab. */
export async function openQuickLink(link: QuickLink): Promise<void> {
  await chrome.tabs.create({ url: link.url, active: true });
}

/** Adds one synchronized quick link without replacing concurrent additions. */
export async function addQuickLink(link: QuickLink): Promise<void> {
  await addQuickLinkRequest(link);
}

/** Deletes one synchronized quick link by stable ID. */
export async function deleteQuickLink(id: string): Promise<void> {
  await deleteQuickLinkRequest(id);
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

/** Closes smart duplicates while preserving one copy of each page. */
export async function closeExactDuplicates(): Promise<{
  count: number;
  closed: { url: string; windowId: number; title: string }[];
}> {
  try {
    const tabs = await chrome.tabs.query({});
    const webTabs = tabs.flatMap(toDashboardTab);
    const byUrl = new Map<string, DashboardTab[]>();
    for (const tab of webTabs) {
      const key = getDuplicateUrlKey(tab.url);
      const matches = byUrl.get(key) ?? [];
      matches.push(tab);
      byUrl.set(key, matches);
    }

    const closed: DashboardTab[] = [...byUrl.values()].flatMap((matches) => {
      if (matches.length < 2) {
        return [];
      }
      const keeper = matches.find((tab) => tab.active) ?? matches[0];
      return matches.filter((tab) => tab.id !== keeper?.id);
    });
    await closeDashboardTabs(closed.map((tab) => tab.id));
    return {
      count: closed.length,
      closed: closed.map(({ url, windowId, title }) => ({
        url,
        windowId,
        title,
      })),
    };
  } catch (error: unknown) {
    throw normalizeError(error, 'DUPLICATE_CLEANUP_FAILED');
  }
}

/** Closes smart duplicates within one dashboard group. */
export async function closeGroupDuplicates(
  tabs: readonly DashboardTab[],
): Promise<{
  count: number;
  closed: { url: string; windowId: number; title: string }[];
}> {
  try {
    const byUrl = new Map<string, DashboardTab[]>();
    for (const tab of tabs) {
      const key = getDuplicateUrlKey(tab.url);
      const matches = byUrl.get(key) ?? [];
      matches.push(tab);
      byUrl.set(key, matches);
    }
    const closed = [...byUrl.values()].flatMap((matches) => {
      const keeper = matches.find((tab) => tab.active) ?? matches[0];
      return matches.length < 2
        ? []
        : matches.filter((tab) => tab.id !== keeper?.id);
    });
    await closeDashboardTabs(closed.map((tab) => tab.id));
    return {
      count: closed.length,
      closed: closed.map(({ url, windowId, title }) => ({
        url,
        windowId,
        title,
      })),
    };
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

/** Saves a tab to synchronized storage without closing it and reports whether
 *  a new queue entry was added. */
export async function saveTabForLater(tab: DashboardTab): Promise<boolean> {
  try {
    const current = await getSavedTabs();
    if (current.some((saved) => saved.url === tab.url && !saved.completed)) {
      return false;
    }
    const title = (tab.title.trim() || tab.hostname || tab.url).slice(
      0,
      SAVED_TAB_TITLE_LIMIT,
    );
    await addSavedTab(title, tab.url);
    return true;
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
    await setSavedTabCompletedRequest(id, completed);
  } catch (error: unknown) {
    throw normalizeError(error, 'SAVED_TAB_UPDATE_FAILED');
  }
}

/** Moves several saved items between the queue and archive in one write. */
export async function setSavedTabsCompleted(
  ids: readonly string[],
  completed: boolean,
): Promise<void> {
  try {
    await setSavedTabsCompletedRequest(ids, completed);
  } catch (error: unknown) {
    throw normalizeError(error, 'SAVED_TAB_UPDATE_FAILED');
  }
}

/** Opens an archived item and restores it to the active saved queue. */
export async function restoreSavedTab(tab: SavedTab): Promise<void> {
  try {
    if (!isSupportedSavedTabUrl(tab.url)) throw new Error('Invalid saved URL.');
    await chrome.tabs.create({ url: tab.url, active: true });
    await setSavedTabCompleted(tab.id, false);
  } catch (error: unknown) {
    throw normalizeError(error, 'SAVED_TAB_RESTORE_FAILED');
  }
}

/** Opens a saved URL in a new active Chrome tab. */
export async function openSavedTab(tab: SavedTab): Promise<void> {
  try {
    if (!isSupportedSavedTabUrl(tab.url)) throw new Error('Invalid saved URL.');
    await chrome.tabs.create({ url: tab.url, active: true });
  } catch (error: unknown) {
    throw normalizeError(error, 'SAVED_TAB_OPEN_FAILED');
  }
}

/** Permanently removes one saved item from synchronized storage. */
export async function deleteSavedTab(id: string): Promise<void> {
  try {
    await deleteSavedTabRequest(id);
  } catch (error: unknown) {
    throw normalizeError(error, 'SAVED_TAB_DELETE_FAILED');
  }
}

/** Permanently removes several saved items in one storage operation. */
export async function deleteSavedTabs(ids: readonly string[]): Promise<void> {
  try {
    await deleteSavedTabsRequest(ids);
  } catch (error: unknown) {
    throw normalizeError(error, 'SAVED_TAB_DELETE_FAILED');
  }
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

export const newTabService = {
  getNewTabSnapshot,
  focusDashboardTab,
  closeDashboardTabs,
  closeExactDuplicates,
  closeGroupDuplicates,
  closeExtraNewTabs,
  saveTabForLater,
  setSavedTabCompleted,
  setSavedTabsCompleted,
  restoreSavedTab,
  openSavedTab,
  deleteSavedTab,
  deleteSavedTabs,
  openQuickLink,
  addQuickLink,
  deleteQuickLink,
  createCustomGroupWithTab,
  assignDashboardTabToGroup,
  renameDashboardCustomGroup,
  disbandDashboardCustomGroup,
  mergeAllWindows,
  toggleDashboardGroupPin,
  reopenClosedTabs,
  saveClosedTabsForLater,
  exportGroupToBookmarks,
  saveDashboardSession,
  deleteDashboardSession,
  restoreDashboardSession,
  setDashboardCardOrder,
  setDashboardPinnedOrder,
  evaluateDashboardRuleSuggestion,
  createDashboardAutoAssignRule,
};
