import { SYNC_ITEM_BYTE_BUDGET } from '../constants';
import type { SavedTab } from './types';

export const SAVED_TAB_LIMIT = 50;
export const SAVED_TAB_ID_LIMIT = 128;
export const SAVED_TAB_TITLE_LIMIT = 500;
export const SAVED_TAB_URL_LIMIT = 2048;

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
  const seen = new Set<string>();
  const normalized: SavedTab[] = [];
  for (const candidate of value) {
    const tab = normalizeSavedTab(candidate);
    if (!tab || seen.has(tab.id)) continue;
    const next = [...normalized, tab];
    if (serializedByteLength(next) > SYNC_ITEM_BYTE_BUDGET) continue;
    normalized.push(tab);
    seen.add(tab.id);
    if (normalized.length >= SAVED_TAB_LIMIT) break;
  }
  return normalized;
}

/** Validates a URL before opening a synchronized saved item. */
export function isSupportedSavedTabUrl(value: string): boolean {
  return isSupportedSavedUrl(value);
}
