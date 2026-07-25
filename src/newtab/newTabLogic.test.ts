import { describe, expect, it } from 'vitest';

import {
  countDuplicateTabs,
  filterSavedTabs,
  getGroupIdentity,
  groupDashboardTabs,
  shouldReloadNewTabSnapshot,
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

  it('detects only exact URL duplicates', () => {
    const tabs = [
      tab(1, 'https://example.com/a'),
      tab(2, 'https://example.com/a'),
      tab(3, 'https://example.com/b'),
    ];

    expect(countDuplicateTabs(tabs)).toBe(1);
    expect(groupDashboardTabs(tabs)[0]?.duplicateCount).toBe(1);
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
