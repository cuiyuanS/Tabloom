import { describe, expect, it, vi } from 'vitest';

import { DEFAULT_SETTINGS } from '../constants';
import type { ExtensionSettings } from '../types';
import {
  autoGroupTab,
  autoGroupWindow,
  type AutoGroupDependencies,
} from './autoGroupService';

const ENABLED_SETTINGS: ExtensionSettings = {
  ...DEFAULT_SETTINGS,
  autoGroupNewTabs: true,
};

describe('automatic tab grouping', () => {
  it('does no tab work when the setting is disabled', async () => {
    const dependencies = createDependencies({
      settings: { ...ENABLED_SETTINGS, autoGroupNewTabs: false },
    });

    await expect(autoGroupTab(1, dependencies)).resolves.toBe('disabled');
    expect(dependencies.getTab).not.toHaveBeenCalled();
  });

  it.each([
    { pinned: true, groupId: -1 },
    { pinned: false, groupId: 8 },
  ])('skips pinned or already grouped tabs', async (overrides) => {
    const dependencies = createDependencies({
      tab: createTab(overrides),
    });

    await expect(autoGroupTab(1, dependencies)).resolves.toBe('skipped');
    expect(dependencies.groupTab).not.toHaveBeenCalled();
  });

  it('joins an existing same-domain group in the tab window', async () => {
    const dependencies = createDependencies({
      tab: createTab({ id: 2, url: 'https://mail.google.com/mail/u/0/' }),
      windowTabs: [
        createTab({
          id: 1,
          groupId: 7,
          url: 'https://docs.google.com/document/d/1',
        }),
      ],
    });

    await expect(autoGroupTab(2, dependencies)).resolves.toBe('joined');
    expect(dependencies.groupTab).toHaveBeenCalledWith(2, 7);
    expect(dependencies.updateGroup).toHaveBeenCalledWith(7, {
      collapsed: false,
    });
  });

  it('creates an expanded, stably labeled group when no match exists', async () => {
    const dependencies = createDependencies({
      settings: { ...ENABLED_SETTINGS, collapseGroups: true },
      tab: createTab({ id: 3, url: 'https://github.com/openai/codex' }),
    });

    await expect(autoGroupTab(3, dependencies)).resolves.toBe('created');
    expect(dependencies.groupTab).toHaveBeenCalledWith(3);
    expect(dependencies.updateGroup).toHaveBeenCalledWith(
      12,
      expect.objectContaining({
        title: 'GitHub',
        collapsed: false,
      }),
    );
  });

  it('scans and groups tabs already present in a new window', async () => {
    const tab = createTab({ id: 5, windowId: 9 });
    const dependencies = createDependencies({ tab, windowTabs: [tab] });

    await expect(autoGroupWindow(9, dependencies)).resolves.toEqual([
      'created',
    ]);
    expect(dependencies.queryWindowTabs).toHaveBeenCalledWith(9);
    expect(dependencies.groupTab).toHaveBeenCalledWith(5);
    expect(dependencies.updateGroup).toHaveBeenCalledWith(
      12,
      expect.objectContaining({ collapsed: false }),
    );
  });

  it('expands restored groups before scanning a new window', async () => {
    const dependencies = createDependencies({
      groups: [createGroup({ id: 7, windowId: 9, collapsed: true })],
    });

    await autoGroupWindow(9, dependencies);

    expect(dependencies.queryWindowGroups).toHaveBeenCalledWith(9);
    expect(dependencies.updateGroup).toHaveBeenCalledWith(7, {
      collapsed: false,
    });
  });

  it('does not scan a new window when automatic grouping is disabled', async () => {
    const dependencies = createDependencies({
      settings: { ...ENABLED_SETTINGS, autoGroupNewTabs: false },
    });

    await expect(autoGroupWindow(9, dependencies)).resolves.toEqual([
      'disabled',
    ]);
    expect(dependencies.queryWindowTabs).not.toHaveBeenCalled();
    expect(dependencies.getTab).not.toHaveBeenCalled();
  });
});

interface DependencyOverrides {
  settings?: ExtensionSettings;
  tab?: chrome.tabs.Tab;
  windowTabs?: chrome.tabs.Tab[];
  groups?: chrome.tabGroups.TabGroup[];
}

function createDependencies(
  overrides: DependencyOverrides = {},
): AutoGroupDependencies {
  return {
    getSettings: vi.fn(() =>
      Promise.resolve(overrides.settings ?? ENABLED_SETTINGS),
    ),
    getTab: vi.fn(() => Promise.resolve(overrides.tab ?? createTab())),
    queryWindowTabs: vi.fn(() => Promise.resolve(overrides.windowTabs ?? [])),
    queryWindowGroups: vi.fn(() => Promise.resolve(overrides.groups ?? [])),
    groupTab: vi.fn(() => Promise.resolve(12)),
    updateGroup: vi.fn(() => Promise.resolve()),
  };
}

function createGroup(
  overrides: Partial<chrome.tabGroups.TabGroup> = {},
): chrome.tabGroups.TabGroup {
  return {
    id: 1,
    windowId: 1,
    collapsed: false,
    color: 'blue',
    ...overrides,
  };
}

function createTab(overrides: Partial<chrome.tabs.Tab> = {}): chrome.tabs.Tab {
  return {
    id: 1,
    windowId: 1,
    groupId: -1,
    pinned: false,
    url: 'https://example.com/',
    ...overrides,
  } as chrome.tabs.Tab;
}
