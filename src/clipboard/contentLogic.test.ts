import { describe, expect, it } from 'vitest';

import type { ClipboardRecord } from '../types';
import {
  clampPalettePosition,
  createClipboardSelectionInput,
  findTextQuoteOffsets,
  getContentLanguageIsChinese,
  getRestorableClipboardRecords,
  isEditableElement,
  isHostnamePaused,
  normalizeSelectedText,
  rangeIsConnected,
  rangeTouchesEditable,
  resolveHighlightAnchor,
  TEXT_QUOTE_CANDIDATE_LIMIT,
  TEXT_QUOTE_SEARCH_CHAR_LIMIT,
} from './contentLogic';

function record(overrides: Partial<ClipboardRecord> = {}): ClipboardRecord {
  return {
    id: 'record-1',
    text: 'Read this.',
    color: 'yellow',
    pageTitle: 'Example',
    url: 'https://example.com/article',
    isPinned: false,
    createdAt: 1,
    ...overrides,
  };
}

describe('selection content logic', () => {
  it('normalizes readable selection whitespace', () => {
    expect(normalizeSelectedText('  First\n\n second\tword  ')).toBe(
      'First second word',
    );
  });

  it('rejects empty and oversized selections', () => {
    expect(normalizeSelectedText(' \n ')).toBeNull();
    expect(normalizeSelectedText('a'.repeat(5001))).toBeNull();
  });

  it('recognizes editable element descriptors', () => {
    expect(isEditableElement('input', false)).toBe(true);
    expect(isEditableElement('TEXTAREA', false)).toBe(true);
    expect(isEditableElement('div', true)).toBe(true);
    expect(isEditableElement('p', false)).toBe(false);
  });

  it('falls back to the browser language when the extension context is invalid', () => {
    expect(
      getContentLanguageIsChinese(() => {
        throw new Error('Extension context invalidated.');
      }, 'zh-CN'),
    ).toBe(true);
  });

  it('uses the stored Tabloom language over the browser language', () => {
    expect(getContentLanguageIsChinese(() => 'en', 'zh-CN')).toBe(false);
    expect(getContentLanguageIsChinese(() => 'zh-CN', 'en-US')).toBe(true);
  });

  it('uses the browser language for the system preference', () => {
    expect(getContentLanguageIsChinese(() => 'system', 'zh-TW')).toBe(true);
    expect(getContentLanguageIsChinese(() => 'system', 'fr-FR')).toBe(false);
  });

  it('places the palette below a selection when space is available', () => {
    expect(
      clampPalettePosition(
        { left: 100, right: 220, top: 80, bottom: 105 },
        { width: 210, height: 48 },
        { width: 800, height: 600 },
      ),
    ).toEqual({ left: 55, top: 115 });
  });

  it('resolves repeated text using quote context', () => {
    const text = 'Intro: Read this. Next: Read this. Final.';
    expect(
      findTextQuoteOffsets(text, 'Read this.', 'Next: ', ' Final.'),
    ).toEqual({ start: 24, end: 34 });
    expect(findTextQuoteOffsets(text, 'Missing', '', '')).toBeNull();
  });

  it('does not guess when repeated text no longer matches its context', () => {
    const text = 'Read this. Middle. Read this.';
    expect(
      findTextQuoteOffsets(text, 'Read this.', 'Missing prefix ', ' Missing'),
    ).toBeNull();
    expect(
      findTextQuoteOffsets('Only this phrase.', 'this', 'Missing ', ' Missing'),
    ).toEqual({ start: 5, end: 9 });
    expect(
      findTextQuoteOffsets('Repeat. Then Repeat.', 'Repeat', '', ''),
    ).toBeNull();
  });

  it('rejects multiple matches that share the same quote context', () => {
    const text = 'a'.repeat(200);
    expect(findTextQuoteOffsets(text, 'a', 'a'.repeat(80), '')).toBeNull();
  });

  it('disambiguates overlapping exact-text matches', () => {
    expect(findTextQuoteOffsets('aaa', 'aa', 'a', '')).toEqual({
      start: 1,
      end: 3,
    });
  });

  it('bounds text quote scans by input size and candidate count', () => {
    expect(
      findTextQuoteOffsets(
        'a'.repeat(TEXT_QUOTE_SEARCH_CHAR_LIMIT + 1),
        'a',
        '',
        '',
      ),
    ).toBeNull();
    expect(
      findTextQuoteOffsets(
        'a'.repeat(TEXT_QUOTE_CANDIDATE_LIMIT + 1),
        'a',
        'missing',
        '',
      ),
    ).toBeNull();
  });

  it('detects ranges whose DOM containers were detached', () => {
    const connected = { isConnected: true } as Node;
    const detached = { isConnected: false } as Node;
    expect(
      rangeIsConnected({
        startContainer: connected,
        endContainer: connected,
        commonAncestorContainer: connected,
      }),
    ).toBe(true);
    expect(
      rangeIsConnected({
        startContainer: detached,
        endContainer: connected,
        commonAncestorContainer: connected,
      }),
    ).toBe(false);
  });

  it('detects a range that starts in an editable element', () => {
    const editable = {
      tagName: 'DIV',
      isContentEditable: true,
    } as unknown as HTMLElement;
    const start = {
      nodeType: 3,
      parentElement: { closest: () => editable },
    } as unknown as Node;
    const outside = {
      nodeType: 3,
      parentElement: { closest: () => null },
    } as unknown as Node;

    expect(
      rangeTouchesEditable({
        startContainer: start,
        endContainer: outside,
        commonAncestorContainer: outside,
      }),
    ).toBe(true);
  });

  it('builds a clipboard payload with its highlight anchor', () => {
    const anchor = {
      xpath: '/html/body/main/p[1]',
      exact: 'Read this.',
      prefix: 'Intro: ',
      suffix: ' Next',
    };
    expect(
      createClipboardSelectionInput(
        'Read this.',
        'yellow',
        'Example',
        'https://example.com/article',
        anchor,
      ),
    ).toEqual({
      text: 'Read this.',
      color: 'yellow',
      pageTitle: 'Example',
      url: 'https://example.com/article',
      highlightAnchor: anchor,
    });
  });

  it('restores only anchored records from the exact URL', () => {
    const matching = record({
      id: 'matching',
      url: 'https://example.com/article?part=1',
      createdAt: 10,
      highlightAnchor: {
        xpath: '/html/body/p[1]',
        exact: 'Read this.',
        prefix: '',
        suffix: '',
      },
    });
    const records = [
      matching,
      record({
        id: 'other-query',
        url: 'https://example.com/article?part=2',
        highlightAnchor: matching.highlightAnchor,
      }),
      record({ id: 'no-anchor', url: matching.url }),
    ];
    expect(
      getRestorableClipboardRecords(records, matching.url).map(({ id }) => id),
    ).toEqual(['matching']);
  });

  it('ignores an invalid XPath instead of interrupting highlight restore', () => {
    expect(
      resolveHighlightAnchor(
        {
          xpath: '/[invalid',
          exact: 'Read this.',
          prefix: '',
          suffix: '',
        },
        {
          evaluate: () => {
            throw new DOMException('Invalid expression');
          },
        } as unknown as Document,
      ),
    ).toBeNull();
  });

  it('flips and clamps the palette at viewport edges', () => {
    expect(
      clampPalettePosition(
        { left: 760, right: 795, top: 560, bottom: 590 },
        { width: 210, height: 48 },
        { width: 800, height: 600 },
      ),
    ).toEqual({ left: 582, top: 502 });
  });
});

describe('paused clipboard sites', () => {
  it('matches exact domains and their subdomains case-insensitively', () => {
    expect(isHostnamePaused('example.com', ['example.com'])).toBe(true);
    expect(isHostnamePaused('docs.example.com', ['Example.COM'])).toBe(true);
    expect(isHostnamePaused('notexample.com', ['example.com'])).toBe(false);
    expect(isHostnamePaused('example.com', [])).toBe(false);
    expect(isHostnamePaused('', ['example.com'])).toBe(false);
  });
});
