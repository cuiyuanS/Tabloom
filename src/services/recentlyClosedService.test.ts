import { describe, expect, it } from 'vitest';

import { MAX_RECENTLY_CLOSED } from '../constants';
import { normalizeRecentlyClosedEntries } from './recentlyClosedService';

describe('recently closed normalization', () => {
  it('keeps valid restorable tabs and drops malformed entries', () => {
    const entries = normalizeRecentlyClosedEntries([
      {
        id: 'group-1',
        kind: 'group',
        label: '  Work  ',
        closedAt: 200,
        tabs: [
          {
            title: 'GitHub',
            url: 'https://github.com/',
            windowId: 1,
          },
          { title: 'Bad', url: 'javascript:alert(1)', windowId: 1 },
          { title: 'GitHub duplicate', url: 'https://github.com/', windowId: 2 },
        ],
      },
      { id: 'broken', kind: 'unknown', label: 'x', closedAt: 1, tabs: [] },
      {
        id: 'tab-1',
        kind: 'tab',
        label: '',
        closedAt: 100,
        tabs: [{ title: 'Docs', url: 'https://example.com/a', windowId: 3 }],
      },
    ]);

    expect(entries.map((entry) => entry.id)).toEqual(['group-1', 'tab-1']);
    expect(entries[0]).toMatchObject({
      kind: 'group',
      label: 'Work',
      closedAt: 200,
      tabs: [{ title: 'GitHub', url: 'https://github.com/', windowId: 1 }],
    });
    expect(entries[1]?.label).toBe('Docs');
  });

  it('sorts newest first and caps the stored list', () => {
    const raw = Array.from({ length: MAX_RECENTLY_CLOSED + 5 }, (_, index) => ({
      id: `entry-${index}`,
      kind: 'tab',
      label: `Tab ${index}`,
      closedAt: index,
      tabs: [{ title: `Tab ${index}`, url: `https://example.com/${index}`, windowId: 1 }],
    }));

    const entries = normalizeRecentlyClosedEntries(raw);
    expect(entries).toHaveLength(MAX_RECENTLY_CLOSED);
    expect(entries[0]?.closedAt).toBe(MAX_RECENTLY_CLOSED + 4);
    expect(entries.at(-1)?.closedAt).toBe(5);
  });

  it('returns an empty list for non-array input', () => {
    expect(normalizeRecentlyClosedEntries(undefined)).toEqual([]);
    expect(normalizeRecentlyClosedEntries({})).toEqual([]);
  });
});