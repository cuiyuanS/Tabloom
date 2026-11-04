import { describe, expect, it } from 'vitest';

import { SYNC_TOTAL_BYTE_BUDGET } from '../constants';
import type { SavedTab } from './types';
import {
  getSavedTabStorageKey,
  hasSameSavedTabIds,
  isSavedTabStorageKey,
  isStaleSavedTab,
  normalizeSavedTab,
  normalizeSavedTabs,
  savedAgeDays,
} from './savedTabLogic';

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
    const byteLength = new TextEncoder().encode(
      JSON.stringify(normalized),
    ).byteLength;
    expect(byteLength).toBeLessThanOrEqual(SYNC_TOTAL_BYTE_BUDGET);
    expect(byteLength).toBeGreaterThan(7_500);
    expect(normalized.length).toBeGreaterThan(1);
  });

  it('keeps the newest duplicate and produces isolated record keys', () => {
    const old = savedTab('same', { savedAt: '2026-07-17T05:00:00.000Z' });
    const recent = savedTab('same', { savedAt: '2026-07-18T05:00:00.000Z' });

    expect(normalizeSavedTabs([old, recent])).toEqual([recent]);
    expect(getSavedTabStorageKey('record/1')).toBe(
      'smartTabGroups.savedTabs.v2.record%2F1',
    );
    expect(isSavedTabStorageKey('smartTabGroups.savedTabs.v2.record%2F1')).toBe(
      true,
    );
  });

  it('detects when a quota normalization drops a saved record', () => {
    const first = normalizeSavedTab(savedTab('first'));
    const second = normalizeSavedTab(savedTab('second'));
    expect(first).not.toBeNull();
    expect(second).not.toBeNull();
    if (!first || !second) return;

    expect(hasSameSavedTabIds([first, second], [second, first])).toBe(true);
    expect(hasSameSavedTabIds([first, second], [first])).toBe(false);
  });
});

describe('saved item freshness', () => {
  it('computes whole-day ages and staleness', () => {
    const now = Date.parse('2026-11-04T12:00:00.000Z');
    const fresh = '2026-11-03T00:00:00.000Z';
    const old = '2026-10-01T00:00:00.000Z';

    expect(savedAgeDays(fresh, now)).toBe(1);
    expect(savedAgeDays(old, now)).toBe(34);
    expect(isStaleSavedTab({ savedAt: fresh } as SavedTab, now)).toBe(false);
    expect(isStaleSavedTab({ savedAt: old } as SavedTab, now)).toBe(true);
    expect(savedAgeDays('not-a-date', now)).toBe(0);
  });
});
