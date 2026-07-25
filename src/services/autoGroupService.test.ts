import { describe, expect, it, vi } from 'vitest';

import { DEFAULT_SETTINGS } from '../constants';
import type { ExtensionSettings } from '../types';
import { getManagedGroupTitle } from '../utils/managedGroup';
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

  it('skips pinned tabs', async () => {
    const dependencies = createDependencies({
      tab: createTab({ pinned: true }),
    });

    await expect(autoGroupTab(1, dependencies)).resolves.toBe('skipped');
    expect(dependencies.groupTab).not.toHaveBeenCalled();
  });

  it('creates a new group after a single-tab group navigates to a new domain', async () => {
    const tab = createTab({
      id: 2,
      groupId: 7,
      url: 'https://www.douyin.com/',
    });
    const dependencies = createDependencies({
      tab,
      windowTabs: [tab],
      groups: [createGroup({ id: 7, title: 'Google' })],
    });

    await expect(autoGroupTab(2, dependencies)).resolves.toBe('created');
    expect(dependencies.ungroupTab).toHaveBeenCalledWith(2);
    expect(dependencies.groupTab).toHaveBeenCalledWith(2);
    expect(dependencies.updateGroup).toHaveBeenCalledWith(
      12,
      expect.objectContaining({
        title: getManagedGroupTitle('抖音'),
        collapsed: false,
      }),
    );
  });

  it('keeps a single-tab group when its title already matches the domain', async () => {
    const tab = createTab({
      id: 2,
      groupId: 7,
      url: 'https://www.douyin.com/',
    });
    const dependencies = createDependencies({
      tab,
      windowTabs: [tab],
      groups: [createGroup({ id: 7, title: '抖音' })],
    });

    await expect(autoGroupTab(2, dependencies)).resolves.toBe('updated');
    expect(dependencies.ungroupTab).not.toHaveBeenCalled();
    expect(dependencies.groupTab).not.toHaveBeenCalled();
  });

  it('moves a navigated tab out of a different-domain group', async () => {
    const tab = createTab({
      id: 2,
      groupId: 7,
      url: 'https://www.douyin.com/',
    });
    const dependencies = createDependencies({
      tab,
      windowTabs: [
        createTab({ id: 1, groupId: 7, url: 'https://www.google.com/' }),
        tab,
      ],
    });

    await expect(autoGroupTab(2, dependencies)).resolves.toBe('created');
    expect(dependencies.ungroupTab).toHaveBeenCalledWith(2);
    expect(dependencies.groupTab).toHaveBeenCalledWith(2);
    expect(dependencies.updateGroup).toHaveBeenCalledWith(
      12,
      expect.objectContaining({ title: getManagedGroupTitle('抖音') }),
    );
  });

  it('ungroups a tab after navigation to an unsupported URL', async () => {
    const dependencies = createDependencies({
      tab: createTab({ id: 2, groupId: 7, url: 'chrome://settings/' }),
    });

    await expect(autoGroupTab(2, dependencies)).resolves.toBe('ungrouped');
    expect(dependencies.ungroupTab).toHaveBeenCalledWith(2);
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
    expect(dependencies.updateGroup).toHaveBeenCalledWith(
      7,
      expect.objectContaining({ title: getManagedGroupTitle('Google') }),
    );
    // Joining an existing group must not force its collapsed state, otherwise it
    // would fight the user's manual expand/collapse of that group.
    const joinUpdate = vi
      .mocked(dependencies.updateGroup)
      .mock.calls.find(([groupId]) => groupId === 7);
    expect(joinUpdate?.[1]).not.toHaveProperty('collapsed');
  });

  it('does not force-collapse an existing group when collapseGroups is on and joining', async () => {
    const dependencies = createDependencies({
      settings: { ...ENABLED_SETTINGS, collapseGroups: true },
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
    const joinUpdate = vi
      .mocked(dependencies.updateGroup)
      .mock.calls.find(([groupId]) => groupId === 7);
    expect(joinUpdate?.[1]).not.toHaveProperty('collapsed');
  });

  it('creates a collapsed, stably labeled group when collapseGroups is enabled', async () => {
    const dependencies = createDependencies({
      settings: { ...ENABLED_SETTINGS, collapseGroups: true },
      tab: createTab({ id: 3, url: 'https://github.com/openai/codex' }),
    });

    await expect(autoGroupTab(3, dependencies)).resolves.toBe('created');
    expect(dependencies.groupTab).toHaveBeenCalledWith(3);
    expect(dependencies.updateGroup).toHaveBeenCalledWith(
      12,
      expect.objectContaining({
        title: getManagedGroupTitle('GitHub'),
        collapsed: true,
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

  it('expands restored Tabloom groups before scanning a new window', async () => {
    const dependencies = createDependencies({
      groups: [
        createGroup({
          id: 7,
          windowId: 9,
          collapsed: true,
          title: getManagedGroupTitle('Google'),
        }),
      ],
    });

    await autoGroupWindow(9, dependencies);

    expect(dependencies.queryWindowGroups).toHaveBeenCalledWith(9);
    expect(dependencies.updateGroup).toHaveBeenCalledWith(7, {
      collapsed: false,
    });
  });

  it('does not expand a user-created group while scanning a new window', async () => {
    const dependencies = createDependencies({
      groups: [
        createGroup({
          id: 7,
          windowId: 9,
          collapsed: true,
          title: 'My research',
        }),
      ],
    });

    await autoGroupWindow(9, dependencies);

    expect(dependencies.updateGroup).not.toHaveBeenCalledWith(7, {
      collapsed: false,
    });
  });

  it('does not expand restored groups when collapseGroups is enabled', async () => {
    const dependencies = createDependencies({
      settings: { ...ENABLED_SETTINGS, collapseGroups: true },
      groups: [createGroup({ id: 7, windowId: 9, collapsed: true })],
    });

    await autoGroupWindow(9, dependencies);

    expect(dependencies.updateGroup).not.toHaveBeenCalledWith(7, {
      collapsed: false,
    });
  });

  it('joins a homogeneous same-domain group', async () => {
    const dependencies = createDependencies({
      tab: createTab({ id: 2, url: 'https://example.com/a' }),
      windowTabs: [
        createTab({ id: 1, groupId: 7, url: 'https://example.com/b' }),
        createTab({ id: 2, url: 'https://example.com/a' }),
      ],
    });

    await expect(autoGroupTab(2, dependencies)).resolves.toBe('joined');
    expect(dependencies.groupTab).toHaveBeenCalledWith(2, 7);
  });

  it('does not merge into a user-mixed group that contains the domain', async () => {
    const dependencies = createDependencies({
      tab: createTab({ id: 2, url: 'https://example.com/a' }),
      windowTabs: [
        createTab({ id: 1, groupId: 7, url: 'https://example.com/b' }),
        createTab({ id: 3, groupId: 7, url: 'https://foo.com/c' }),
        createTab({ id: 2, url: 'https://example.com/a' }),
      ],
    });

    await expect(autoGroupTab(2, dependencies)).resolves.toBe('created');
    expect(dependencies.groupTab).toHaveBeenCalledWith(2);
    expect(dependencies.groupTab).not.toHaveBeenCalledWith(2, 7);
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
    ungroupTab: vi.fn(() => Promise.resolve()),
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
