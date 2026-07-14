import { getPopupState, groupCurrentWindow } from '../services/groupService';
import { autoGroupTab, autoGroupWindow } from '../services/autoGroupService';
import { cleanupRestoredGroups } from '../services/managedGroupService';
import { getSettings, updateSettings } from '../services/storageService';
import {
  AUTO_FREEZE_ALARM,
  ensureAutoFreezeAlarm,
  freezeInactiveTabs,
  initializeTabActivity,
  recordTabActivity,
  removeTabActivity,
} from '../services/tabFreezeService';
import type { ExtensionRequest, ExtensionResponse } from '../types';
import { getErrorMessage } from '../utils/error';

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

function isExtensionRequest(message: unknown): message is ExtensionRequest {
  if (typeof message !== 'object' || message === null || !('type' in message)) {
    return false;
  }

  const type = message.type;
  return (
    type === 'GROUP_CURRENT_WINDOW' ||
    type === 'GET_POPUP_STATE' ||
    type === 'GET_SETTINGS' ||
    (type === 'UPDATE_SETTINGS' && 'settings' in message)
  );
}

/** Handles a validated popup request and returns a serializable response envelope. */
export async function handleExtensionRequest(
  request: ExtensionRequest,
): Promise<ExtensionResponse<unknown>> {
  try {
    switch (request.type) {
      case 'GROUP_CURRENT_WINDOW':
        return { ok: true, data: await groupCurrentWindow(request.settings) };
      case 'GET_POPUP_STATE':
        return { ok: true, data: await getPopupState() };
      case 'GET_SETTINGS':
        return { ok: true, data: await getSettings() };
      case 'UPDATE_SETTINGS':
        return { ok: true, data: await updateSettings(request.settings) };
    }
  } catch (error: unknown) {
    return { ok: false, error: getErrorMessage(error) };
  }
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
});
chrome.runtime.onStartup.addListener(() => {
  cleanupStartupGroups();
  initializeAutoFreeze();
});
initializeAutoFreeze();
