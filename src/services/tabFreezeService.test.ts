import { afterEach, describe, expect, it, vi } from 'vitest';

import { DEFAULT_SETTINGS, STORAGE_KEYS } from '../constants';
import type { ExtensionSettings } from '../types';
import {
  AUTO_FREEZE_ALARM,
  AUTO_FREEZE_CHECK_MINUTES,
  AUTO_FREEZE_INACTIVE_MS,
  ensureAutoFreezeAlarm,
  freezeIdleTabsInWindow,
  freezeInactiveTabs,
  getAutoFreezeThresholdMs,
  initializeTabActivity,
  isTabEligibleForAutoFreeze,
  normalizeTabActivityTimestamps,
  reconcileActiveTabsByWindow,
  shouldReconcileAutoFreezeAlarm,
  type TabActivityTimestamps,
  type TabFreezeDependencies,
} from './tabFreezeService';

const NOW = 2_000_000_000;
const OLD = NOW - AUTO_FREEZE_INACTIVE_MS - 1;

describe('automatic tab freezing', () => {
  it('accepts only inactive, discardable HTTP(S) tabs past the threshold', () => {
    expect(isTabEligibleForAutoFreeze(createTab(), OLD, NOW)).toBe(true);
  });

  it.each([
    { active: true },
    { pinned: true },
    { audible: true },
    { discarded: true },
    { autoDiscardable: false },
    { url: 'chrome://settings/' },
    { url: 'chrome-extension://extension-id/newtab.html' },
  ])('rejects protected or internal tabs: %o', (overrides) => {
    expect(isTabEligibleForAutoFreeze(createTab(overrides), OLD, NOW)).toBe(
      false,
    );
  });

  it('rejects tabs without an activity timestamp or below the threshold', () => {
    expect(isTabEligibleForAutoFreeze(createTab(), undefined, NOW)).toBe(false);
    expect(
      isTabEligibleForAutoFreeze(
        createTab(),
        NOW - AUTO_FREEZE_INACTIVE_MS + 1,
        NOW,
      ),
    ).toBe(false);
    expect(isTabEligibleForAutoFreeze(createTab(), Number.NaN, NOW)).toBe(
      false,
    );
  });

  it('drops malformed session activity timestamps', () => {
    expect(
      normalizeTabActivityTimestamps({
        '1': OLD,
        '2': Number.NaN,
        '3': -1,
        invalid: NOW,
      }),
    ).toEqual({ '1': OLD });
    expect(normalizeTabActivityTimestamps('broken')).toEqual({});
  });

  it('does no tab work while the preference is disabled', async () => {
    const dependencies = createDependencies({ enabled: false });

    await expect(freezeInactiveTabs(dependencies)).resolves.toBe(0);
    expect(dependencies.queryTabs).not.toHaveBeenCalled();
  });

  it('discards only eligible inactive tabs', async () => {
    const dependencies = createDependencies({
      tabs: [
        createTab({ id: 1 }),
        createTab({ id: 2, active: true }),
        createTab({ id: 3, pinned: true }),
      ],
      activity: { '1': OLD, '2': OLD, '3': OLD },
    });

    await expect(freezeInactiveTabs(dependencies)).resolves.toBe(1);
    expect(dependencies.discardTab).toHaveBeenCalledTimes(1);
    expect(dependencies.discardTab).toHaveBeenCalledWith(1);
  });

  it('seeds new tabs instead of freezing them immediately', async () => {
    const dependencies = createDependencies({
      tabs: [createTab({ id: 4 })],
      activity: {},
    });

    await expect(freezeInactiveTabs(dependencies)).resolves.toBe(0);
    expect(dependencies.discardTab).not.toHaveBeenCalled();
    expect(dependencies.writeActivity).toHaveBeenCalledWith({ '4': NOW });
  });

  it('respects the configured freeze delay', async () => {
    const thirtyOneMinutesAgo = NOW - 31 * 60 * 1000;
    const sixtyMinuteDeps = createDependencies({
      tabs: [createTab({ id: 1 })],
      activity: { '1': thirtyOneMinutesAgo },
      settings: { autoFreezeDelayMinutes: 60 },
    });
    await expect(freezeInactiveTabs(sixtyMinuteDeps)).resolves.toBe(0);

    const fifteenMinuteDeps = createDependencies({
      tabs: [createTab({ id: 1 })],
      activity: { '1': thirtyOneMinutesAgo },
      settings: { autoFreezeDelayMinutes: 15 },
    });
    await expect(freezeInactiveTabs(fifteenMinuteDeps)).resolves.toBe(1);
    expect(fifteenMinuteDeps.discardTab).toHaveBeenCalledWith(1);
    expect(getAutoFreezeThresholdMs(120)).toBe(120 * 60 * 1000);
    expect(getAutoFreezeThresholdMs(999)).toBe(30 * 60 * 1000);
  });

  it('skips sites matching the freeze exceptions, including subdomains', async () => {
    expect(
      isTabEligibleForAutoFreeze(
        createTab({ url: 'https://docs.example.com/page' }),
        OLD,
        NOW,
        AUTO_FREEZE_INACTIVE_MS,
        ['example.com'],
      ),
    ).toBe(false);
    const dependencies = createDependencies({
      tabs: [
        createTab({ id: 1, url: 'https://music.example.com/song' }),
        createTab({ id: 2, url: 'https://news.example.org/story' }),
      ],
      activity: { '1': OLD, '2': OLD },
      settings: { autoFreezeIgnoredDomains: ['example.com'] },
    });

    await expect(freezeInactiveTabs(dependencies)).resolves.toBe(1);
    expect(dependencies.discardTab).toHaveBeenCalledWith(2);
  });

  it('freezes eligible tabs in one window on explicit action without waiting', async () => {
    const dependencies = createDependencies({
      enabled: false,
      tabs: [
        createTab({ id: 1, windowId: 1 }),
        createTab({ id: 2, windowId: 2 }),
        createTab({ id: 3, windowId: 1, active: true }),
        createTab({ id: 4, windowId: 1, audible: true }),
        createTab({ id: 5, windowId: 1, pinned: true }),
        createTab({
          id: 6,
          windowId: 1,
          url: 'https://docs.ignored.example/page',
        }),
      ],
      settings: { autoFreezeIgnoredDomains: ['ignored.example'] },
    });

    await expect(freezeIdleTabsInWindow(dependencies, 1)).resolves.toBe(1);
    expect(dependencies.discardTab).toHaveBeenCalledTimes(1);
    expect(dependencies.discardTab).toHaveBeenCalledWith(1);
  });

  it('continues when a tab changes state during the discard pass', async () => {
    const dependencies = createDependencies({
      tabs: [createTab({ id: 1 }), createTab({ id: 2 })],
      activity: { '1': OLD, '2': OLD },
    });
    vi.mocked(dependencies.discardTab)
      .mockRejectedValueOnce(new Error('Tab became active'))
      .mockResolvedValueOnce(createTab({ id: 2, discarded: true }));

    await expect(freezeInactiveTabs(dependencies)).resolves.toBe(1);
    expect(dependencies.discardTab).toHaveBeenCalledTimes(2);
  });

  it('does not count an already-discarded tab as a new discard', async () => {
    const dependencies = createDependencies({
      tabs: [createTab({ id: 1 }), createTab({ id: 2 })],
      activity: { '1': OLD, '2': OLD },
    });
    vi.mocked(dependencies.discardTab)
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce(createTab({ id: 2, discarded: true }));

    await expect(freezeInactiveTabs(dependencies)).resolves.toBe(1);
    expect(dependencies.discardTab).toHaveBeenCalledTimes(2);
  });

  it('initializes current tabs and prunes closed tab records', async () => {
    const dependencies = createDependencies({
      tabs: [createTab({ id: 2 })],
      activity: { '1': OLD },
    });

    await initializeTabActivity(dependencies);

    expect(dependencies.writeActivity).toHaveBeenCalledWith({ '2': NOW });
  });

  it('refreshes active tabs without resetting inactive tab timers', async () => {
    const dependencies = createDependencies({
      tabs: [createTab({ id: 1, active: true }), createTab({ id: 2 })],
      activity: { '1': OLD, '2': OLD },
    });

    await initializeTabActivity(dependencies);

    expect(dependencies.writeActivity).toHaveBeenCalledWith({
      '1': NOW,
      '2': OLD,
    });
  });

  it('reconciles a persisted active tab after a worker restart', () => {
    expect(
      reconcileActiveTabsByWindow({ '1': 10, '2': 20 }, [
        createTab({ id: 11, windowId: 1 }),
        createTab({ id: 20, windowId: 2 }),
      ]),
    ).toEqual({
      activeTabs: { '1': 11, '2': 20 },
      deactivatedTabIds: [10],
    });
  });

  it('reconciles the alarm when auto-freeze changes or settings are removed', () => {
    expect(
      shouldReconcileAutoFreezeAlarm('sync', {
        oldValue: { autoFreezeTabs: true },
        newValue: undefined,
      }),
    ).toBe(true);
    expect(
      shouldReconcileAutoFreezeAlarm('sync', {
        oldValue: { autoFreezeTabs: false, themeMode: 'light' },
        newValue: { autoFreezeTabs: false, themeMode: 'dark' },
      }),
    ).toBe(false);
    expect(
      shouldReconcileAutoFreezeAlarm('local', {
        oldValue: { autoFreezeTabs: false },
        newValue: { autoFreezeTabs: true },
      }),
    ).toBe(false);
  });
});

interface DependencyOverrides {
  enabled?: boolean;
  tabs?: chrome.tabs.Tab[];
  activity?: TabActivityTimestamps;
  settings?: Partial<ExtensionSettings>;
}

function createDependencies(
  overrides: DependencyOverrides = {},
): TabFreezeDependencies {
  const activity = { ...(overrides.activity ?? {}) };
  return {
    getSettings: vi.fn(() =>
      Promise.resolve({
        ...DEFAULT_SETTINGS,
        autoFreezeTabs: overrides.enabled ?? true,
        ...overrides.settings,
      }),
    ),
    queryTabs: vi.fn(() => Promise.resolve(overrides.tabs ?? [])),
    discardTab: vi.fn((tabId: number) =>
      Promise.resolve(createTab({ id: tabId, discarded: true })),
    ),
    readActivity: vi.fn(() => Promise.resolve(activity)),
    writeActivity: vi.fn(() => Promise.resolve()),
    now: vi.fn(() => NOW),
  };
}

function createTab(overrides: Partial<chrome.tabs.Tab> = {}): chrome.tabs.Tab {
  return {
    id: 1,
    windowId: 1,
    groupId: -1,
    active: false,
    pinned: false,
    audible: false,
    discarded: false,
    autoDiscardable: true,
    url: 'https://example.com/',
    ...overrides,
  } as chrome.tabs.Tab;
}

describe('ensureAutoFreezeAlarm', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('clears the alarm when autoFreezeTabs is disabled', async () => {
    const clear = vi.fn(() => Promise.resolve(true));
    const create = vi.fn();
    const get = vi.fn(() =>
      Promise.resolve({ name: AUTO_FREEZE_ALARM, periodInMinutes: 5 }),
    );
    vi.stubGlobal('chrome', {
      alarms: { get, clear, create },
      storage: {
        sync: {
          get: vi.fn(() =>
            Promise.resolve({ [STORAGE_KEYS.settings]: { autoFreezeTabs: false } }),
          ),
        },
      },
    });

    await ensureAutoFreezeAlarm();

    expect(clear).toHaveBeenCalledWith(AUTO_FREEZE_ALARM);
    expect(create).not.toHaveBeenCalled();
  });

  it('creates the alarm when autoFreezeTabs is enabled and missing', async () => {
    const clear = vi.fn(() => Promise.resolve(true));
    const create = vi.fn();
    const get = vi.fn(() => Promise.resolve(undefined));
    vi.stubGlobal('chrome', {
      alarms: { get, clear, create },
      storage: {
        sync: {
          get: vi.fn(() =>
            Promise.resolve({ [STORAGE_KEYS.settings]: { autoFreezeTabs: true } }),
          ),
        },
      },
    });

    await ensureAutoFreezeAlarm();

    expect(clear).not.toHaveBeenCalled();
    expect(create).toHaveBeenCalledWith(AUTO_FREEZE_ALARM, {
      periodInMinutes: AUTO_FREEZE_CHECK_MINUTES,
    });
  });

  it('leaves an existing alarm untouched when autoFreezeTabs is enabled', async () => {
    const clear = vi.fn(() => Promise.resolve(true));
    const create = vi.fn();
    const get = vi.fn(() =>
      Promise.resolve({ name: AUTO_FREEZE_ALARM, periodInMinutes: 5 }),
    );
    vi.stubGlobal('chrome', {
      alarms: { get, clear, create },
      storage: {
        sync: {
          get: vi.fn(() =>
            Promise.resolve({ [STORAGE_KEYS.settings]: { autoFreezeTabs: true } }),
          ),
        },
      },
    });

    await ensureAutoFreezeAlarm();

    expect(clear).not.toHaveBeenCalled();
    expect(create).not.toHaveBeenCalled();
  });
});
