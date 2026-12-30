import { describe, expect, it } from 'vitest';

import {
  createQuickLink,
  hasDuplicateQuickLink,
  moveQuickLink,
  normalizeQuickLinkUrl,
  updateQuickLink,
} from './quickLinkLogic';

describe('quick-link input', () => {
  it.each([
    ['google.com', 'https://google.com/'],
    [
      'https://www.baidu.com/s?wd=tabloom',
      'https://www.baidu.com/s?wd=tabloom',
    ],
    ['HTTP://Example.com/path', 'http://example.com/path'],
  ])('normalizes %s', (input, expected) => {
    expect(normalizeQuickLinkUrl(input)).toBe(expected);
  });

  it.each(['', 'not a url', 'chrome://settings', 'javascript:alert(1)'])(
    'rejects %s',
    (input) => {
      expect(normalizeQuickLinkUrl(input)).toBeNull();
    },
  );

  it('creates trimmed links and rejects incomplete values', () => {
    expect(createQuickLink('1', '  Docs  ', 'docs.google.com')).toEqual({
      id: '1',
      title: 'Docs',
      url: 'https://docs.google.com/',
    });
    expect(createQuickLink('1', '', 'docs.google.com')).toBeNull();
  });

  it('detects duplicate normalized URLs', () => {
    expect(
      hasDuplicateQuickLink(
        [{ id: '1', title: 'Google', url: 'https://google.com/' }],
        'google.com',
      ),
    ).toBe(true);
  });

  it('updates a link while keeping its id and rejecting duplicate URLs', () => {
    const links = [
      { id: '1', title: 'Google', url: 'https://google.com/' },
      { id: '2', title: 'Docs', url: 'https://docs.google.com/' },
    ];
    expect(updateQuickLink(links, '2', ' Notes ', 'notes.example.com')).toEqual([
      links[0],
      { id: '2', title: 'Notes', url: 'https://notes.example.com/' },
    ]);
    expect(
      updateQuickLink(links, '2', 'Dup', 'https://google.com/'),
    ).toBeNull();
    expect(updateQuickLink(links, 'missing', 'X', 'x.com')).toBeNull();
  });

  it('moves links one slot without mutating the source list', () => {
    const links = [
      { id: '1', title: 'One', url: 'https://one.example/' },
      { id: '2', title: 'Two', url: 'https://two.example/' },
      { id: '3', title: 'Three', url: 'https://three.example/' },
    ];
    const moved = moveQuickLink(links, '2', -1);
    expect(moved.map((link) => link.id)).toEqual(['2', '1', '3']);
    expect(links.map((link) => link.id)).toEqual(['1', '2', '3']);
    expect(moveQuickLink(links, '1', -1)).toEqual(links);
    expect(moveQuickLink(links, '3', 1)).toEqual(links);
  });
});
