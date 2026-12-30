import { describe, expect, it } from 'vitest';

import { searchCommandPalette } from './paletteLogic';
import type { DashboardTab, SavedTab } from './types';
import type { QuickLink } from '../types';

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

const SAVED: SavedTab[] = [
  {
    id: 's1',
    title: 'Rust book',
    url: 'https://doc.rust-lang.org/book',
    savedAt: '2026-08-01T00:00:00.000Z',
    completedAt: null,
    completed: false,
  },
];

const LINKS: QuickLink[] = [
  { id: 'g', title: 'Google', url: 'https://www.google.com/' },
  { id: 'b', title: '百度', url: 'https://www.baidu.com/' },
];

describe('command palette search', () => {
  it('shows quick links for an empty query', () => {
    const results = searchCommandPalette('   ', [], [], LINKS);
    expect(results.map((entry) => entry.id)).toEqual(['link:g', 'link:b']);
  });

  it('ranks prefix matches above substring matches', () => {
    const results = searchCommandPalette(
      'git',
      [
        tab(1, 'Legit tricks', 'https://example.com/legit'),
        tab(2, 'GitHub', 'https://github.com/'),
      ],
      [],
      [],
    );
    expect(results[0]?.id).toBe('tab:2');
    expect(results).toHaveLength(2);
  });

  it('searches saved pages and quick links too', () => {
    const results = searchCommandPalette('rust', [], SAVED, LINKS);
    expect(results.map((entry) => entry.id)).toEqual(['saved:s1']);

    const google = searchCommandPalette('goog', [], [], LINKS);
    expect(google.map((entry) => entry.id)).toEqual(['link:g']);
  });

  it('matches hostname and url fields', () => {
    const results = searchCommandPalette(
      'github.com',
      [tab(3, 'Some docs', 'https://github.com/docs')],
      [],
      [],
    );
    expect(results).toHaveLength(1);
  });

  it('returns nothing when nothing matches', () => {
    expect(searchCommandPalette('zzz', [tab(1, 'Docs', 'https://a.com')], SAVED, LINKS)).toEqual([]);
  });

  it('lists all actions for a bare > prefix', () => {
    const actions = [
      { id: 'dedupe', title: 'Close duplicates', subtitle: 'Across windows' },
      { id: 'freeze', title: 'Freeze idle tabs', subtitle: 'Save memory' },
    ];
    const results = searchCommandPalette('>', [], [], [], actions);
    expect(results.map((entry) => entry.id)).toEqual([
      'action:dedupe',
      'action:freeze',
    ]);
    expect(results.every((entry) => entry.kind === 'action')).toBe(true);
  });

  it('filters actions by title, subtitle and keywords', () => {
    const actions = [
      {
        id: 'dedupe',
        title: '关闭重复标签页',
        subtitle: '清理所有窗口',
        keywords: ['duplicate', 'cleanup'],
      },
      { id: 'settings', title: '打开设置', subtitle: '扩展选项' },
    ];
    expect(
      searchCommandPalette('> duplicate', [], [], [], actions).map(
        (entry) => entry.id,
      ),
    ).toEqual(['action:dedupe']);
    expect(
      searchCommandPalette('> 设置', [], [], [], actions).map(
        (entry) => entry.id,
      ),
    ).toEqual(['action:settings']);
    expect(searchCommandPalette('> missing', [], [], [], actions)).toEqual([]);
  });

  it('does not mix actions into regular search queries', () => {
    const actions = [{ id: 'dedupe', title: 'Git cleanup', subtitle: '' }];
    expect(searchCommandPalette('git', [], [], [], actions)).toEqual([]);
  });
});
