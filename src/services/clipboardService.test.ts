import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { STORAGE_KEYS } from '../constants';
import type { ClipboardRecord, ClipboardRecordInput } from '../types';
import {
  addClipboardRecord,
  deleteClipboardRecord,
  getClipboardHistory,
  getRestorableClipboardHistory,
  openClipboardSource,
  restoreClipboardRecord,
  toggleClipboardPin,
  updateClipboardNote,
} from './clipboardService';

const SOURCE_URL = 'https://example.com/article';

function input(
  overrides: Partial<ClipboardRecordInput> = {},
): ClipboardRecordInput {
  return {
    text: 'A useful sentence.',
    color: 'yellow',
    pageTitle: 'Example article',
    url: SOURCE_URL,
    ...overrides,
  };
}

function record(overrides: Partial<ClipboardRecord> = {}): ClipboardRecord {
  return {
    id: 'record-1',
    text: 'A useful sentence.',
    color: 'yellow',
    pageTitle: 'Example article',
    url: SOURCE_URL,
    isPinned: false,
    createdAt: 100,
    ...overrides,
  };
}

describe('clipboard service', () => {
  const storage: Record<string, unknown> = {};
  const get = vi.fn(() => ({ ...storage }));
  const set = vi.fn((values: Record<string, unknown>) => {
    Object.assign(storage, values);
  });
  const query = vi.fn(() => Promise.resolve([] as chrome.tabs.Tab[]));
  const updateTab = vi.fn(() => Promise.resolve({} as chrome.tabs.Tab));
  const updateWindow = vi.fn(() =>
    Promise.resolve({} as chrome.windows.Window),
  );
  const createTab = vi.fn(() => Promise.resolve({} as chrome.tabs.Tab));

  beforeEach(() => {
    for (const key of Object.keys(storage)) delete storage[key];
    vi.clearAllMocks();
    vi.stubGlobal('chrome', {
      storage: { local: { get, set } },
      tabs: { query, update: updateTab, create: createTab },
      windows: { update: updateWindow },
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('adds a record and caps local history at 500 newest items', async () => {
    storage[STORAGE_KEYS.clipboardHistory] = Array.from(
      { length: 500 },
      (_, index) => record({ id: String(index), createdAt: index }),
    );

    const added = await addClipboardRecord(input(), 1000, 'new-record');
    const history = await getClipboardHistory();

    expect(added.id).toBe('new-record');
    expect(history).toHaveLength(500);
    expect(history[0]?.id).toBe('new-record');
    expect(history.some(({ id }) => id === '0')).toBe(false);
  });

  it('ignores malformed storage data when reading history', async () => {
    storage[STORAGE_KEYS.clipboardHistory] = [
      { broken: true },
      record({ id: 'valid' }),
    ];

    await expect(getClipboardHistory()).resolves.toEqual([
      record({ id: 'valid' }),
    ]);
  });

  it('returns only the newest 50 anchored records for an exact URL', async () => {
    const anchor = {
      xpath: '/html[1]/body[1]/p[1]',
      exact: 'A useful sentence.',
      prefix: '',
      suffix: '',
    };
    storage[STORAGE_KEYS.clipboardHistory] = [
      ...Array.from({ length: 60 }, (_, index) =>
        record({
          id: `target-${index}`,
          createdAt: index,
          highlightAnchor: anchor,
        }),
      ),
      record({
        id: 'other-url',
        url: `${SOURCE_URL}?other=true`,
        highlightAnchor: anchor,
      }),
      record({ id: 'no-anchor' }),
    ];

    const restorable = await getRestorableClipboardHistory(SOURCE_URL);

    expect(restorable).toHaveLength(50);
    expect(restorable[0]?.id).toBe('target-10');
    expect(restorable.at(-1)?.id).toBe('target-59');
  });

  it('deletes and restores a record without duplicating its id', async () => {
    storage[STORAGE_KEYS.clipboardHistory] = [
      record({ id: 'keep', createdAt: 200 }),
      record({ id: 'restore', createdAt: 100 }),
    ];

    await deleteClipboardRecord('restore');
    expect((await getClipboardHistory()).map(({ id }) => id)).toEqual(['keep']);

    await restoreClipboardRecord(record({ id: 'restore', createdAt: 100 }));
    await restoreClipboardRecord(record({ id: 'restore', createdAt: 100 }));
    expect((await getClipboardHistory()).map(({ id }) => id)).toEqual([
      'keep',
      'restore',
    ]);
  });

  it('strips unknown fields when restoring a record', async () => {
    const restored = {
      ...record({ id: 'canonical' }),
      injected: 'must not persist',
    } as ClipboardRecord;

    await restoreClipboardRecord(restored);

    expect((await getClipboardHistory())[0]).not.toHaveProperty('injected');
  });

  it('focuses an existing exact URL before creating a tab', async () => {
    query.mockResolvedValue([
      { id: 8, windowId: 2, url: SOURCE_URL },
      { id: 9, windowId: 3, url: `${SOURCE_URL}?other=true` },
    ] as chrome.tabs.Tab[]);

    await openClipboardSource(SOURCE_URL);

    expect(query).toHaveBeenCalledWith({});
    expect(updateTab).toHaveBeenCalledWith(8, { active: true });
    expect(updateWindow).toHaveBeenCalledWith(2, { focused: true });
    expect(createTab).not.toHaveBeenCalled();
  });

  it('focuses a same-page tab reached via a different query string instead of opening a duplicate', async () => {
    query.mockResolvedValue([
      { id: 9, windowId: 3, url: `${SOURCE_URL}?other=true` },
    ] as chrome.tabs.Tab[]);

    await openClipboardSource(SOURCE_URL);

    expect(updateTab).toHaveBeenCalledWith(9, { active: true });
    expect(updateWindow).toHaveBeenCalledWith(3, { focused: true });
    expect(createTab).not.toHaveBeenCalled();
  });

  it('focuses exact source URLs containing query and hash characters', async () => {
    const source = `${SOURCE_URL}?next=one&value=two#section`;
    query.mockResolvedValue([
      { id: 12, windowId: 4, url: source },
    ] as chrome.tabs.Tab[]);

    await openClipboardSource(source);

    expect(query).toHaveBeenCalledWith({});
    expect(updateTab).toHaveBeenCalledWith(12, { active: true });
    expect(createTab).not.toHaveBeenCalled();
  });

  it('evicts the oldest pinned record when pinning a sixth item', async () => {
    const prior = Array.from({ length: 6 }, (_, index) =>
      record({
        id: String(index),
        createdAt: index + 1,
        isPinned: index < 5,
      }),
    );
    storage[STORAGE_KEYS.clipboardHistory] = prior;
    const oldestPinned = prior[0];

    const history = await toggleClipboardPin('5');

    expect(history.filter(({ isPinned }) => isPinned)).toHaveLength(5);
    expect(history.find(({ id }) => id === '0')?.isPinned).toBe(false);
    expect(history.find(({ id }) => id === '5')?.isPinned).toBe(true);
    // Eviction must copy the row; mutating the prior history object would
    // corrupt any caller still holding the pre-toggle snapshot.
    expect(oldestPinned?.isPinned).toBe(true);
  });

  it('updates and clears a note without changing highlight anchors', async () => {
    const highlightAnchor = {
      xpath: '/html[1]/body[1]/p[1]',
      exact: 'A useful sentence.',
      prefix: '',
      suffix: '',
    };
    storage[STORAGE_KEYS.clipboardHistory] = [
      record({ id: 'note', highlightAnchor }),
    ];

    const updated = await updateClipboardNote('note', '  Remember this  ');
    expect(updated[0]).toMatchObject({
      note: 'Remember this',
      highlightAnchor,
    });

    const cleared = await updateClipboardNote('note', '   ');
    expect(cleared[0]?.note).toBeUndefined();
  });
});
