import type { ExtensionSettings } from '../types';
import { getStableGroupColor } from '../utils/color';
import { extractHostname } from '../utils/domain';
import {
  getManagedGroupTitle,
  isManagedGroupTitle,
} from '../utils/managedGroup';
import { createDefaultClassifier } from './groupService';
import { getSettings } from './storageService';

export type AutoGroupOutcome =
  'disabled' | 'skipped' | 'joined' | 'created' | 'updated' | 'ungrouped';

export interface AutoGroupDependencies {
  getSettings: () => Promise<ExtensionSettings>;
  getTab: (tabId: number) => Promise<chrome.tabs.Tab>;
  queryWindowTabs: (windowId: number) => Promise<chrome.tabs.Tab[]>;
  queryWindowGroups: (windowId: number) => Promise<chrome.tabGroups.TabGroup[]>;
  groupTab: (tabId: number, groupId?: number) => Promise<number>;
  ungroupTab: (tabId: number) => Promise<void>;
  updateGroup: (
    groupId: number,
    properties: chrome.tabGroups.UpdateProperties,
  ) => Promise<void>;
}

const DEFAULT_DEPENDENCIES: AutoGroupDependencies = {
  getSettings,
  getTab: (tabId) => chrome.tabs.get(tabId),
  queryWindowTabs: (windowId) => chrome.tabs.query({ windowId }),
  queryWindowGroups: (windowId) => chrome.tabGroups.query({ windowId }),
  groupTab: (tabId, groupId) =>
    groupId === undefined
      ? chrome.tabs.group({ tabIds: [tabId] })
      : chrome.tabs.group({ tabIds: [tabId], groupId }),
  ungroupTab: async (tabId) => {
    await chrome.tabs.ungroup(tabId);
  },
  updateGroup: async (groupId, properties) => {
    await chrome.tabGroups.update(groupId, properties);
  },
};

/** Incrementally groups one eligible tab without reorganizing its window. */
export async function autoGroupTab(
  tabId: number,
  dependencies: AutoGroupDependencies = DEFAULT_DEPENDENCIES,
): Promise<AutoGroupOutcome> {
  const settings = await dependencies.getSettings();
  if (!settings.autoGroupNewTabs) return 'disabled';

  return autoGroupTabWithSettings(tabId, settings, dependencies);
}

/** Groups every eligible tab currently present in a newly created window. */
export async function autoGroupWindow(
  windowId: number,
  dependencies: AutoGroupDependencies = DEFAULT_DEPENDENCIES,
): Promise<AutoGroupOutcome[]> {
  const settings = await dependencies.getSettings();
  if (!settings.autoGroupNewTabs) return ['disabled'];

  // Only force existing groups open when the user has not asked to keep
  // auto-grouped tabs collapsed; otherwise respect the collapseGroups setting.
  if (!settings.collapseGroups) {
    const groups = await dependencies.queryWindowGroups(windowId);
    await Promise.all(
      groups
        .filter(
          (group) => group.collapsed && isManagedGroupTitle(group.title),
        )
        .map((group) => dependencies.updateGroup(group.id, { collapsed: false })),
    );
  }

  const tabs = await dependencies.queryWindowTabs(windowId);
  const outcomes: AutoGroupOutcome[] = [];
  for (const tab of tabs) {
    if (tab.id === undefined) continue;
    outcomes.push(
      await autoGroupTabWithSettings(tab.id, settings, dependencies),
    );
  }
  return outcomes;
}

async function autoGroupTabWithSettings(
  tabId: number,
  settings: ExtensionSettings,
  dependencies: AutoGroupDependencies,
): Promise<AutoGroupOutcome> {
  const tab = await dependencies.getTab(tabId);
  if (!isEligibleTab(tab)) return 'skipped';

  const classifier = createDefaultClassifier(settings);
  const classification = await classifier.classify(toBrowserTab(tab));
  if (classification === null) {
    if (tab.groupId >= 0) {
      await dependencies.ungroupTab(tabId);
      return 'ungrouped';
    }
    return 'skipped';
  }

  const windowTabs = await dependencies.queryWindowTabs(tab.windowId);
  // Title/color are refreshed whenever a managed group is updated or joined, but
  // `collapsed` is applied ONLY when creating a brand-new group. Re-applying it
  // on every navigation/join would fight the user: it collapses the active
  // tab's group out from under them when collapseGroups is on, and force-expands
  // groups they manually collapsed when it is off.
  const refreshProperties = {
    title: getManagedGroupTitle(classification.title),
    color: getStableGroupColor(classification.domain),
  } as const;

  if (tab.groupId >= 0) {
    const peers = windowTabs.filter(
      (candidate) =>
        candidate.id !== tabId && candidate.groupId === tab.groupId,
    );
    const matchingPeer = await hasMatchingDomain(
      peers,
      classification.domain,
      classifier,
    );
    const singleTabGroupMatches =
      peers.length === 0 &&
      (await currentGroupHasTitle(
        tab.windowId,
        tab.groupId,
        classification.title,
        dependencies,
      ));
    if (matchingPeer || singleTabGroupMatches) {
      await dependencies.updateGroup(tab.groupId, refreshProperties);
      return 'updated';
    }
  }

  const existingGroupId = await findMatchingGroupId(
    windowTabs,
    classification.domain,
    classifier,
    tabId,
  );

  if (existingGroupId !== undefined) {
    await dependencies.groupTab(tabId, existingGroupId);
    await dependencies.updateGroup(existingGroupId, refreshProperties);
    return 'joined';
  }

  if (tab.groupId >= 0) await dependencies.ungroupTab(tabId);
  const groupId = await dependencies.groupTab(tabId);
  await dependencies.updateGroup(groupId, {
    ...refreshProperties,
    collapsed: settings.collapseGroups,
  });
  return 'created';
}

async function currentGroupHasTitle(
  windowId: number,
  groupId: number,
  title: string,
  dependencies: AutoGroupDependencies,
): Promise<boolean> {
  const groups = await dependencies.queryWindowGroups(windowId);
  return groups.some(
    (group) =>
      group.id === groupId &&
      (group.title === title || group.title === getManagedGroupTitle(title)),
  );
}

function isEligibleTab(tab: chrome.tabs.Tab): tab is chrome.tabs.Tab & {
  id: number;
  url: string;
} {
  return (
    tab.id !== undefined && tab.pinned !== true && typeof tab.url === 'string'
  );
}

async function hasMatchingDomain(
  tabs: readonly chrome.tabs.Tab[],
  domain: string,
  classifier: ReturnType<typeof createDefaultClassifier>,
): Promise<boolean> {
  for (const tab of tabs) {
    if (tab.id === undefined || tab.url === undefined) continue;
    const classification = await classifier.classify(toBrowserTab(tab));
    if (classification?.domain === domain) return true;
  }
  return false;
}

async function findMatchingGroupId(
  tabs: readonly chrome.tabs.Tab[],
  domain: string,
  classifier: ReturnType<typeof createDefaultClassifier>,
  excludedTabId: number,
): Promise<number | undefined> {
  // Collect every group that contains at least one tab of the target domain,
  // along with all of that group's tabs (so we can verify it is homogeneous).
  const groupTabsById = new Map<number, chrome.tabs.Tab[]>();
  const candidateGroupIds = new Set<number>();
  for (const tab of tabs) {
    if (
      tab.id === excludedTabId ||
      tab.groupId < 0 ||
      tab.id === undefined ||
      tab.url === undefined
    ) {
      continue;
    }
    const list = groupTabsById.get(tab.groupId) ?? [];
    list.push(tab);
    groupTabsById.set(tab.groupId, list);
    const classification = await classifier.classify(toBrowserTab(tab));
    if (classification?.domain === domain) candidateGroupIds.add(tab.groupId);
  }

  for (const groupId of candidateGroupIds) {
    const groupTabs = groupTabsById.get(groupId) ?? [];
    if (groupTabs.length === 0) continue;
    // Never merge into a user-created mixed-domain group: only join when every
    // tab in the group already classifies to the same domain.
    let homogeneous = true;
    for (const tab of groupTabs) {
      if (
        tab.id === excludedTabId ||
        tab.id === undefined ||
        tab.url === undefined
      ) {
        continue;
      }
      const classification = await classifier.classify(toBrowserTab(tab));
      if (classification?.domain !== domain) {
        homogeneous = false;
        break;
      }
    }
    if (homogeneous) return groupId;
  }
  return undefined;
}

function toBrowserTab(tab: chrome.tabs.Tab) {
  return {
    id: tab.id ?? -1,
    title: tab.title ?? '',
    url: tab.url ?? '',
    hostname: extractHostname(tab.url ?? ''),
  };
}
