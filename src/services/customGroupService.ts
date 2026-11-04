import {
  CUSTOM_GROUP_KEY_PREFIX,
  CUSTOM_GROUP_TITLE_LIMIT,
  MAX_AUTO_RULES,
  MAX_CARD_ORDER,
  MAX_CUSTOM_GROUPS,
  MAX_HINT_SOURCES,
  MAX_HINT_TARGETS,
  MAX_PINNED_GROUPS,
  MAX_TAB_ASSIGNMENTS,
  MAX_URL_LENGTH,
  STORAGE_KEYS,
  SUGGEST_RULE_THRESHOLD,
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
    rules: normalizeRules(raw.rules, knownKeys),
    cardOrder: normalizeCardOrder(raw.cardOrder),
  });
}

/** Converts untrusted auto-assign rules into a bounded map. */
function normalizeRules(
  value: unknown,
  knownCustomKeys: Set<string>,
): Record<string, string> {
  const raw = isObject(value) ? value : {};
  const rules: Record<string, string> = {};
  for (const [source, target] of Object.entries(raw)) {
    if (
      typeof source === 'string' &&
      source.length > 0 &&
      source.length <= MAX_URL_LENGTH &&
      typeof target === 'string' &&
      target.length > 0 &&
      target.length <= MAX_URL_LENGTH &&
      (!isCustomGroupKey(target) || knownCustomKeys.has(target))
    ) {
      rules[source] = target;
    }
  }
  const entries = Object.entries(rules);
  return Object.fromEntries(entries.slice(-MAX_AUTO_RULES));
}

/** Converts untrusted card ordering into a bounded key list. */
function normalizeCardOrder(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return [
    ...new Set(
      value.flatMap((item) =>
        typeof item === 'string' && item.length > 0 && item.length <= MAX_URL_LENGTH
          ? [item]
          : [],
      ),
    ),
  ].slice(0, MAX_CARD_ORDER);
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
  const survivingKeys = new Set(
    groups.map((group) => `${CUSTOM_GROUP_KEY_PREFIX}${group.id}`),
  );
  const rules: Record<string, string> = {};
  for (const [source, target] of Object.entries(layout.rules ?? {})) {
    if (!isCustomGroupKey(target) || survivingKeys.has(target)) {
      rules[source] = target;
    }
  }
  const cardOrder = (layout.cardOrder ?? [])
    .filter((key) => !isCustomGroupKey(key) || survivingKeys.has(key))
    .slice(0, MAX_CARD_ORDER);

  // Enforce the per-item byte budget by shedding the oldest assignments.
  const capped: CustomGroupLayout = { groups, assignments, pinned, rules, cardOrder };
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

/** Prunes custom groups that neither assignments nor rules reference. */
function pruneEmptyGroups(layout: CustomGroupLayout): CustomGroupLayout {
  const referenced = new Set([
    ...Object.values(layout.assignments),
    ...Object.values(layout.rules ?? {}),
  ]);
  return {
    groups: layout.groups.filter((group) =>
      referenced.has(`${CUSTOM_GROUP_KEY_PREFIX}${group.id}`),
    ),
    assignments: layout.assignments,
    rules: layout.rules,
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
      rules: layout.rules,
      cardOrder: layout.cardOrder,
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
): Promise<{ ruleRemoved: boolean }> {
  try {
    if (!isStorableTabUrl(url) || targetKey.length === 0) {
      throw new ExtensionError(
        'CUSTOM_GROUP_ASSIGN_INVALID',
        'The tab URL or target group key is not assignable.',
      );
    }
    const layout = await getCustomGroupLayout();
    const naturalKey = getGroupIdentity(url)?.key;
    // Dropping the tab onto its own domain group: clear any override so the
    // assignment map stays free of redundant entries, and cancel an auto rule
    // for that domain — dragging back is the opt-out gesture. This branch must
    // run even when a legacy redundant assignment already equals the target,
    // or the rule-cancel gesture would be silently swallowed.
    if (naturalKey === targetKey) {
      const hadAssignment = layout.assignments[url] !== undefined;
      const hadRule = layout.rules?.[naturalKey] !== undefined;
      if (!hadAssignment && !hadRule) {
        return { ruleRemoved: false };
      }
      const cleared = {
        groups: layout.groups,
        assignments: { ...layout.assignments },
        pinned: layout.pinned,
        rules: layout.rules,
        cardOrder: layout.cardOrder,
      };
      delete cleared.assignments[url];
      delete cleared.rules?.[naturalKey];
      await writeLayout(pruneEmptyGroups(cleared));
      if (hadRule) {
        // The user explicitly opted out — reset the learning hints so the
        // suggestion needs three fresh drags before coming back.
        try {
          const stored: unknown = await chrome.storage.local.get(
            STORAGE_KEYS.assignmentHints,
          );
          const hints = isObject(stored) ? stored : {};
          const rawValue: unknown = hints[STORAGE_KEYS.assignmentHints];
          if (isObject(rawValue)) {
            const next = { ...rawValue };
            delete next[naturalKey];
            await chrome.storage.local.set({
              [STORAGE_KEYS.assignmentHints]: next,
            });
          }
        } catch {
          // Hint bookkeeping is cosmetic; never fail the opt-out.
        }
      }
      return { ruleRemoved: hadRule };
    }
    if (layout.assignments[url] === targetKey) {
      return { ruleRemoved: false };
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
      rules: layout.rules,
      cardOrder: layout.cardOrder,
    });
    await writeLayout(pruneEmptyGroups(next));
    return { ruleRemoved: false };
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
      rules: layout.rules,
      cardOrder: layout.cardOrder,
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
      rules: Object.fromEntries(
        Object.entries(layout.rules ?? {}).filter(
          ([, candidate]) => candidate !== targetKey,
        ),
      ),
      cardOrder: (layout.cardOrder ?? []).filter((key) => key !== targetKey),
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
      rules: layout.rules,
      cardOrder: layout.cardOrder,
    });
    return next;
  } catch (error: unknown) {
    throw normalizeError(error, 'CUSTOM_GROUP_PIN_FAILED');
  }
}

/** Persists the user-arranged dashboard card order. */
export async function setCardOrder(
  keys: readonly string[],
): Promise<readonly string[]> {
  try {
    const layout = await getCustomGroupLayout();
    const cardOrder = normalizeCardOrder([...keys]).slice(0, MAX_CARD_ORDER);
    await writeLayout({
      groups: layout.groups,
      assignments: layout.assignments,
      pinned: layout.pinned,
      rules: layout.rules,
      cardOrder,
    });
    return cardOrder;
  } catch (error: unknown) {
    throw normalizeError(error, 'CUSTOM_GROUP_ORDER_FAILED');
  }
}

/**
 * Persists the pinned-group order. Dragging two pinned cards past each other
 * must update the pin sequence itself — the card order never outranks it.
 */
export async function setPinnedOrder(
  keys: readonly string[],
): Promise<readonly string[]> {
  try {
    const layout = await getCustomGroupLayout();
    const current = layout.pinned ?? [];
    const kept = keys.filter((key) => current.includes(key));
    // Keep pinned keys the drag did not involve, appended in their old order.
    const next = normalizePinned([
      ...kept,
      ...current.filter((key) => !kept.includes(key)),
    ]);
    await writeLayout({
      groups: layout.groups,
      assignments: layout.assignments,
      pinned: next,
      rules: layout.rules,
      cardOrder: layout.cardOrder,
    });
    return next;
  } catch (error: unknown) {
    throw normalizeError(error, 'CUSTOM_GROUP_PIN_ORDER_FAILED');
  }
}

/**
 * Records one manual drag as a learning hint in local storage and reports
 * whether an auto rule should be suggested for this domain-to-group pair.
 */
export async function evaluateRuleSuggestion(
  sourceKey: string,
  targetKey: string,
): Promise<{ suggest: boolean }> {
  try {
    if (
      sourceKey.length === 0 ||
      sourceKey.length > MAX_URL_LENGTH ||
      targetKey.length === 0 ||
      targetKey === sourceKey
    ) {
      return { suggest: false };
    }
    const stored: unknown = await chrome.storage.local.get(
      STORAGE_KEYS.assignmentHints,
    );
    const hints = isObject(stored) ? stored : {};
    const rawValue: unknown = hints[STORAGE_KEYS.assignmentHints];
    const raw: Record<string, unknown> = isObject(rawValue)
      ? rawValue
      : {};
    const perSourceValue: unknown = raw[sourceKey];
    const perSource: Record<string, unknown> = isObject(perSourceValue)
      ? perSourceValue
      : {};
    const previous =
      typeof perSource[targetKey] === 'number' ? perSource[targetKey] : 0;
    const count = previous + 1;
    // The hint store grows with every manual drag: bound both dimensions so
    // years of use cannot bloat local storage (oldest entries drop first).
    const boundedEntries: [string, unknown][] = Object.entries(raw)
      .map(([source, targets]): [string, unknown] => [
        source,
        isObject(targets)
          ? Object.fromEntries(
              Object.entries(targets).slice(-MAX_HINT_TARGETS),
            )
          : targets,
      ])
      .slice(-MAX_HINT_SOURCES);
    const boundedRaw: Record<string, unknown> = Object.fromEntries(
      boundedEntries
    );
    await chrome.storage.local.set({
      [STORAGE_KEYS.assignmentHints]: {
        ...boundedRaw,
        [sourceKey]: {
          ...(isObject(boundedRaw[sourceKey]) ? boundedRaw[sourceKey] : {}),
          [targetKey]: count,
        },
      },
    });

    const layout = await getCustomGroupLayout();
    const existing = layout.rules?.[sourceKey];
    const suggest =
      count >= SUGGEST_RULE_THRESHOLD && existing === undefined;
    return { suggest };
  } catch (error: unknown) {
    throw normalizeError(error, 'CUSTOM_GROUP_HINT_FAILED');
  }
}

/** Creates or replaces the auto rule for one natural domain key. */
export async function createAutoAssignRule(
  sourceKey: string,
  targetKey: string,
): Promise<void> {
  try {
    if (
      sourceKey.length === 0 ||
      sourceKey.length > MAX_URL_LENGTH ||
      targetKey.length === 0 ||
      targetKey.length > MAX_URL_LENGTH ||
      targetKey === sourceKey
    ) {
      throw new ExtensionError(
        'CUSTOM_GROUP_RULE_INVALID',
        'The rule source or target is invalid.',
      );
    }
    const layout = await getCustomGroupLayout();
    if (isCustomGroupKey(targetKey)) {
      const groupId = targetKey.slice(CUSTOM_GROUP_KEY_PREFIX.length);
      if (!layout.groups.some((group) => group.id === groupId)) {
        throw new ExtensionError(
          'CUSTOM_GROUP_RULE_INVALID',
          'The rule target group no longer exists.',
        );
      }
    }
    const entries = Object.entries(layout.rules ?? {}).filter(
      ([source]) => source !== sourceKey,
    );
    // Evict the oldest rule when at capacity so suggesting keeps working.
    const capped = entries.slice(-(MAX_AUTO_RULES - 1));
    await writeLayout({
      groups: layout.groups,
      assignments: layout.assignments,
      pinned: layout.pinned,
      rules: { ...Object.fromEntries(capped), [sourceKey]: targetKey },
      cardOrder: layout.cardOrder,
    });
  } catch (error: unknown) {
    throw normalizeError(error, 'CUSTOM_GROUP_RULE_FAILED');
  }
}

export const customGroupService = {
  assignTabToGroup,
  createAutoAssignRule,
  createGroupWithTab,
  disbandCustomGroup,
  evaluateRuleSuggestion,
  getCustomGroupLayout,
  normalizeCustomGroupLayout,
  renameCustomGroup,
  setCardOrder,
  setPinnedOrder,
  toggleGroupPin,
};
