import clipboardContentScript from '../clipboard/content.ts?script';
import { autoGroupTab, autoGroupWindow } from '../services/autoGroupService';
import { injectClipboardIntoOpenTabs } from '../services/clipboardInjectionService';
import { cleanupRestoredGroups } from '../services/managedGroupService';
import { markOnboardingPending } from '../services/onboardingService';
import {
  AUTO_FREEZE_ALARM,
  ensureAutoFreezeAlarm,
  freezeInactiveTabs,
  initializeTabActivity,
  readActiveTabsByWindow,
  reconcileActiveTabsByWindow,
  recordTabActivity,
  removeTabActivity,
  shouldReconcileAutoFreezeAlarm,
  writeActiveTabsByWindow,
} from '../services/tabFreezeService';
import { STORAGE_KEYS } from '../constants';
import type {
  ExtensionSettings,
  GroupingSummary,
} from '../types';
import type { SavedTab } from '../newtab/types';
import { bumpTodayStats } from '../services/statsService';
import {
  isSupportedSavedTabUrl,
  SAVED_TAB_TITLE_LIMIT,
} from '../newtab/savedTabLogic';
import { extractHostname, matchesDomain } from '../utils/domain';
import { getErrorMessage } from '../utils/error';
import {
  handleExtensionRequest,
  isExtensionRequest,
  migrateExtensionSettings,
} from './requestHandler';

const BADGE_CLEAR_ALARM = 'tabloom-clear-badge';
const MENU_SAVE_PAGE = 'tabloom-save-page';
const MENU_TOGGLE_CLIPBOARD_SITE = 'tabloom-toggle-clipboard-site';
const MENU_FREEZE_IDLE = 'tabloom-freeze-idle-tabs';
const MENU_GROUP_WINDOW = 'tabloom-group-current-window';

let autoGroupingQueue: Promise<void> = Promise.resolve();
let tabActivityQueue: Promise<void> = Promise.resolve();
const activeTabsByWindow = new Map<number, number>();

/** Shows brief toolbar feedback while an action triggered outside the UI runs. */
function flashBadge(text: string, color = '#0f766e'): void {
  void chrome.action.setBadgeBackgroundColor({ color });
  void chrome.action.setBadgeText({ text: text.slice(0, 4) });
  void chrome.alarms.create(BADGE_CLEAR_ALARM, {
    when: Date.now() + 2500,
  });
}

function getContextMenuStrings(): {
  savePage: string;
  toggleClipboardSite: string;
  freezeIdle: string;
  groupWindow: string;
} {
  let isChinese = false;
  try {
    isChinese = chrome.i18n.getUILanguage().toLowerCase().startsWith('zh');
  } catch {
    isChinese = false;
  }
  return isChinese
    ? {
        savePage: '保存此页到稍后阅读',
        toggleClipboardSite: '在此网站暂停/恢复划词剪贴板',
        freezeIdle: '冻结当前窗口的空闲标签',
        groupWindow: '整理当前窗口标签页',
      }
    : {
        savePage: 'Save this page for later',
        toggleClipboardSite: 'Pause or resume selection clipboard on this site',
        freezeIdle: 'Freeze idle tabs in this window',
        groupWindow: 'Group tabs in this window',
      };
}

function setupContextMenus(): void {
  if (!chrome.contextMenus) return;
  const strings = getContextMenuStrings();
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: MENU_SAVE_PAGE,
      title: strings.savePage,
      contexts: ['page'],
    });
    chrome.contextMenus.create({
      id: MENU_TOGGLE_CLIPBOARD_SITE,
      title: strings.toggleClipboardSite,
      contexts: ['page'],
      documentUrlPatterns: ['http://*/*', 'https://*/*'],
    });
    chrome.contextMenus.create({
      id: MENU_FREEZE_IDLE,
      title: strings.freezeIdle,
      contexts: ['page'],
    });
    chrome.contextMenus.create({
      id: MENU_GROUP_WINDOW,
      title: strings.groupWindow,
      contexts: ['page'],
    });
  });
}

function responseData<T>(
  response: { ok: true; data: unknown } | { ok: false; error: string },
): T {
  if (!response.ok) throw new Error(response.error);
  return response.data as T;
}

async function savePageForLater(title: string, url: string): Promise<void> {
  if (!isSupportedSavedTabUrl(url)) {
    flashBadge('!', '#c83842');
    return;
  }
  const before = responseData<SavedTab[]>(
    await handleExtensionRequest({ type: 'GET_SAVED_TABS' }),
  );
  const after = responseData<SavedTab[]>(
    await handleExtensionRequest({
      type: 'ADD_SAVED_TAB',
      title: (title.trim() || url).slice(0, SAVED_TAB_TITLE_LIMIT),
      url,
    }),
  );
  if (after.length > before.length) {
    await bumpTodayStats({ saved: 1 });
  }
  flashBadge('✓');
}

async function saveActiveTabForLater(): Promise<void> {
  const [tab] = await chrome.tabs.query({
    active: true,
    lastFocusedWindow: true,
  });
  if (!tab) return;
  const url = tab.url ?? tab.pendingUrl ?? '';
  await savePageForLater(tab.title ?? '', url);
}

async function toggleClipboardOnSite(url: string | undefined): Promise<void> {
  const hostname = url ? extractHostname(url) : '';
  if (!hostname) {
    flashBadge('!', '#c83842');
    return;
  }
  const settings = responseData<ExtensionSettings>(
    await handleExtensionRequest({ type: 'GET_SETTINGS' }),
  );
  const paused = settings.clipboardPausedDomains;
  const isPaused = paused.some((domain) => matchesDomain(hostname, domain));
  const nextPaused = isPaused
    ? paused.filter((domain) => !matchesDomain(hostname, domain))
    : [...paused, hostname];
  responseData(
    await handleExtensionRequest({
      type: 'UPDATE_SETTINGS',
      settings: { clipboardPausedDomains: nextPaused },
    }),
  );
  flashBadge(isPaused ? 'ON' : 'OFF', isPaused ? '#0f766e' : '#64748b');
}

async function freezeIdleTabsFromAction(): Promise<void> {
  const count = responseData<number>(
    await handleExtensionRequest({ type: 'FREEZE_IDLE_TABS' }),
  );
  flashBadge(String(count), count > 0 ? '#0f766e' : '#64748b');
}

async function groupWindowFromAction(): Promise<void> {
  const summary = responseData<GroupingSummary>(
    await handleExtensionRequest({ type: 'GROUP_CURRENT_WINDOW' }),
  );
  flashBadge(String(summary.groupCount));
}

async function runShortcutCommand(command: string): Promise<void> {
  try {
    switch (command) {
      case 'save-current-tab':
        await saveActiveTabForLater();
        break;
      case 'group-current-window':
        await groupWindowFromAction();
        break;
      case 'freeze-idle-tabs':
        await freezeIdleTabsFromAction();
        break;
      case 'open-dashboard':
        await chrome.tabs.create({
          url: chrome.runtime.getURL('newtab.html'),
        });
        break;
      default:
        break;
    }
  } catch (error: unknown) {
    console.warn('Tabloom shortcut failed:', getErrorMessage(error));
    flashBadge('!', '#c83842');
  }
}

async function handleContextMenuAction(
  info: chrome.contextMenus.OnClickData,
  tab?: chrome.tabs.Tab,
): Promise<void> {
  const url = info.pageUrl ?? tab?.url;
  try {
    switch (info.menuItemId) {
      case MENU_SAVE_PAGE:
        if (!url) break;
        await savePageForLater(tab?.title ?? '', url);
        break;
      case MENU_TOGGLE_CLIPBOARD_SITE:
        await toggleClipboardOnSite(url);
        break;
      case MENU_FREEZE_IDLE:
        await freezeIdleTabsFromAction();
        break;
      case MENU_GROUP_WINDOW:
        await groupWindowFromAction();
        break;
      default:
        break;
    }
  } catch (error: unknown) {
    console.warn('Tabloom context menu action failed:', getErrorMessage(error));
    flashBadge('!', '#c83842');
  }
}

function enqueueAutoGrouping(tabId: number): void {
  enqueueAutoGroupingAction(() => autoGroupTab(tabId));
}

function enqueueAutoGroupingWindow(windowId: number): void {
  enqueueAutoGroupingAction(() => autoGroupWindow(windowId));
}

function enqueueAutoGroupingAction(action: () => Promise<unknown>): void {
  autoGroupingQueue = autoGroupingQueue.then(async () => {
    try {
      await action();
    } catch (error: unknown) {
      console.warn('Automatic tab grouping failed:', getErrorMessage(error));
    }
  });
}

function initializeAutoGrouping(): void {
  enqueueAutoGroupingAction(async () => {
    const windows = await chrome.windows.getAll({ windowTypes: ['normal'] });
    for (const window of windows) {
      if (window.id !== undefined) await autoGroupWindow(window.id);
    }
  });
}

function cleanupStartupGroups(): void {
  enqueueAutoGroupingAction(() => cleanupRestoredGroups());
}

function enqueueTabActivity(action: () => Promise<void>): void {
  tabActivityQueue = tabActivityQueue.then(async () => {
    try {
      await action();
    } catch (error: unknown) {
      console.warn('Automatic tab freezing failed:', getErrorMessage(error));
    }
  });
}

function initializeAutoFreeze(): void {
  enqueueTabActivity(async () => {
    await ensureAutoFreezeAlarm();
    const persistedActiveTabs = await readActiveTabsByWindow();
    activeTabsByWindow.clear();
    for (const [windowId, tabId] of Object.entries(persistedActiveTabs)) {
      activeTabsByWindow.set(Number(windowId), tabId);
    }
    await initializeTabActivity();
    const activeTabs = await chrome.tabs.query({ active: true });
    const reconciled = reconcileActiveTabsByWindow(
      persistedActiveTabs,
      activeTabs,
    );
    for (const previousTabId of reconciled.deactivatedTabIds) {
      await recordTabActivity(previousTabId);
    }
    for (const tabId of Object.values(reconciled.activeTabs)) {
      await recordTabActivity(tabId);
    }
    activeTabsByWindow.clear();
    for (const [windowId, tabId] of Object.entries(reconciled.activeTabs)) {
      activeTabsByWindow.set(Number(windowId), tabId);
    }
    await persistActiveTabs();
  });
}

async function persistActiveTabs(): Promise<void> {
  await writeActiveTabsByWindow(Object.fromEntries(activeTabsByWindow));
}

chrome.runtime.onMessage.addListener(
  (message: unknown, _sender, sendResponse) => {
    if (!isExtensionRequest(message)) {
      return false;
    }

    const respond = async (): Promise<void> => {
      const response = await handleExtensionRequest(message);
      sendResponse(response);
    };
    void respond();
    return true;
  },
);

chrome.tabs.onUpdated.addListener((tabId, changeInfo) => {
  if (changeInfo.url !== undefined) {
    enqueueTabActivity(() => recordTabActivity(tabId));
  }
  if (changeInfo.url === undefined && changeInfo.status !== 'complete') return;
  enqueueAutoGrouping(tabId);
});

chrome.tabs.onActivated.addListener(({ tabId, windowId }) => {
  enqueueTabActivity(async () => {
    const previousTabId = activeTabsByWindow.get(windowId);
    if (previousTabId !== undefined && previousTabId !== tabId) {
      await recordTabActivity(previousTabId);
    }
    await recordTabActivity(tabId);
    activeTabsByWindow.set(windowId, tabId);
    await persistActiveTabs();
  });
});

chrome.tabs.onCreated.addListener((tab) => {
  if (tab.id !== undefined) {
    const tabId = tab.id;
    enqueueAutoGrouping(tabId);
    enqueueTabActivity(() => recordTabActivity(tabId));
  }
});

chrome.windows.onCreated.addListener((window) => {
  if (window.id !== undefined && window.type === 'normal') {
    enqueueAutoGroupingWindow(window.id);
  }
});

chrome.tabs.onRemoved.addListener((tabId, { windowId }) => {
  enqueueTabActivity(async () => {
    if (activeTabsByWindow.get(windowId) === tabId) {
      activeTabsByWindow.delete(windowId);
    }
    await removeTabActivity(tabId);
    await persistActiveTabs();
  });
});

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === BADGE_CLEAR_ALARM) {
    void chrome.action.setBadgeText({ text: '' });
    return;
  }
  if (alarm.name === AUTO_FREEZE_ALARM) {
    enqueueTabActivity(async () => {
      await freezeInactiveTabs();
    });
  }
});

// Keep the freeze alarm in sync with the preference without waiting for the
// next restart: clear it when auto-freeze is turned off, recreate when on.
chrome.storage.onChanged.addListener((changes, areaName) => {
  if (
    shouldReconcileAutoFreezeAlarm(
      areaName,
      changes[STORAGE_KEYS.settings],
    )
  ) {
    void ensureAutoFreezeAlarm();
  }
});

chrome.runtime.onInstalled.addListener((details) => {
  void migrateExtensionSettings();
  initializeAutoGrouping();
  initializeAutoFreeze();
  setupContextMenus();
  if (details.reason === chrome.runtime.OnInstalledReason.INSTALL) {
    void markOnboardingPending();
  }
  if (
    details.reason === chrome.runtime.OnInstalledReason.INSTALL ||
    details.reason === chrome.runtime.OnInstalledReason.UPDATE
  ) {
    void injectClipboardIntoOpenTabs(clipboardContentScript);
  }
});
chrome.runtime.onStartup.addListener(() => {
  void migrateExtensionSettings();
  cleanupStartupGroups();
  initializeAutoFreeze();
  setupContextMenus();
});
chrome.contextMenus?.onClicked.addListener((info, tab) => {
  void handleContextMenuAction(info, tab);
});
chrome.commands?.onCommand.addListener((command) => {
  void runShortcutCommand(command);
});
void migrateExtensionSettings();
initializeAutoFreeze();
