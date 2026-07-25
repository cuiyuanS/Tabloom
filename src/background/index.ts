import clipboardContentScript from '../clipboard/content.ts?script';
import { autoGroupTab, autoGroupWindow } from '../services/autoGroupService';
import { injectClipboardIntoOpenTabs } from '../services/clipboardInjectionService';
import { cleanupRestoredGroups } from '../services/managedGroupService';
import {
  AUTO_FREEZE_ALARM,
  ensureAutoFreezeAlarm,
  freezeInactiveTabs,
  initializeTabActivity,
  readActiveTabsByWindow,
  reconcileActiveTabsByWindow,
  recordTabActivity,
  removeTabActivity,
  writeActiveTabsByWindow,
} from '../services/tabFreezeService';
import { STORAGE_KEYS } from '../constants';
import type { ExtensionSettings } from '../types';
import { getErrorMessage } from '../utils/error';
import {
  handleExtensionRequest,
  isExtensionRequest,
  migrateExtensionSettings,
} from './requestHandler';

let autoGroupingQueue: Promise<void> = Promise.resolve();
let tabActivityQueue: Promise<void> = Promise.resolve();
const activeTabsByWindow = new Map<number, number>();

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
  const previousTabId = activeTabsByWindow.get(windowId);
  activeTabsByWindow.set(windowId, tabId);
  enqueueTabActivity(async () => {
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
  if (activeTabsByWindow.get(windowId) === tabId) {
    activeTabsByWindow.delete(windowId);
  }
  enqueueTabActivity(async () => {
    await removeTabActivity(tabId);
    await persistActiveTabs();
  });
});

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === AUTO_FREEZE_ALARM) {
    enqueueTabActivity(async () => {
      await freezeInactiveTabs();
    });
  }
});

// Keep the freeze alarm in sync with the preference without waiting for the
// next restart: clear it when auto-freeze is turned off, recreate when on.
chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName !== 'sync') return;
  const nextSettings = changes[STORAGE_KEYS.settings]?.newValue as
    Partial<ExtensionSettings> | undefined;
  if (nextSettings !== undefined && 'autoFreezeTabs' in nextSettings) {
    void ensureAutoFreezeAlarm();
  }
});

chrome.runtime.onInstalled.addListener((details) => {
  void migrateExtensionSettings();
  initializeAutoGrouping();
  initializeAutoFreeze();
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
});
void migrateExtensionSettings();
initializeAutoFreeze();
