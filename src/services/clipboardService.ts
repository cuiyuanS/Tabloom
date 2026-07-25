import {
  createClipboardRecord,
  isClipboardRecord,
  normalizeClipboardRecords,
} from '../clipboard/clipboardLogic';
import {
  CLIPBOARD_NOTE_LIMIT,
  CLIPBOARD_URL_LIMIT,
  MAX_PINNED_CLIPBOARD_RECORDS,
  STORAGE_KEYS,
} from '../constants';
import type { ClipboardRecord, ClipboardRecordInput } from '../types';
import { ExtensionError } from '../types';
import { normalizeError } from '../utils/error';

async function saveClipboardHistory(
  records: readonly ClipboardRecord[],
): Promise<ClipboardRecord[]> {
  const normalized = normalizeClipboardRecords([...records]);
  await chrome.storage.local.set({
    [STORAGE_KEYS.clipboardHistory]: normalized,
  });
  return normalized;
}

/** Compares two URLs by their base page identity: same origin and pathname,
 *  ignoring query string, hash, and trailing slash differences. */
function isSamePageSource(tabUrl: string | undefined, target: string): boolean {
  if (!tabUrl) return false;
  try {
    const tab = new URL(tabUrl);
    const source = new URL(target);
    const base = (value: URL): string =>
      `${value.origin}${value.pathname.replace(/\/+$/, '')}`;
    return base(tab) === base(source);
  } catch {
    return false;
  }
}

/** Reads valid local clipboard history in newest-first order. */
export async function getClipboardHistory(): Promise<ClipboardRecord[]> {
  try {
    const stored = await chrome.storage.local.get(
      STORAGE_KEYS.clipboardHistory,
    );
    return normalizeClipboardRecords(stored[STORAGE_KEYS.clipboardHistory]);
  } catch (error: unknown) {
    throw normalizeError(error, 'CLIPBOARD_HISTORY_READ_FAILED');
  }
}

/** Reads at most 50 anchored records for one exact page URL. */
export async function getRestorableClipboardHistory(
  url: string,
): Promise<ClipboardRecord[]> {
  if (url.length > CLIPBOARD_URL_LIMIT) return [];
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return [];
  } catch {
    return [];
  }
  return (await getClipboardHistory())
    .filter((record) => record.url === url && record.highlightAnchor)
    .sort((left, right) => left.createdAt - right.createdAt)
    .slice(-50);
}

/** Validates and appends a page selection to local clipboard history. */
export async function addClipboardRecord(
  input: ClipboardRecordInput,
  createdAt = Date.now(),
  id?: string,
): Promise<ClipboardRecord> {
  const record = createClipboardRecord(input, createdAt, id);
  if (!record) {
    throw new ExtensionError(
      'INVALID_CLIPBOARD_RECORD',
      'The selected text could not be saved.',
    );
  }

  try {
    const current = await getClipboardHistory();
    const saved = await saveClipboardHistory([record, ...current]);
    // normalizeClipboardRecords can silently drop the just-added record when it
    // does not fit the byte budget. Fail loudly instead of reporting a false
    // success so callers (and the page highlight) do not point at a record that
    // was never persisted.
    if (!saved.some((entry) => entry.id === record.id)) {
      throw new ExtensionError(
        'CLIPBOARD_RECORD_TOO_LARGE',
        'The selection is too large to store.',
      );
    }
    return record;
  } catch (error: unknown) {
    throw normalizeError(error, 'CLIPBOARD_HISTORY_WRITE_FAILED');
  }
}

/** Removes one clipboard record by its stable identifier. */
export async function deleteClipboardRecord(id: string): Promise<void> {
  if (id.trim().length === 0) {
    throw new ExtensionError(
      'INVALID_CLIPBOARD_RECORD_ID',
      'The clipboard record identifier is invalid.',
    );
  }

  try {
    const current = await getClipboardHistory();
    await saveClipboardHistory(current.filter((record) => record.id !== id));
  } catch (error: unknown) {
    throw normalizeError(error, 'CLIPBOARD_HISTORY_WRITE_FAILED');
  }
}

/** Restores a deleted clipboard record while preventing duplicate IDs. */
export async function restoreClipboardRecord(
  record: ClipboardRecord,
): Promise<void> {
  if (!isClipboardRecord(record)) {
    throw new ExtensionError(
      'INVALID_CLIPBOARD_RECORD',
      'The clipboard record could not be restored.',
    );
  }

  try {
    const current = await getClipboardHistory();
    const saved = await saveClipboardHistory([
      record,
      ...current.filter(({ id }) => id !== record.id),
    ]);
    if (!saved.some((entry) => entry.id === record.id)) {
      throw new ExtensionError(
        'CLIPBOARD_RECORD_TOO_LARGE',
        'The clipboard record is too large to restore.',
      );
    }
  } catch (error: unknown) {
    throw normalizeError(error, 'CLIPBOARD_HISTORY_WRITE_FAILED');
  }
}

/** Toggles one record's pinned state and evicts the oldest pin at the cap. */
export async function toggleClipboardPin(
  id: string,
): Promise<ClipboardRecord[]> {
  try {
    const current = await getClipboardHistory();
    const target = current.find((record) => record.id === id);
    if (!target) return current;
    const willPin = !target.isPinned;
    const next = current.map((record) =>
      record.id === id ? { ...record, isPinned: !record.isPinned } : record,
    );
    // Only pinning can push us over the cap; unpinning always reduces the count.
    if (willPin) {
      const pinned = next
        .filter((record) => record.isPinned)
        .sort((left, right) => left.createdAt - right.createdAt);
      if (pinned.length > MAX_PINNED_CLIPBOARD_RECORDS) {
        // Never evict the record the user just pinned, even if it happens to be
        // the oldest pin; drop the oldest *other* pin instead. Copy the row so
        // we never mutate objects still referenced by the prior history array.
        const evicted = pinned.find((record) => record.id !== id) ?? pinned[0];
        if (evicted) {
          return saveClipboardHistory(
            next.map((record) =>
              record.id === evicted.id
                ? { ...record, isPinned: false }
                : record,
            ),
          );
        }
      }
    }
    return saveClipboardHistory(next);
  } catch (error: unknown) {
    throw normalizeError(error, 'CLIPBOARD_HISTORY_WRITE_FAILED');
  }
}

/** Updates or clears one record's local note. */
export async function updateClipboardNote(
  id: string,
  note: string,
): Promise<ClipboardRecord[]> {
  const normalizedNote = note.trim();
  if (id.trim().length === 0 || normalizedNote.length > CLIPBOARD_NOTE_LIMIT) {
    throw new ExtensionError(
      'INVALID_CLIPBOARD_NOTE',
      'The clipboard note is invalid.',
    );
  }
  try {
    const current = await getClipboardHistory();
    return saveClipboardHistory(
      current.map((record) => {
        if (record.id !== id) return record;
        if (!normalizedNote) {
          const withoutNote = { ...record };
          delete withoutNote.note;
          return withoutNote;
        }
        return { ...record, note: normalizedNote };
      }),
    );
  } catch (error: unknown) {
    throw normalizeError(error, 'CLIPBOARD_HISTORY_WRITE_FAILED');
  }
}

/** Focuses an exact source URL if open, otherwise creates a new tab. */
export async function openClipboardSource(url: string): Promise<void> {
  if (url.length > CLIPBOARD_URL_LIMIT) {
    throw new ExtensionError(
      'INVALID_CLIPBOARD_SOURCE',
      'The source page URL is invalid.',
    );
  }
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    throw new ExtensionError(
      'INVALID_CLIPBOARD_SOURCE',
      'The source page URL is invalid.',
    );
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new ExtensionError(
      'INVALID_CLIPBOARD_SOURCE',
      'The source page URL is invalid.',
    );
  }

  try {
    const tabs = await chrome.tabs.query({});
    // Prefer an exact URL match, then fall back to the same page reached via a
    // different query string, hash, or trailing slash.
    const exact = tabs.find(
      (tab) => tab.url === url && tab.id !== undefined,
    );
    const existing =
      exact ??
      tabs.find(
        (tab) => tab.id !== undefined && isSamePageSource(tab.url, url),
      );
    if (existing?.id !== undefined) {
      await chrome.tabs.update(existing.id, { active: true });
      await chrome.windows.update(existing.windowId, { focused: true });
      return;
    }
    await chrome.tabs.create({ url });
  } catch (error: unknown) {
    throw normalizeError(error, 'CLIPBOARD_SOURCE_OPEN_FAILED');
  }
}

export const clipboardService = {
  getClipboardHistory,
  getRestorableClipboardHistory,
  addClipboardRecord,
  deleteClipboardRecord,
  restoreClipboardRecord,
  toggleClipboardPin,
  updateClipboardNote,
  openClipboardSource,
};
