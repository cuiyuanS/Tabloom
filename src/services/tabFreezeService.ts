import type { ExtensionSettings } from '../types';
import { matchesDomain } from '../utils/domain';
import { getSettings } from './storageService';

export const AUTO_FREEZE_ALARM = 'tabloom-auto-freeze';
export const AUTO_FREEZE_CHECK_MINUTES = 5;
export const AUTO_FREEZE_INACTIVE_MS = 30 * 60 * 1000;

const ACTIVITY_STORAGE_KEY = 'tabActivityTimestamps';
const ACTIVE_TABS_STORAGE_KEY = 'activeTabsByWindow';

export type TabActivityTimestamps = Record<string, number>;
export type ActiveTabsByWindow = Record<string, number>;

/** Canonicalizes untrusted session activity timestamps before freeze checks. */
export function normalizeTabActivityTimestamps(
  value: unknown,
): TabActivityTimestamps {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return {};
  }
  return Object.fromEntries(
    Object.entries(value).flatMap(([tabId, timestamp]) =>
      /^\d+$/.test(tabId) &&
      typeof timestamp === 'number' &&
      Number.isFinite(timestamp) &&
      timestamp >= 0
        ? [[tabId, timestamp]]
        : [],
    ),
  );
}

/** Reads the persisted active tab for each valid Chrome window. */
export async function readActiveTabsByWindow(): Promise<ActiveTabsByWindow> {
  const stored = await chrome.storage.session.get(ACTIVE_TABS_STORAGE_KEY);
  const candidate: unknown = stored[ACTIVE_TABS_STORAGE_KEY];
  if (typeof candidate !== 'object' || candidate === null) return {};
  return Object.fromEntries(
    Object.entries(candidate).flatMap(([windowId, tabId]) =>
      /^\d+$/.test(windowId) &&
      typeof tabId === 'number' &&
      Number.isInteger(tabId) &&
      tabId >= 0
        ? [[windowId, tabId]]
        : [],
    ),
  );
}

/** Persists active tab ownership across service worker restarts. */
export async function writeActiveTabsByWindow(
  activeTabs: ActiveTabsByWindow,
): Promise<void> {
  await chrome.storage.session.set({ [ACTIVE_TABS_STORAGE_KEY]: activeTabs });
}

/** Reconciles persisted ownership with the browser's current active tabs. */
export function reconcileActiveTabsByWindow(
  persisted: ActiveTabsByWindow,
  activeTabs: readonly chrome.tabs.Tab[],
): { activeTabs: ActiveTabsByWindow; deactivatedTabIds: number[] } {
  const next: ActiveTabsByWindow = {};
  const deactivatedTabIds: number[] = [];
  for (const tab of activeTabs) {
    if (tab.id === undefined) continue;
    const windowKey = String(tab.windowId);
    const previousTabId = persisted[windowKey];
    if (previousTabId !== undefined && previousTabId !== tab.id) {
      deactivatedTabIds.push(previousTabId);
    }
    next[windowKey] = tab.id;
  }
  return { activeTabs: next, deactivatedTabIds };
}

export interface TabFreezeDependencies {
  getSettings: () => Promise<ExtensionSettings>;
  queryTabs: () => Promise<chrome.tabs.Tab[]>;
  discardTab: (tabId: number) => Promise<chrome.tabs.Tab | null>;
  readActivity: () => Promise<TabActivityTimestamps>;
  writeActivity: (activity: TabActivityTimestamps) => Promise<void>;
  now: () => number;
  getLastFocusedWindowId?: () => Promise<number | undefined>;
}

const DEFAULT_DEPENDENCIES: TabFreezeDependencies = {
  getSettings,
  queryTabs: () => chrome.tabs.query({}),
  discardTab: (tabId) => chrome.tabs.discard(tabId),
  readActivity: async () => {
    const stored = await chrome.storage.session.get(ACTIVITY_STORAGE_KEY);
    return normalizeTabActivityTimestamps(
      stored[ACTIVITY_STORAGE_KEY] as unknown,
    );
  },
  writeActivity: async (activity) => {
    await chrome.storage.session.set({ [ACTIVITY_STORAGE_KEY]: activity });
  },
  now: () => Date.now(),
  getLastFocusedWindowId: async () =>
    (await chrome.windows.getLastFocused({ windowTypes: ['normal'] })).id,
};

/** Converts a configured idle delay into milliseconds with a safe fallback. */
export function getAutoFreezeThresholdMs(delayMinutes: number): number {
  return (
    (delayMinutes === 15 ||
    delayMinutes === 30 ||
    delayMinutes === 60 ||
    delayMinutes === 120
      ? delayMinutes
      : 30) * 60 * 1000
  );
}

function isUrlInDomainList(
  url: string,
  domains: readonly string[],
): boolean {
  if (domains.length === 0) return false;
  try {
    const hostname = new URL(url).hostname.toLowerCase();
    return domains.some((domain) => matchesDomain(hostname, domain));
  } catch {
    return false;
  }
}

/** Returns whether an inactive browser tab is safe to discard automatically. */
export function isTabEligibleForAutoFreeze(
  tab: chrome.tabs.Tab,
  lastActiveAt: number | undefined,
  now: number,
  inactiveThresholdMs = AUTO_FREEZE_INACTIVE_MS,
  ignoredDomains: readonly string[] = [],
): tab is chrome.tabs.Tab & { id: number } {
  if (
    tab.id === undefined ||
    tab.active === true ||
    tab.pinned === true ||
    tab.audible === true ||
    tab.discarded === true ||
    tab.autoDiscardable === false ||
    lastActiveAt === undefined ||
    !Number.isFinite(lastActiveAt) ||
    lastActiveAt < 0 ||
    now - lastActiveAt < inactiveThresholdMs
  ) {
    return false;
  }

  const url = tab.url ?? tab.pendingUrl;
  if (url === undefined) return false;
  if (isUrlInDomainList(url, ignoredDomains)) return false;

  try {
    const protocol = new URL(url).protocol;
    return protocol === 'http:' || protocol === 'https:';
  } catch {
    return false;
  }
}

/** Returns whether a tab may be frozen by an explicit user action right now. */
export function isTabEligibleForManualFreeze(
  tab: chrome.tabs.Tab,
  ignoredDomains: readonly string[] = [],
): tab is chrome.tabs.Tab & { id: number } {
  // Passing a fresh timestamp makes the inactivity check a no-op.
  return isTabEligibleForAutoFreeze(tab, 1, 1, 0, ignoredDomains);
}

/** Records that a tab has just been created, activated, or navigated. */
export async function recordTabActivity(
  tabId: number,
  dependencies: TabFreezeDependencies = DEFAULT_DEPENDENCIES,
): Promise<void> {
  const activity = await dependencies.readActivity();
  activity[String(tabId)] = dependencies.now();
  await dependencies.writeActivity(activity);
}

/** Removes activity state after a tab closes. */
export async function removeTabActivity(
  tabId: number,
  dependencies: TabFreezeDependencies = DEFAULT_DEPENDENCIES,
): Promise<void> {
  const activity = await dependencies.readActivity();
  delete activity[String(tabId)];
  await dependencies.writeActivity(activity);
}

/** Seeds current tabs and prunes stale session activity records. */
export async function initializeTabActivity(
  dependencies: TabFreezeDependencies = DEFAULT_DEPENDENCIES,
): Promise<void> {
  const tabs = await dependencies.queryTabs();
  const activity = await dependencies.readActivity();
  const now = dependencies.now();
  const activeIds = new Set<string>();

  for (const tab of tabs) {
    if (tab.id === undefined) continue;
    const key = String(tab.id);
    activeIds.add(key);
    if (tab.active) activity[key] = now;
    else activity[key] ??= now;
  }

  for (const key of Object.keys(activity)) {
    if (!activeIds.has(key)) delete activity[key];
  }

  await dependencies.writeActivity(activity);
}

/** Discards eligible tabs that have remained inactive beyond the threshold. */
export async function freezeInactiveTabs(
  dependencies: TabFreezeDependencies = DEFAULT_DEPENDENCIES,
): Promise<number> {
  const settings = await dependencies.getSettings();
  if (!settings.autoFreezeTabs) return 0;

  const tabs = await dependencies.queryTabs();
  const activity = await dependencies.readActivity();
  const now = dependencies.now();
  const thresholdMs = getAutoFreezeThresholdMs(
    settings.autoFreezeDelayMinutes,
  );
  let discardedCount = 0;
  let activityChanged = false;

  for (const tab of tabs) {
    if (tab.id === undefined) continue;
    const key = String(tab.id);
    if (activity[key] === undefined) {
      activity[key] = now;
      activityChanged = true;
      continue;
    }
    if (
      !isTabEligibleForAutoFreeze(
        tab,
        activity[key],
        now,
        thresholdMs,
        settings.autoFreezeIgnoredDomains,
      )
    ) {
      continue;
    }

    try {
      const discarded = await dependencies.discardTab(tab.id);
      if (discarded != null) discardedCount += 1;
    } catch {
      // The tab may have closed or become active after the eligibility query.
    }
  }

  if (activityChanged) await dependencies.writeActivity(activity);
  return discardedCount;
}

/** Immediately discards eligible tabs in one window on explicit user action. */
export async function freezeIdleTabsInWindow(
  dependencies: TabFreezeDependencies = DEFAULT_DEPENDENCIES,
  windowId?: number,
): Promise<number> {
  const settings = await dependencies.getSettings();
  const targetWindowId =
    windowId ??
    (dependencies.getLastFocusedWindowId
      ? await dependencies.getLastFocusedWindowId()
      : undefined);
  if (targetWindowId === undefined) return 0;

  const tabs = await dependencies.queryTabs();
  let discardedCount = 0;
  for (const tab of tabs) {
    if (tab.windowId !== targetWindowId) continue;
    if (!isTabEligibleForManualFreeze(tab, settings.autoFreezeIgnoredDomains)) {
      continue;
    }
    try {
      const discarded = await dependencies.discardTab(tab.id);
      if (discarded != null) discardedCount += 1;
    } catch {
      // The tab may have closed or become active after the eligibility query.
    }
  }
  return discardedCount;
}

/** Detects synchronized auto-freeze changes, including settings deletion. */
export function shouldReconcileAutoFreezeAlarm(
  areaName: string,
  change: chrome.storage.StorageChange | undefined,
): boolean {
  if (areaName !== 'sync' || change === undefined) return false;
  return (
    readAutoFreezeSetting(change.oldValue) !==
    readAutoFreezeSetting(change.newValue)
  );
}

function readAutoFreezeSetting(value: unknown): boolean | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const setting = (value as { autoFreezeTabs?: unknown }).autoFreezeTabs;
  return typeof setting === 'boolean' ? setting : undefined;
}

/** Ensures the service worker receives a periodic wake-up for freeze checks. */
export async function ensureAutoFreezeAlarm(): Promise<void> {
  const settings = await getSettings();
  if (!settings.autoFreezeTabs) {
    // The preference is off: don't wake the service worker on a timer that only
    // triggers freezeInactiveTabs, which early-returns when disabled.
    await chrome.alarms.clear(AUTO_FREEZE_ALARM);
    return;
  }
  const existing = await chrome.alarms.get(AUTO_FREEZE_ALARM);
  if (existing !== undefined) return;
  await chrome.alarms.create(AUTO_FREEZE_ALARM, {
    periodInMinutes: AUTO_FREEZE_CHECK_MINUTES,
  });
}

export const tabFreezeService = {
  ensureAutoFreezeAlarm,
  freezeIdleTabsInWindow,
  freezeInactiveTabs,
  initializeTabActivity,
  normalizeTabActivityTimestamps,
  recordTabActivity,
  removeTabActivity,
  readActiveTabsByWindow,
  reconcileActiveTabsByWindow,
  writeActiveTabsByWindow,
};
