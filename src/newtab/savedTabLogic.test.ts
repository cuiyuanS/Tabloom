import { describe, expect, it } from 'vitest';

import { SYNC_ITEM_BYTE_BUDGET } from '../constants';
import { normalizeSavedTab, normalizeSavedTabs } from './savedTabLogic';

function savedTab(id: string, overrides: Record<string, unknown> = {}) {
  return {
    id,
    title: `Saved ${id}`,
    url: `https://example.com/${id}`,
    savedAt: '2026-07-18T05:00:00.000Z',
    completedAt: null,
    completed: false,
    ...overrides,
  };
}

describe('saved tab normalization', () => {
  it('rejects unsafe URLs and invalid dates', () => {
    expect(
      normalizeSavedTab(savedTab('unsafe', { url: 'javascript:alert(1)' })),
    ).toBeNull();
    expect(
      normalizeSavedTab(savedTab('bad-date', { savedAt: 'not-a-date' })),
    ).toBeNull();
    expect(
      normalizeSavedTab(
        savedTab('bad-completed', { completed: true, completedAt: null }),
      ),
    ).toBeNull();
  });

  it('supports local files and strips unknown fields', () => {
    expect(
      normalizeSavedTab(
        savedTab('file', {
          url: 'file:///Users/example/notes.txt',
          injected: 'removed',
        }),
      ),
    ).toEqual({
      id: 'file',
      title: 'Saved file',
      url: 'file:///Users/example/notes.txt',
      savedAt: '2026-07-18T05:00:00.000Z',
      completedAt: null,
      completed: false,
    });
  });

  it('deduplicates and keeps multi-byte data within the sync item budget', () => {
    const records = Array.from({ length: 50 }, (_, index) =>
      savedTab(String(index), {
        title: '阅读'.repeat(200),
        url: `https://example.com/${'a'.repeat(1500)}${index}`,
      }),
    );
    const normalized = normalizeSavedTabs([records[0], ...records]);

    expect(new Set(normalized.map(({ id }) => id)).size).toBe(
      normalized.length,
    );
    expect(
      new TextEncoder().encode(JSON.stringify(normalized)).byteLength,
    ).toBeLessThanOrEqual(SYNC_ITEM_BYTE_BUDGET);
    expect(normalized.length).toBeLessThan(50);
  });
});
