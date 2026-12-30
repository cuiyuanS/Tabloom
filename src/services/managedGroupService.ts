import type { ExtensionSettings } from '../types';
import { getStableGroupColor } from '../utils/color';
import { extractHostname } from '../utils/domain';
import { isManagedGroupTitle } from '../utils/managedGroup';
import { createDefaultClassifier } from './groupService';
import { getSettings } from './storageService';

const LEGACY_CLEANUP_COMPLETE_KEY = 'legacyGroupCleanupComplete';

export interface ManagedGroupDependencies {
  getSettings: () => Promise<ExtensionSettings>;
  isLegacyCleanupPending: () => Promise<boolean>;
  markLegacyCleanupComplete: () => Promise<void>;
  queryGroups: () => Promise<chrome.tabGroups.TabGroup[]>;
  queryTabs: () => Promise<chrome.tabs.Tab[]>;
  ungroupTabs: (tabIds: number[]) => Promise<void>;
}

const DEFAULT_DEPENDENCIES: ManagedGroupDependencies = {
  getSettings,
  isLegacyCleanupPending: async () => {
    const stored = await chrome.storage.local.get(LEGACY_CLEANUP_COMPLETE_KEY);
    return stored[LEGACY_CLEANUP_COMPLETE_KEY] !== true;
  },
  markLegacyCleanupComplete: async () => {
    await chrome.storage.local.set({ [LEGACY_CLEANUP_COMPLETE_KEY]: true });
  },
  queryGroups: () => chrome.tabGroups.query({}),
  queryTabs: () => chrome.tabs.query({}),
  ungroupTabs: async (tabIds) => {
    await chrome.tabs.ungroup(tabIds);
  },
};

/** Removes restored groups created by Tabloom in a previous browser session. */
export async function cleanupRestoredGroups(
  dependencies: ManagedGroupDependencies = DEFAULT_DEPENDENCIES,
): Promise<number> {
  const [settings, legacyCleanupPending, groups, tabs] = await Promise.all([
    dependencies.getSettings(),
    dependencies.isLegacyCleanupPending(),
    dependencies.queryGroups(),
    dependencies.queryTabs(),
  ]);
  const tabsByGroup = new Map<number, chrome.tabs.Tab[]>();
  for (const tab of tabs) {
    if (tab.groupId < 0) continue;
    const groupTabs = tabsByGroup.get(tab.groupId) ?? [];
    groupTabs.push(tab);
    tabsByGroup.set(tab.groupId, groupTabs);
  }
  let removedGroupCount = 0;

  for (const group of groups) {
    if (isSharedGroup(group)) continue;

    const groupTabs = tabsByGroup.get(group.id) ?? [];
    const tabIds = groupTabs.flatMap((tab) =>
      tab.id === undefined ? [] : [tab.id],
    );
    if (
      tabIds.length === 0 ||
      !(await isManagedGroup(group, groupTabs, settings, legacyCleanupPending))
    ) {
      continue;
    }

    await dependencies.ungroupTabs(tabIds);
    removedGroupCount += 1;
  }

  if (legacyCleanupPending) {
    await dependencies.markLegacyCleanupComplete();
  }

  return removedGroupCount;
}

async function isManagedGroup(
  group: chrome.tabGroups.TabGroup,
  tabs: readonly chrome.tabs.Tab[],
  settings: ExtensionSettings,
  allowLegacyMatch: boolean,
): Promise<boolean> {
  if (isManagedGroupTitle(group.title)) return true;
  if (!allowLegacyMatch) return false;

  const classifier = createDefaultClassifier(settings);
  const classifications = await Promise.all(
    tabs.map((tab) =>
      Promise.resolve(
        classifier.classify({
          id: tab.id ?? -1,
          title: tab.title ?? '',
          url: tab.url ?? '',
          hostname: extractHostname(tab.url ?? ''),
        }),
      ),
    ),
  );
  const first = classifications[0];
  return (
    first !== null &&
    first !== undefined &&
    classifications.every(
      (classification) => classification?.domain === first.domain,
    ) &&
    group.title === first.title &&
    group.color === getStableGroupColor(first.domain)
  );
}

function isSharedGroup(group: chrome.tabGroups.TabGroup): boolean {
  return (group as { shared?: boolean }).shared === true;
}
