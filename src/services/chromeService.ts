import type { BrowserTab, DomainGroup } from '../types';
import { extractHostname } from '../utils/domain';
import { normalizeError } from '../utils/error';
import { getManagedGroupTitle } from '../utils/managedGroup';

/** Returns normalized tabs from the currently focused Chrome window. */
export async function getCurrentWindowTabs(): Promise<BrowserTab[]> {
  try {
    const tabs = await chrome.tabs.query({ currentWindow: true });
    return tabs.flatMap((tab) => {
      if (tab.id === undefined) {
        return [];
      }

      const url = tab.url ?? '';
      return [
        {
          id: tab.id,
          title: tab.title ?? '',
          url,
          hostname: extractHostname(url),
        },
      ];
    });
  } catch (error: unknown) {
    throw normalizeError(error, 'TAB_QUERY_FAILED');
  }
}

/** Creates a Chrome tab group and applies its deterministic metadata. */
export async function createTabGroup(
  group: DomainGroup,
  collapsed: boolean,
): Promise<number> {
  try {
    const groupId = await chrome.tabs.group({ tabIds: group.tabs });
    await chrome.tabGroups.update(groupId, {
      title: getManagedGroupTitle(group.title),
      color: group.color,
      collapsed,
    });
    return groupId;
  } catch (error: unknown) {
    throw normalizeError(error, 'TAB_GROUP_CREATE_FAILED');
  }
}
