import { describe, expect, it, vi } from 'vitest';

import { DEFAULT_SETTINGS } from '../constants';
import { getManagedGroupTitle } from '../utils/managedGroup';
import {
  cleanupRestoredGroups,
  type ManagedGroupDependencies,
} from './managedGroupService';

describe('managed tab group lifecycle', () => {
  it('removes marked Tabloom groups while preserving user groups', async () => {
    const dependencies = createDependencies({
      groups: [
        createGroup({ id: 7, title: getManagedGroupTitle('Google') }),
        createGroup({ id: 8, title: 'Research', color: 'red' }),
      ],
      tabs: [
        createTab({ id: 1, groupId: 7, url: 'https://docs.google.com/' }),
        createTab({ id: 2, groupId: 7, url: 'https://mail.google.com/' }),
        createTab({ id: 3, groupId: 8, url: 'https://example.com/' }),
      ],
    });

    await expect(cleanupRestoredGroups(dependencies)).resolves.toBe(1);
    expect(dependencies.ungroupTabs).toHaveBeenCalledOnce();
    expect(dependencies.ungroupTabs).toHaveBeenCalledWith([1, 2]);
  });

  it('removes legacy groups that exactly match Tabloom domain metadata', async () => {
    const dependencies = createDependencies({
      groups: [createGroup({ id: 7, title: 'Google', color: 'cyan' })],
      tabs: [
        createTab({ id: 1, groupId: 7, url: 'https://docs.google.com/' }),
        createTab({ id: 2, groupId: 7, url: 'https://mail.google.com/' }),
      ],
    });

    await expect(cleanupRestoredGroups(dependencies)).resolves.toBe(1);
    expect(dependencies.ungroupTabs).toHaveBeenCalledWith([1, 2]);
  });

  it('preserves unmarked groups when their metadata does not exactly match', async () => {
    const dependencies = createDependencies({
      groups: [
        createGroup({ id: 7, title: 'Google', color: 'red' }),
        createGroup({ id: 8, title: 'Research', color: 'cyan' }),
      ],
      tabs: [
        createTab({ id: 1, groupId: 7, url: 'https://docs.google.com/' }),
        createTab({ id: 2, groupId: 8, url: 'https://mail.google.com/' }),
      ],
    });

    await expect(cleanupRestoredGroups(dependencies)).resolves.toBe(0);
    expect(dependencies.ungroupTabs).not.toHaveBeenCalled();
  });

  it('stops heuristic cleanup after the legacy migration has completed', async () => {
    const dependencies = createDependencies({
      legacyCleanupPending: false,
      groups: [createGroup({ id: 7, title: 'Google', color: 'cyan' })],
      tabs: [
        createTab({ id: 1, groupId: 7, url: 'https://docs.google.com/' }),
        createTab({ id: 2, groupId: 7, url: 'https://mail.google.com/' }),
      ],
    });

    await expect(cleanupRestoredGroups(dependencies)).resolves.toBe(0);
    expect(dependencies.ungroupTabs).not.toHaveBeenCalled();
    expect(dependencies.markLegacyCleanupComplete).not.toHaveBeenCalled();
  });
});

interface DependencyOverrides {
  legacyCleanupPending?: boolean;
  groups?: chrome.tabGroups.TabGroup[];
  tabs?: chrome.tabs.Tab[];
}

function createDependencies(
  overrides: DependencyOverrides = {},
): ManagedGroupDependencies {
  return {
    getSettings: vi.fn(() => Promise.resolve({ ...DEFAULT_SETTINGS })),
    isLegacyCleanupPending: vi.fn(() =>
      Promise.resolve(overrides.legacyCleanupPending ?? true),
    ),
    markLegacyCleanupComplete: vi.fn(() => Promise.resolve()),
    queryGroups: vi.fn(() => Promise.resolve(overrides.groups ?? [])),
    queryTabs: vi.fn(() => Promise.resolve(overrides.tabs ?? [])),
    ungroupTabs: vi.fn(() => Promise.resolve()),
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
