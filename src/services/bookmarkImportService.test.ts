import { describe, expect, it } from 'vitest';

import type { QuickLink } from '../types';
import {
  buildBookmarkImportLinks,
  flattenBookmarkLinks,
} from './bookmarkImportService';

const TREE = [
  {
    title: 'Docs',
    children: [
      { title: 'HTTP guide', url: 'https://developer.mozilla.org/' },
      { title: 'Duplicate', url: 'https://developer.mozilla.org' },
      { title: 'Script', url: 'javascript:alert(1)' },
    ],
  },
  { title: 'Example', url: 'https://example.com/path' },
];

describe('bookmark import', () => {
  it('flattens nested folders and skips duplicates or unsupported URLs', () => {
    expect(flattenBookmarkLinks(TREE)).toEqual([
      { title: 'HTTP guide', url: 'https://developer.mozilla.org/' },
      { title: 'Example', url: 'https://example.com/path' },
    ]);
  });

  it('creates quick links that do not already exist and respects capacity', () => {
    const existing: QuickLink[] = [
      { id: 'existing', title: 'MDN', url: 'https://developer.mozilla.org/' },
    ];
    const imported = buildBookmarkImportLinks(TREE, existing);
    expect(imported).toHaveLength(1);
    expect(imported[0]).toMatchObject({
      title: 'Example',
      url: 'https://example.com/path',
    });

    const limited = buildBookmarkImportLinks(TREE, [], 1);
    expect(limited).toHaveLength(1);
    expect(buildBookmarkImportLinks(TREE, existing, 1)).toEqual([]);
  });

  it('falls back to the hostname when a bookmark has no title', () => {
    const links = flattenBookmarkLinks([
      { title: '   ', url: 'https://example.org/doc' },
    ]);
    expect(links).toEqual([{ title: 'example.org', url: 'https://example.org/doc' }]);
  });
});