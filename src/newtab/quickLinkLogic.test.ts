import { describe, expect, it } from 'vitest';

import {
  createQuickLink,
  hasDuplicateQuickLink,
  normalizeQuickLinkUrl,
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
});
