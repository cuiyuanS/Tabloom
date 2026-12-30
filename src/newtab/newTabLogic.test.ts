import { describe, expect, it } from 'vitest';

import {
  countDuplicateTabs,
  filterSavedTabs,
  getDuplicateUrlKey,
  getGroupIdentity,
  groupDashboardTabs,
  shouldReloadNewTabSnapshot,
  splitHighlight,
} from './newTabLogic';
import type { DashboardTab, SavedTab } from './types';

function tab(id: number, url: string): DashboardTab {
  return {
    id,
    windowId: 1,
    title: `Tab ${id}`,
    url,
    hostname: new URL(url).hostname,
    faviconUrl: '',
    active: false,
  };
}

describe('new tab dashboard logic', () => {
  it('groups subdomains by eTLD+1', () => {
    const groups = groupDashboardTabs([
      tab(1, 'https://mail.google.com/mail/u/0/#inbox/message-id'),
      tab(2, 'https://docs.google.com/document/1'),
    ]);

    expect(groups).toHaveLength(1);
    expect(groups[0]?.domain).toBe('google.com');
    expect(groups[0]?.title).toBe('Google');
  });

  it('separates localhost applications by port', () => {
    expect(getGroupIdentity('http://localhost:3000/a')?.key).toBe(
      'localhost:3000',
    );
    expect(getGroupIdentity('http://localhost:5173/b')?.key).toBe(
      'localhost:5173',
    );
  });

  it('collects known home and inbox entry pages into Launchpads', () => {
    const groups = groupDashboardTabs([
      tab(1, 'https://mail.google.com/mail/u/0/#inbox'),
      tab(2, 'https://x.com/home'),
      tab(3, 'https://www.youtube.com/'),
      tab(4, 'https://www.linkedin.com/feed/'),
      tab(5, 'https://github.com/'),
      tab(6, 'https://github.com/openai/codex'),
    ]);

    expect(
      groups.find((group) => group.key === '__launchpads__')?.tabs,
    ).toHaveLength(5);
    expect(
      groups.find((group) => group.key === 'github.com')?.tabs,
    ).toHaveLength(1);
  });

  it('detects duplicates across tracking params, www, slashes and scheme', () => {
    const tabs = [
      tab(1, 'https://example.com/a'),
      tab(
        2,
        'http://www.example.com/a/?utm_source=newsletter&utm_medium=email',
      ),
      tab(3, 'https://example.com/a?b=2&a=1&fbclid=abc'),
      tab(4, 'https://example.com/a?a=1&b=2'),
      tab(5, 'https://example.com/b'),
      tab(6, 'https://example.com/a#section'),
    ];

    expect(countDuplicateTabs(tabs)).toBe(2);
    expect(groupDashboardTabs(tabs)[0]?.duplicateCount).toBe(2);
  });

  it('keeps meaningful query values, ports and hashes distinct', () => {
    expect(getDuplicateUrlKey('https://example.com:3000/a')).not.toBe(
      getDuplicateUrlKey('https://example.com/a'),
    );
    expect(getDuplicateUrlKey('https://example.com/a?id=1')).not.toBe(
      getDuplicateUrlKey('https://example.com/a?id=2'),
    );
    expect(getDuplicateUrlKey('https://example.com/a#one')).not.toBe(
      getDuplicateUrlKey('https://example.com/a#two'),
    );
    expect(getDuplicateUrlKey('chrome://settings/')).toBe(
      'chrome://settings/',
    );
  });

  it('filters archived saved tabs by title and URL', () => {
    const saved: SavedTab[] = [
      {
        id: '1',
        title: 'Release notes',
        url: 'https://example.com/releases',
        savedAt: '2026-07-14T01:00:00.000Z',
        completedAt: '2026-07-14T02:00:00.000Z',
        completed: true,
      },
      {
        id: '2',
        title: 'Queue item',
        url: 'https://other.test',
        savedAt: '2026-07-14T03:00:00.000Z',
        completedAt: null,
        completed: false,
      },
    ];

    expect(filterSavedTabs(saved, true, 'release')).toHaveLength(1);
    expect(filterSavedTabs(saved, true, 'other')).toHaveLength(0);
  });

  it('reloads only for settings and saved-tab storage changes', () => {
    expect(shouldReloadNewTabSnapshot(['settings'])).toBe(true);
    expect(shouldReloadNewTabSnapshot(['customGroups'])).toBe(true);
    expect(
      shouldReloadNewTabSnapshot(['smartTabGroups.savedTabs.v2.saved-id']),
    ).toBe(true);
    expect(
      shouldReloadNewTabSnapshot(['smartTabGroups.savedTabs.v1']),
    ).toBe(true);
    expect(
      shouldReloadNewTabSnapshot(['smartTabGroups.uiLanguage']),
    ).toBe(false);
    expect(shouldReloadNewTabSnapshot(['unrelated'])).toBe(false);
  });
});

describe('drag-and-drop group layout', () => {
  it('moves a tab into a custom group when assigned', () => {
    const layout = {
      groups: [{ id: 'work-1', title: 'Work' }],
      assignments: {
        'https://example.com/article': 'custom:work-1',
      },
    };
    const groups = groupDashboardTabs(
      [tab(1, 'https://example.com/article')],
      layout,
    );

    expect(groups).toHaveLength(1);
    expect(groups[0]?.key).toBe('custom:work-1');
    expect(groups[0]?.title).toBe('Work');
  });

  it('moves a tab across domain groups when assigned to a domain key', () => {
    const layout = {
      groups: [],
      assignments: {
        'https://mail.google.com/mail/u/0/#inbox': 'google.com',
      },
    };
    const groups = groupDashboardTabs(
      [
        tab(1, 'https://mail.google.com/mail/u/0/#inbox'),
        tab(2, 'https://x.com/home'),
        tab(3, 'https://docs.google.com/document/1'),
      ],
      layout,
    );

    const launchpads = groups.find((group) => group.key === '__launchpads__');
    const google = groups.find((group) => group.key === 'google.com');
    expect(google?.tabs.map((entry) => entry.id)).toEqual([1, 3]);
    expect(launchpads?.tabs.map((entry) => entry.id)).toEqual([2]);
    expect(google?.title).toBe('Google');
  });

  it('drops the source domain group once its last tab is reassigned', () => {
    const layout = {
      groups: [{ id: 'x', title: 'Mix' }],
      assignments: {
        'https://example.com/a': 'custom:x',
        'https://example.com/b': 'custom:x',
      },
    };
    const groups = groupDashboardTabs(
      [tab(1, 'https://example.com/a'), tab(2, 'https://example.com/b')],
      layout,
    );

    expect(groups).toHaveLength(1);
    expect(groups[0]?.key).toBe('custom:x');
  });

  it('ignores assignments that point at unknown custom groups', () => {
    const layout = {
      groups: [],
      assignments: {
        'https://example.com/a': 'custom:missing',
      },
    };
    const groups = groupDashboardTabs([tab(1, 'https://example.com/a')], layout);

    expect(groups).toHaveLength(1);
    expect(groups[0]?.key).toBe('example.com');
  });

  it('keeps natural grouping when no assignments exist', () => {
    const groups = groupDashboardTabs([tab(1, 'https://example.com/a')], {
      groups: [{ id: 'idle', title: 'Idle' }],
      assignments: {},
    });

    expect(groups).toHaveLength(1);
    expect(groups[0]?.key).toBe('example.com');
  });

  it('orders pinned groups by pin order ahead of unpinned ones', () => {
    const layout = {
      groups: [],
      assignments: {},
      pinned: ['small.test', 'big.test'],
    };
    const groups = groupDashboardTabs(
      [
        tab(1, 'https://big.test/1'),
        tab(2, 'https://big.test/2'),
        tab(3, 'https://big.test/3'),
        tab(4, 'https://small.test/1'),
        tab(5, 'https://other.test/1'),
        tab(6, 'https://other.test/2'),
      ],
      layout,
    );

    expect(groups.map((group) => group.key)).toEqual([
      'small.test',
      'big.test',
      'other.test',
    ]);
  });
});

describe('auto rules and card order', () => {
  it('applies a valid auto rule for the natural domain', () => {
    const layout = {
      groups: [{ id: 'work', title: 'Work' }],
      assignments: {},
      rules: { 'example.com': 'custom:work' },
    };
    const groups = groupDashboardTabs(
      [tab(1, 'https://example.com/a')],
      layout,
    );
    expect(groups[0]?.key).toBe('custom:work');
  });

  it('ignores rules that point at missing custom groups', () => {
    const layout = {
      groups: [],
      assignments: {},
      rules: { 'example.com': 'custom:gone' },
    };
    const groups = groupDashboardTabs(
      [tab(1, 'https://example.com/a')],
      layout,
    );
    expect(groups[0]?.key).toBe('example.com');
  });

  it('lets explicit assignments win over auto rules', () => {
    const layout = {
      groups: [{ id: 'work', title: 'Work' }],
      assignments: { 'https://example.com/a': 'other.test' },
      rules: { 'example.com': 'custom:work' },
    };
    const groups = groupDashboardTabs(
      [tab(1, 'https://example.com/a'), tab(2, 'https://other.test/x')],
      layout,
    );
    const other = groups.find((group) => group.key === 'other.test');
    expect(other?.tabs.map((entry) => entry.id)).toEqual([1, 2]);
  });

  it('orders cards by cardOrder after pinned groups', () => {
    const layout = {
      groups: [],
      assignments: {},
      cardOrder: ['zeta.test', 'alpha.test'],
    };
    const groups = groupDashboardTabs(
      [
        tab(1, 'https://alpha.test/1'),
        tab(2, 'https://zeta.test/1'),
        tab(3, 'https://middle.test/1'),
      ],
      layout,
    );
    expect(groups.map((group) => group.key)).toEqual([
      'zeta.test',
      'alpha.test',
      'middle.test',
    ]);
  });
});

describe('search highlighting', () => {
  it('splits matched substrings case-insensitively', () => {
    expect(splitHighlight('GitHub Docs', 'hub')).toEqual([
      { text: 'Git', match: false },
      { text: 'Hub', match: true },
      { text: ' Docs', match: false },
    ]);
  });

  it('returns one plain segment when nothing matches', () => {
    expect(splitHighlight('Docs', 'zzz')).toEqual([
      { text: 'Docs', match: false },
    ]);
    expect(splitHighlight('Docs', '   ')).toEqual([
      { text: 'Docs', match: false },
    ]);
  });
});
