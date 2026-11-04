import {
  CUSTOM_GROUP_KEY_PREFIX,
  CUSTOM_GROUP_TITLE_LIMIT,
  MAX_CUSTOM_GROUPS,
  MAX_PINNED_GROUPS,
  MAX_TAB_ASSIGNMENTS,
  MAX_URL_LENGTH,
  STORAGE_KEYS,
  SYNC_ITEM_BYTE_BUDGET,
} from '../constants';
import { getGroupIdentity, isCustomGroupKey } from '../newtab/newTabLogic';
import type { CustomGroup, CustomGroupLayout } from '../types';
import { ExtensionError } from '../types';
import { normalizeError } from '../utils/error';

const MAX_CUSTOM_GROUP_ID_LENGTH = 64;

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isStorableTabUrl(value: string): boolean {
  if (value.length === 0 || value.length > MAX_URL_LENGTH) return false;
  try {
    const url = new URL(value);
    return (
      url.protocol === 'http:' || url.protocol === 'https:' || url.protocol === 'file:'
    );
  } catch {
    return false;
  }
}

/** Converts untrusted synchronized data into a bounded drag-and-drop layout. */
export function normalizeCustomGroupLayout(value: unknown): CustomGroupLayout {
  const raw = isObject(value) ? value : {};
  const groups = Array.isArray(raw.groups)
    ? raw.groups.flatMap((item) => {
        if (!isObject(item)) return [];
        const id = typeof item.id === 'string' ? item.id.trim() : '';
        const title = typeof item.title === 'string' ? item.title.trim() : '';
        return id.length > 0 &&
          id.length <= MAX_CUSTOM_GROUP_ID_LENGTH &&
          title.length > 0 &&
          title.length <= CUSTOM_GROUP_TITLE_LIMIT
          ? [{ id, title }]
          : [];
      })
    : [];
  const assignments: Record<string, string> = {};
  if (isObject(raw.assignments)) {
    for (const [url, targetKey] of Object.entries(raw.assignments)) {
      if (
        typeof targetKey === 'string' &&
        targetKey.length > 0 &&
        targetKey.length <= MAX_URL_LENGTH &&
        isStorableTabUrl(url)
      ) {
        assignments[url] = targetKey;
      }
    }
  }

  // Drop assignments that point at custom groups which no longer exist.
  const knownKeys = new Set(
    groups.map((group) => `${CUSTOM_GROUP_KEY_PREFIX}${group.id}`),
  );
  const referenced: Record<string, string> = {};
  for (const [url, targetKey] of Object.entries(assignments)) {
    if (!isCustomGroupKey(targetKey) || knownKeys.has(targetKey)) {
      referenced[url] = targetKey;
    }
  }

  return capLayout({
    groups,
    assignments: referenced,
    pinned: normalizePinned(raw.pinned),
  });
}

/** Converts untrusted pinned keys into a bounded ordered list. */
function normalizePinned(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return [
    ...new Set(
      value.flatMap((item) =>
        typeof item === 'string' && item.length > 0 && item.length <= MAX_URL_LENGTH
          ? [item]
          : [],
      ),
    ),
  ].slice(0, MAX_PINNED_GROUPS);
}

/** Bounds a layout to the storage limits, dropping the oldest entries first. */
function capLayout(layout: CustomGroupLayout): CustomGroupLayout {
  const groups = layout.groups.slice(-MAX_CUSTOM_GROUPS);
  const droppedIds = new Set(
    layout.groups.slice(0, Math.max(0, layout.groups.length - MAX_CUSTOM_GROUPS))
      .map((group) => group.id),
  );
  const assignments: Record<string, string> = {};
  for (const [url, targetKey] of Object.entries(layout.assignments)) {
    if (isCustomGroupKey(targetKey) && droppedIds.has(targetKey.slice(CUSTOM_GROUP_KEY_PREFIX.length))) {
      continue;
    }
    assignments[url] = targetKey;
  }
  const pinned = (layout.pinned ?? [])
    .filter((key) => !isCustomGroupKey(key) || !droppedIds.has(key.slice(CUSTOM_GROUP_KEY_PREFIX.length)))
    .slice(0, MAX_PINNED_GROUPS);

  // Enforce the per-item byte budget by shedding the oldest assignments.
  const capped: CustomGroupLayout = { groups, assignments, pinned };
  let entries = Object.entries(capped.assignments);
  while (
    entries.length > MAX_TAB_ASSIGNMENTS ||
    getSerializedByteLength(capped) > SYNC_ITEM_BYTE_BUDGET
  ) {
    if (entries.length === 0) {
      if (getSerializedByteLength(capped) > SYNC_ITEM_BYTE_BUDGET) {
        throw new ExtensionError(
          'CUSTOM_GROUP_QUOTA_EXCEEDED',
          'Custom group layout has reached the synchronized storage limit.',
        );
      }
      break;
    }
    const [oldestUrl] = entries[0] as [string, string];
    delete capped.assignments[oldestUrl];
    entries = Object.entries(capped.assignments);
  }
  return capped;
}

function getSerializedByteLength(value: unknown): number {
  return new TextEncoder().encode(JSON.stringify(value)).byteLength;
}

/** Reads the persisted drag-and-drop layout without mutating storage. */
export async function getCustomGroupLayout(): Promise<CustomGroupLayout> {
  try {
    const stored = await chrome.storage.sync.get(STORAGE_KEYS.customGroups);
    return normalizeCustomGroupLayout(stored[STORAGE_KEYS.customGroups]);
  } catch (error: unknown) {
    throw normalizeError(error, 'CUSTOM_GROUP_READ_FAILED');
  }
}

async function writeLayout(layout: CustomGroupLayout): Promise<void> {
  const serialized = getSerializedByteLength(layout);
  if (serialized > SYNC_ITEM_BYTE_BUDGET) {
    throw new ExtensionError(
      'CUSTOM_GROUP_QUOTA_EXCEEDED',
      'Custom group layout has reached the synchronized storage limit.',
    );
  }
  await chrome.storage.sync.set({ [STORAGE_KEYS.customGroups]: layout });
}

/** Prunes custom groups that no longer hold any tab assignment. */
function pruneEmptyGroups(layout: CustomGroupLayout): CustomGroupLayout {
  const referenced = new Set(Object.values(layout.assignments));
  return {
    groups: layout.groups.filter((group) =>
      referenced.has(`${CUSTOM_GROUP_KEY_PREFIX}${group.id}`),
    ),
    assignments: layout.assignments,
  };
}

/** Creates a custom group holding one tab, then persists the layout. */
export async function createGroupWithTab(
  id: string,
  title: string,
  url: string,
): Promise<CustomGroup> {
  try {
    if (!isStorableTabUrl(url)) {
      throw new ExtensionError(
        'CUSTOM_GROUP_CREATE_INVALID',
        'The tab URL is not storable in a custom group.',
      );
    }
    const cleanTitle = title.trim().slice(0, CUSTOM_GROUP_TITLE_LIMIT);
    if (cleanTitle.length === 0) {
      throw new ExtensionError(
        'CUSTOM_GROUP_CREATE_INVALID',
        'The custom group title is empty.',
      );
    }
    const layout = await getCustomGroupLayout();
    if (layout.groups.length >= MAX_CUSTOM_GROUPS) {
      throw new ExtensionError(
        'CUSTOM_GROUP_LIMIT_REACHED',
        'The number of custom groups has reached the limit.',
      );
    }
    const group: CustomGroup = {
      id: id.slice(0, MAX_CUSTOM_GROUP_ID_LENGTH),
      title: cleanTitle,
    };
    const next = capLayout({
      groups: [...layout.groups, group],
      assignments: {
        ...layout.assignments,
        [url]: `${CUSTOM_GROUP_KEY_PREFIX}${group.id}`,
      },
      pinned: layout.pinned,
    });
    await writeLayout(pruneEmptyGroups(next));
    return group;
  } catch (error: unknown) {
    throw normalizeError(error, 'CUSTOM_GROUP_CREATE_FAILED');
  }
}

/** Moves one tab URL into a dashboard group key, persisting the override. */
export async function assignTabToGroup(
  url: string,
  targetKey: string,
): Promise<void> {
  try {
    if (!isStorableTabUrl(url) || targetKey.length === 0) {
      throw new ExtensionError(
        'CUSTOM_GROUP_ASSIGN_INVALID',
        'The tab URL or target group key is not assignable.',
      );
    }
    const layout = await getCustomGroupLayout();
    if (layout.assignments[url] === targetKey) {
      return;
    }
    const naturalKey = getGroupIdentity(url)?.key;
    if (naturalKey === targetKey) {
      // Dropping the tab onto its own domain group: clear any override so the
      // assignment map stays free of redundant entries.
      if (layout.assignments[url] === undefined) {
        return;
      }
      const cleared = {
        groups: layout.groups,
        assignments: { ...layout.assignments },
        pinned: layout.pinned,
      };
      delete cleared.assignments[url];
      await writeLayout(pruneEmptyGroups(cleared));
      return;
    }
    if (isCustomGroupKey(targetKey)) {
      const groupId = targetKey.slice(CUSTOM_GROUP_KEY_PREFIX.length);
      if (!layout.groups.some((group) => group.id === groupId)) {
        throw new ExtensionError(
          'CUSTOM_GROUP_ASSIGN_INVALID',
          'The target custom group no longer exists.',
        );
      }
    }
    const next = capLayout({
      groups: layout.groups,
      assignments: { ...layout.assignments, [url]: targetKey },
      pinned: layout.pinned,
    });
    await writeLayout(pruneEmptyGroups(next));
  } catch (error: unknown) {
    throw normalizeError(error, 'CUSTOM_GROUP_ASSIGN_FAILED');
  }
}

/** Renames one custom group and persists the layout. */
export async function renameCustomGroup(
  key: string,
  title: string,
): Promise<void> {
  try {
    const groupId = isCustomGroupKey(key)
      ? key.slice(CUSTOM_GROUP_KEY_PREFIX.length)
      : '';
    const cleanTitle = title.trim().slice(0, CUSTOM_GROUP_TITLE_LIMIT);
    if (groupId.length === 0 || cleanTitle.length === 0) {
      throw new ExtensionError(
        'CUSTOM_GROUP_RENAME_INVALID',
        'The group key or new title is invalid.',
      );
    }
    const layout = await getCustomGroupLayout();
    if (!layout.groups.some((group) => group.id === groupId)) {
      throw new ExtensionError(
        'CUSTOM_GROUP_RENAME_INVALID',
        'The custom group no longer exists.',
      );
    }
    await writeLayout({
      groups: layout.groups.map((group) =>
        group.id === groupId ? { ...group, title: cleanTitle } : group,
      ),
      assignments: layout.assignments,
      pinned: layout.pinned,
    });
  } catch (error: unknown) {
    throw normalizeError(error, 'CUSTOM_GROUP_RENAME_FAILED');
  }
}

/** Disbands a custom group, returning every tab to its natural domain group. */
export async function disbandCustomGroup(key: string): Promise<number> {
  try {
    const groupId = isCustomGroupKey(key)
      ? key.slice(CUSTOM_GROUP_KEY_PREFIX.length)
      : '';
    if (groupId.length === 0) {
      throw new ExtensionError(
        'CUSTOM_GROUP_DISBAND_INVALID',
        'Only custom groups can be disbanded.',
      );
    }
    const layout = await getCustomGroupLayout();
    if (!layout.groups.some((group) => group.id === groupId)) {
      return 0;
    }
    const targetKey = `${CUSTOM_GROUP_KEY_PREFIX}${groupId}`;
    const released = Object.values(layout.assignments).filter(
      (candidate) => candidate === targetKey,
    ).length;
    await writeLayout({
      groups: layout.groups.filter((group) => group.id !== groupId),
      assignments: Object.fromEntries(
        Object.entries(layout.assignments).filter(
          ([, candidate]) => candidate !== targetKey,
        ),
      ),
      pinned: (layout.pinned ?? []).filter((key) => key !== targetKey),
    });
    return released;
  } catch (error: unknown) {
    throw normalizeError(error, 'CUSTOM_GROUP_DISBAND_FAILED');
  }
}

/** Pins or unpins a dashboard group key, persisting the ordered list. */
export async function toggleGroupPin(key: string): Promise<readonly string[]> {
  try {
    if (key.length === 0 || key.length > MAX_URL_LENGTH) {
      throw new ExtensionError(
        'CUSTOM_GROUP_PIN_INVALID',
        'The group key is not pinnable.',
      );
    }
    const layout = await getCustomGroupLayout();
    const current = layout.pinned ?? [];
    const next = current.includes(key)
      ? current.filter((candidate) => candidate !== key)
      : [...current, key];
    if (next.length > MAX_PINNED_GROUPS) {
      throw new ExtensionError(
        'CUSTOM_GROUP_PIN_LIMIT_REACHED',
        'The number of pinned groups has reached the limit.',
      );
    }
    await writeLayout({
      groups: layout.groups,
      assignments: layout.assignments,
      pinned: next,
    });
    return next;
  } catch (error: unknown) {
    throw normalizeError(error, 'CUSTOM_GROUP_PIN_FAILED');
  }
}

export const customGroupService = {
  assignTabToGroup,
  createGroupWithTab,
  disbandCustomGroup,
  getCustomGroupLayout,
  normalizeCustomGroupLayout,
  renameCustomGroup,
  toggleGroupPin,
};
