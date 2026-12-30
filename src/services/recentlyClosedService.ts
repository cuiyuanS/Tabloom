import {
  MAX_RECENTLY_CLOSED,
  MAX_RECENTLY_CLOSED_TABS,
  MAX_URL_LENGTH,
  SESSION_NAME_LIMIT,
  SESSION_TAB_TITLE_LIMIT,
  STORAGE_KEYS,
} from '../constants';
import type {
  RecentlyClosedEntry,
  RecentlyClosedKind,
  RecentlyClosedTab,
} from '../types';
import { normalizeError } from '../utils/error';

const KINDS: ReadonlySet<string> = new Set<RecentlyClosedKind>([
  'tab',
  'group',
  'duplicates',
]);

function isRestorableUrl(value: string): boolean {
  if (value.length === 0 || value.length > MAX_URL_LENGTH) return false;
  try {
    const url = new URL(value);
    return (
      url.protocol === 'http:' ||
      url.protocol === 'https:' ||
      url.protocol === 'file:'
    );
  } catch {
    return false;
  }
}

function normalizeTab(value: unknown): RecentlyClosedTab | null {
  if (typeof value !== 'object' || value === null) return null;
  const tab = value as Partial<RecentlyClosedTab>;
  if (
    typeof tab.url !== 'string' ||
    !isRestorableUrl(tab.url) ||
    typeof tab.title !== 'string' ||
    typeof tab.windowId !== 'number' ||
    !Number.isInteger(tab.windowId)
  ) {
    return null;
  }
  return {
    title: (
      tab.title.trim() ||
      tab.url.slice(0, SESSION_TAB_TITLE_LIMIT)
    ).slice(0, SESSION_TAB_TITLE_LIMIT),
    url: tab.url,
    windowId: tab.windowId,
  };
}

/** Validates persisted recently closed entries honored newest-first. */
export function normalizeRecentlyClosedEntries(
  value: unknown,
): RecentlyClosedEntry[] {
  if (!Array.isArray(value)) return [];
  const parsed: RecentlyClosedEntry[] = [];

  for (const candidate of value) {
    if (typeof candidate !== 'object' || candidate === null) continue;
    const entry = candidate as Partial<RecentlyClosedEntry>;
    if (
      typeof entry.id !== 'string' ||
      entry.id.length === 0 ||
      typeof entry.kind !== 'string' ||
      !KINDS.has(entry.kind) ||
      typeof entry.label !== 'string' ||
      typeof entry.closedAt !== 'number' ||
      !Number.isFinite(entry.closedAt) ||
      entry.closedAt < 0 ||
      !Array.isArray(entry.tabs)
    ) {
      continue;
    }
    const tabs: RecentlyClosedTab[] = [];
    for (const tabCandidate of entry.tabs) {
      if (tabs.length >= MAX_RECENTLY_CLOSED_TABS) break;
      const tab = normalizeTab(tabCandidate);
      if (tab !== null && !tabs.some((item) => item.url === tab.url)) {
        tabs.push(tab);
      }
    }
    if (tabs.length === 0) continue;
    parsed.push({
      id: entry.id,
      kind: entry.kind,
      label:
        entry.label.trim().slice(0, SESSION_NAME_LIMIT) || tabs[0]!.title,
      tabs,
      closedAt: entry.closedAt,
    });
  }

  parsed.sort((left, right) => right.closedAt - left.closedAt);
  const seenIds = new Set<string>();
  const entries: RecentlyClosedEntry[] = [];
  let tabBudget = MAX_RECENTLY_CLOSED_TABS;
  for (const entry of parsed) {
    if (entries.length >= MAX_RECENTLY_CLOSED || tabBudget <= 0) break;
    if (seenIds.has(entry.id)) continue;
    const tabs = entry.tabs.slice(0, tabBudget);
    if (tabs.length === 0) continue;
    seenIds.add(entry.id);
    tabBudget -= tabs.length;
    entries.push({ ...entry, tabs });
  }
  return entries;
}

/** Loads persisted recently closed tabs and groups. */
export async function getRecentlyClosedEntries(): Promise<
  RecentlyClosedEntry[]
> {
  try {
    const stored = await chrome.storage.local.get(
      STORAGE_KEYS.recentlyClosed,
    );
    return normalizeRecentlyClosedEntries(
      stored[STORAGE_KEYS.recentlyClosed],
    );
  } catch (error: unknown) {
    throw normalizeError(error, 'RECENTLY_CLOSED_LOAD_FAILED');
  }
}

/** Records a close operation, keeping the newest entries capped. */
export async function recordRecentlyClosedEntry(input: {
  kind: RecentlyClosedKind;
  label: string;
  tabs: readonly RecentlyClosedTab[];
}): Promise<RecentlyClosedEntry | null> {
  const tabs = input.tabs.flatMap((tab) => {
    const normalized = normalizeTab(tab);
    return normalized === null ? [] : [normalized];
  });
  const uniqueTabs = tabs.filter(
    (tab, index) =>
      tabs.findIndex((candidate) => candidate.url === tab.url) === index,
  );
  if (uniqueTabs.length === 0) return null;

  const entry: RecentlyClosedEntry = {
    id: crypto.randomUUID(),
    kind: input.kind,
    label:
      input.label.trim().slice(0, SESSION_NAME_LIMIT) ||
      uniqueTabs[0]!.title,
    tabs: uniqueTabs.slice(0, MAX_RECENTLY_CLOSED_TABS),
    closedAt: Date.now(),
  };

  try {
    const existing = await getRecentlyClosedEntries();
    const next = normalizeRecentlyClosedEntries([entry, ...existing]);
    await chrome.storage.local.set({ [STORAGE_KEYS.recentlyClosed]: next });
    return entry;
  } catch (error: unknown) {
    throw normalizeError(error, 'RECENTLY_CLOSED_SAVE_FAILED');
  }
}

/** Removes one recently closed entry. */
export async function removeRecentlyClosedEntry(id: string): Promise<void> {
  try {
    const existing = await getRecentlyClosedEntries();
    const next = existing.filter((entry) => entry.id !== id);
    await chrome.storage.local.set({ [STORAGE_KEYS.recentlyClosed]: next });
  } catch (error: unknown) {
    throw normalizeError(error, 'RECENTLY_CLOSED_DELETE_FAILED');
  }
}

/** Clears the whole recently closed list. */
export async function clearRecentlyClosedEntries(): Promise<void> {
  try {
    await chrome.storage.local.set({ [STORAGE_KEYS.recentlyClosed]: [] });
  } catch (error: unknown) {
    throw normalizeError(error, 'RECENTLY_CLOSED_CLEAR_FAILED');
  }
}