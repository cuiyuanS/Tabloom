import { SAVED_STALE_DAYS, SYNC_TOTAL_BYTE_BUDGET } from '../constants';
import type { SavedTab } from './types';

export const SAVED_TAB_LIMIT = 50;
export const SAVED_TAB_ID_LIMIT = 128;
export const SAVED_TAB_TITLE_LIMIT = 500;
export const SAVED_TAB_URL_LIMIT = 2048;
export const LEGACY_SAVED_TAB_STORAGE_KEY = 'smartTabGroups.savedTabs.v1';
export const SAVED_TAB_RECORD_PREFIX = 'smartTabGroups.savedTabs.v2.';
/** Whole days after which a queue item counts as stale ("read it or drop it"). */
export const SAVED_STALE_THRESHOLD_DAYS = SAVED_STALE_DAYS;
/** Ages at or above this many days get a visible badge. */
export const SAVED_AGE_BADGE_DAYS = 7;
const DAY_MS = 86_400_000;

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function normalizeDate(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const timestamp = Date.parse(value);
  return Number.isFinite(timestamp) ? new Date(timestamp).toISOString() : null;
}

function isSupportedSavedUrl(value: string): boolean {
  if (value.length === 0 || value.length > SAVED_TAB_URL_LIMIT) return false;
  try {
    const protocol = new URL(value).protocol;
    return (
      protocol === 'http:' || protocol === 'https:' || protocol === 'file:'
    );
  } catch {
    return false;
  }
}

function serializedByteLength(value: unknown): number {
  return new TextEncoder().encode(JSON.stringify(value)).byteLength;
}

/** Rebuilds one untrusted synchronized item from known, bounded fields. */
export function normalizeSavedTab(value: unknown): SavedTab | null {
  if (!isObject(value)) return null;
  const id = typeof value.id === 'string' ? value.id.trim() : '';
  const title = typeof value.title === 'string' ? value.title.trim() : '';
  const url = typeof value.url === 'string' ? value.url : '';
  const savedAt = normalizeDate(value.savedAt);
  const completed = value.completed === true;
  const completedAt = normalizeDate(value.completedAt);
  if (
    id.length === 0 ||
    id.length > SAVED_TAB_ID_LIMIT ||
    title.length === 0 ||
    title.length > SAVED_TAB_TITLE_LIMIT ||
    !isSupportedSavedUrl(url) ||
    savedAt === null ||
    (completed && completedAt === null)
  ) {
    return null;
  }
  return {
    id,
    title,
    url,
    savedAt,
    completedAt: completed ? completedAt : null,
    completed,
  };
}

/** Canonicalizes, deduplicates, caps, and byte-bounds synchronized saved tabs. */
export function normalizeSavedTabs(value: unknown): SavedTab[] {
  if (!Array.isArray(value)) return [];
  const byId = new Map<string, SavedTab>();
  for (const candidate of value) {
    const tab = normalizeSavedTab(candidate);
    if (!tab) continue;
    const existing = byId.get(tab.id);
    if (!existing || Date.parse(tab.savedAt) > Date.parse(existing.savedAt)) {
      byId.set(tab.id, tab);
    }
  }
  const normalized: SavedTab[] = [];
  const candidates = [...byId.values()].sort(
    (left, right) => Date.parse(right.savedAt) - Date.parse(left.savedAt),
  );
  for (const tab of candidates) {
    const next = [...normalized, tab];
    if (serializedByteLength(next) > SYNC_TOTAL_BYTE_BUDGET) continue;
    normalized.push(tab);
    if (normalized.length >= SAVED_TAB_LIMIT) break;
  }
  return normalized;
}

/** Returns the synchronized storage key owned by one saved record. */
export function getSavedTabStorageKey(id: string): string {
  return `${SAVED_TAB_RECORD_PREFIX}${encodeURIComponent(id)}`;
}

/** Identifies per-record saved-tab keys in synchronized storage changes. */
export function isSavedTabStorageKey(key: string): boolean {
  return key.startsWith(SAVED_TAB_RECORD_PREFIX);
}

/** Checks that normalization preserved every saved record identity. */
export function hasSameSavedTabIds(
  before: readonly SavedTab[],
  after: readonly SavedTab[],
): boolean {
  if (before.length !== after.length) return false;
  const afterIds = new Set(after.map(({ id }) => id));
  return before.every(({ id }) => afterIds.has(id));
}

/** Validates a URL before opening a synchronized saved item. */
export function isSupportedSavedTabUrl(value: string): boolean {
  return isSupportedSavedUrl(value);
}

/** Returns whole days since a saved item was stored (never negative). */
export function savedAgeDays(savedAt: string, now: number = Date.now()): number {
  const timestamp = Date.parse(savedAt);
  if (!Number.isFinite(timestamp)) return 0;
  return Math.max(0, Math.floor((now - timestamp) / DAY_MS));
}

/** Returns whether a queue item has overstayed its welcome. */
export function isStaleSavedTab(
  tab: SavedTab,
  now: number = Date.now(),
): boolean {
  return savedAgeDays(tab.savedAt, now) >= SAVED_STALE_THRESHOLD_DAYS;
}
