import { describe, expect, it } from 'vitest';

import type { DashboardGroup, DashboardTab } from '../newtab/types';
import { filterSidepanelGroups } from './sidepanelLogic';

function tab(id: number, title: string, url: string): DashboardTab {
  return {
    id,
    windowId: 1,
    title,
    url,
    hostname: new URL(url).hostname,
    faviconUrl: '',
    active: false,
  };
}

const GROUPS: DashboardGroup[] = [
  {
    key: 'github.com',
    domain: 'github.com',
    title: 'GitHub',
    duplicateCount: 0,
    tabs: [
      tab(1, 'Pull requests', 'https://github.com/pulls'),
      tab(2, 'Issues', 'https://github.com/issues'),
    ],
  },
  {
    key: 'docs.rs',
    domain: 'docs.rs',
    title: 'Docs.rs',
    duplicateCount: 0,
    tabs: [tab(3, 'Serde guide', 'https://docs.rs/serde')],
  },
];

describe('side panel group filter', () => {
  it('returns every group for a blank query', () => {
    expect(filterSidepanelGroups(GROUPS, '  ')).toHaveLength(2);
  });

  it('matches tab titles and keeps only matching tabs', () => {
    const filtered = filterSidepanelGroups(GROUPS, 'issues');
    expect(filtered).toHaveLength(1);
    expect(filtered[0]?.tabs.map((item) => item.id)).toEqual([2]);
  });

  it('keeps the whole group when its localized title or domain matches', () => {
    expect(
      filterSidepanelGroups(GROUPS, 'github', (group) => group.title)[0]?.tabs,
    ).toHaveLength(2);
    expect(
      filterSidepanelGroups(GROUPS, '本地', (group) =>
        group.key === 'docs.rs' ? '本地文档' : group.title,
      )[0]?.tabs.map((item) => item.id),
    ).toEqual([3]);
  });

  it('returns nothing when no group matches', () => {
    expect(filterSidepanelGroups(GROUPS, 'missing')).toEqual([]);
  });
});