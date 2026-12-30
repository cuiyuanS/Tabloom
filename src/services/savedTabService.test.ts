import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { getSavedTabStorageKey } from '../newtab/savedTabLogic';
import {
  addSavedTab,
  getSavedTabs,
  removeSavedTabs,
  SAVED_TABS_KEY,
  updateSavedTabsCompleted,
} from './savedTabService';

const savedAt = '2026-07-18T05:00:00.000Z';

describe('saved tab synchronized storage', () => {
  const storage: Record<string, unknown> = {};
  let setStorage: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    for (const key of Object.keys(storage)) delete storage[key];
    setStorage = vi.fn((values: Record<string, unknown>) => {
      Object.assign(storage, values);
      return Promise.resolve();
    });
    vi.stubGlobal('crypto', { randomUUID: vi.fn(() => 'new-record') });
    vi.stubGlobal('chrome', {
      storage: {
        sync: {
          get: vi.fn(() => ({ ...storage })),
          set: setStorage,
          remove: vi.fn((keys: string | string[]) => {
            for (const key of Array.isArray(keys) ? keys : [keys]) {
              delete storage[key];
            }
            return Promise.resolve();
          }),
        },
      },
    });
  });

  afterEach(() => vi.unstubAllGlobals());

  it('reads legacy records without mutating storage', async () => {
    storage[SAVED_TABS_KEY] = [record('legacy')];

    await expect(getSavedTabs()).resolves.toEqual([record('legacy')]);
    expect(storage[SAVED_TABS_KEY]).toBeDefined();
    expect(setStorage).not.toHaveBeenCalled();
  });

  it('migrates legacy records to isolated keys on the next mutation', async () => {
    storage[SAVED_TABS_KEY] = [record('legacy')];

    await addSavedTab({ title: 'New record', url: 'https://example.com/new' });

    expect(storage[SAVED_TABS_KEY]).toBeUndefined();
    expect(storage[getSavedTabStorageKey('legacy')]).toEqual(record('legacy'));
    expect(storage[getSavedTabStorageKey('new-record')]).toMatchObject({
      id: 'new-record',
      title: 'New record',
      url: 'https://example.com/new',
    });
  });

  it('does not delete existing per-record keys when the collection exceeds one item budget', async () => {
    const existing = Array.from({ length: 4 }, (_, index) =>
      longRecord(`record-${index}`),
    );
    for (const item of existing) {
      storage[getSavedTabStorageKey(item.id)] = item;
    }

    await addSavedTab({ title: 'New record', url: 'https://example.com/new' });

    for (const item of existing) {
      expect(storage[getSavedTabStorageKey(item.id)]).toEqual(item);
    }
  });

  it('archives and deletes several saved items in single operations', async () => {
    storage[getSavedTabStorageKey('first')] = record('first');
    storage[getSavedTabStorageKey('second')] = record('second');
    storage[getSavedTabStorageKey('third')] = record('third');

    const archived = await updateSavedTabsCompleted(['first', 'second'], true);
    expect(archived.filter((item) => item.completed).map((item) => item.id))
      .toEqual(['first', 'second']);
    expect(storage[getSavedTabStorageKey('first')]).toMatchObject({
      completed: true,
    });
    expect(storage[getSavedTabStorageKey('third')]).toMatchObject({
      completed: false,
    });
    expect(setStorage).toHaveBeenCalledTimes(1);

    const remaining = await removeSavedTabs(['first', 'third']);
    expect(remaining.map((item) => item.id)).toEqual(['second']);
    expect(storage[getSavedTabStorageKey('first')]).toBeUndefined();
    expect(storage[getSavedTabStorageKey('third')]).toBeUndefined();
    expect(storage[getSavedTabStorageKey('second')]).toBeDefined();
  });
});

function record(id: string) {
  return {
    id,
    title: `Saved ${id}`,
    url: `https://example.com/${id}`,
    savedAt,
    completedAt: null,
    completed: false,
  };
}

function longRecord(id: string) {
  return {
    ...record(id),
    title: '阅读'.repeat(200),
    url: `https://example.com/${'a'.repeat(1500)}${id}`,
  };
}
