import clipboardContentScript from '../clipboard/content.ts?script';
import { autoGroupTab, autoGroupWindow } from '../services/autoGroupService';
import { injectClipboardIntoOpenTabs } from '../services/clipboardInjectionService';
import { cleanupRestoredGroups } from '../services/managedGroupService';
import {
  AUTO_FREEZE_ALARM,
  ensureAutoFreezeAlarm,
  freezeInactiveTabs,
  initializeTabActivity,
  recordTabActivity,
  removeTabActivity,
} from '../services/tabFreezeService';
import { getErrorMessage } from '../utils/error';
import { handleExtensionRequest, isExtensionRequest } from './requestHandler';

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
    await initializeTabActivity();
    const activeTabs = await chrome.tabs.query({ active: true });
    activeTabsByWindow.clear();
    for (const tab of activeTabs) {
      if (tab.id !== undefined) activeTabsByWindow.set(tab.windowId, tab.id);
    }
  });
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
  enqueueTabActivity(() => removeTabActivity(tabId));
});

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === AUTO_FREEZE_ALARM) {
    enqueueTabActivity(async () => {
      await freezeInactiveTabs();
    });
  }
});

chrome.runtime.onInstalled.addListener(() => {
  initializeAutoGrouping();
  initializeAutoFreeze();
  void injectClipboardIntoOpenTabs(clipboardContentScript);
});
chrome.runtime.onStartup.addListener(() => {
  cleanupStartupGroups();
  initializeAutoFreeze();
  void injectClipboardIntoOpenTabs(clipboardContentScript);
});
initializeAutoFreeze();
void injectClipboardIntoOpenTabs(clipboardContentScript);
