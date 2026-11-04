import type { DashboardTab } from '../newtab/types';
import { getSettings } from './storageService';
import { getStableGroupColor } from '../utils/color';

async function mirrorEnabled(): Promise<boolean> {
  try {
    return (await getSettings()).mirrorNativeGroups;
  } catch {
    return false;
  }
}

async function findNativeGroupByTitle(
  windowId: number,
  title: string,
): Promise<number | undefined> {
  const groups = await chrome.tabGroups.query({ windowId, title });
  return groups[0]?.id;
}

/**
 * Moves the affected real Chrome tabs into a native tab group named after the
 * dashboard group. Best-effort by design: the dashboard action already
 * succeeded, and native grouping is an optional mirror.
 */
export async function mirrorTabAssignments(
  tabs: readonly DashboardTab[],
  targetTitle: string,
): Promise<void> {
  try {
    if (!(await mirrorEnabled()) || tabs.length === 0) {
      return;
    }
    const byWindow = new Map<number, number[]>();
    for (const tab of tabs) {
      const ids = byWindow.get(tab.windowId) ?? [];
      ids.push(tab.id);
      byWindow.set(tab.windowId, ids);
    }

    for (const [windowId, tabIds] of byWindow) {
      const existing = await findNativeGroupByTitle(windowId, targetTitle);
      if (existing !== undefined) {
        await chrome.tabs.group({ tabIds: [...tabIds], groupId: existing });
        continue;
      }
      const groupId = await chrome.tabs.group({ tabIds: [...tabIds] });
      await chrome.tabGroups.update(groupId, {
        title: targetTitle,
        color: getStableGroupColor(targetTitle),
      });
    }
  } catch {
    // Native mirroring is cosmetic; never fail the dashboard action for it.
  }
}

/** Removes the real Chrome tabs from any native tab group. */
export async function mirrorUngroup(
  tabs: readonly DashboardTab[],
): Promise<void> {
  try {
    if (!(await mirrorEnabled()) || tabs.length === 0) {
      return;
    }
    await chrome.tabs.ungroup(tabs.map((tab) => tab.id));
  } catch {
    // Best-effort: ignore tabs that are already ungrouped.
  }
}

/** Renames matching native tab groups after a dashboard group rename. */
export async function mirrorGroupRename(
  oldTitle: string,
  nextTitle: string,
): Promise<void> {
  try {
    if (!(await mirrorEnabled())) {
      return;
    }
    const groups = await chrome.tabGroups.query({ title: oldTitle });
    for (const group of groups) {
      await chrome.tabGroups.update(group.id, { title: nextTitle });
    }
  } catch {
    // Best-effort: missing groups are fine.
  }
}

export const nativeGroupMirrorService = {
  mirrorGroupRename,
  mirrorTabAssignments,
  mirrorUngroup,
};
