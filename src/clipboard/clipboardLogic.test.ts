import { describe, expect, it } from 'vitest';

import { CLIPBOARD_LOCAL_BYTE_BUDGET } from '../constants';
import type { ClipboardRecord, ClipboardRecordInput } from '../types';
import {
  createClipboardRecord,
  filterClipboardRecords,
  groupClipboardRecords,
  isClipboardRecord,
  normalizeClipboardRecords,
} from './clipboardLogic';

const SOURCE_URL = 'https://example.com/article';

function input(
  overrides: Partial<ClipboardRecordInput> = {},
): ClipboardRecordInput {
  return {
    text: 'A useful sentence.',
    color: 'yellow',
    pageTitle: 'Example article',
    url: SOURCE_URL,
    ...overrides,
  };
}

function record(overrides: Partial<ClipboardRecord> = {}): ClipboardRecord {
  return {
    id: 'record-1',
    text: 'A useful sentence.',
    color: 'yellow',
    pageTitle: 'Example article',
    url: SOURCE_URL,
    createdAt: new Date(2026, 6, 17, 12).getTime(),
    ...overrides,
    isPinned: overrides.isPinned ?? false,
  };
}

describe('clipboard domain logic', () => {
  it('normalizes selected text and creates a stable record', () => {
    expect(
      createClipboardRecord(
        input({
          text: '  A useful\n\n sentence.  ',
          pageTitle: '  Example  ',
          highlightAnchor: {
            xpath: '/html/body/main/p[1]',
            exact: 'A useful sentence.',
            prefix: 'Read: ',
            suffix: ' Next',
          },
        }),
        123,
        'fixed-id',
      ),
    ).toEqual({
      id: 'fixed-id',
      text: 'A useful sentence.',
      color: 'yellow',
      pageTitle: 'Example',
      url: SOURCE_URL,
      highlightAnchor: {
        xpath: '/html/body/main/p[1]',
        exact: 'A useful sentence.',
        prefix: 'Read: ',
        suffix: ' Next',
      },
      isPinned: false,
      createdAt: 123,
    });
  });

  it('rejects oversized text, unknown colors, and unsafe URLs', () => {
    expect(createClipboardRecord(input({ text: 'a'.repeat(5001) }))).toBeNull();
    expect(
      createClipboardRecord({ ...input(), color: 'orange' as 'yellow' }),
    ).toBeNull();
    expect(
      createClipboardRecord(input({ url: 'chrome://settings' })),
    ).toBeNull();
    expect(
      createClipboardRecord({ ...input(), text: 12 as unknown as string }),
    ).toBeNull();
    expect(
      createClipboardRecord(input({ pageTitle: 'a'.repeat(501) })),
    ).toBeNull();
    expect(
      createClipboardRecord(
        input({ url: `https://example.com/${'a'.repeat(4096)}` }),
      ),
    ).toBeNull();
    expect(createClipboardRecord(input(), 1, 'a'.repeat(129))).toBeNull();
  });

  it('rejects oversized or malformed highlight anchors', () => {
    const baseAnchor = {
      xpath: '/html/body/p[1]',
      exact: 'A useful sentence.',
      prefix: '',
      suffix: '',
    };
    expect(
      createClipboardRecord(
        input({ highlightAnchor: { ...baseAnchor, xpath: 'not/xpath' } }),
      )?.highlightAnchor,
    ).toBeUndefined();
    expect(
      isClipboardRecord(
        record({
          highlightAnchor: { ...baseAnchor, prefix: 'a'.repeat(81) },
        }),
      ),
    ).toBe(false);
  });

  it('normalizes optional notes and rejects oversized notes', () => {
    expect(
      createClipboardRecord(input(), 123, 'note-id', '  My note  ')?.note,
    ).toBe('My note');
    expect(
      createClipboardRecord(input(), 123, 'empty-note', '   ')?.note,
    ).toBeUndefined();
    expect(
      createClipboardRecord(input(), 123, 'large-note', 'a'.repeat(2001)),
    ).toBeNull();
  });

  it('recognizes only complete persisted records', () => {
    expect(isClipboardRecord(record())).toBe(true);
    expect(isClipboardRecord({ ...record(), id: '' })).toBe(false);
    expect(isClipboardRecord({ ...record(), createdAt: Number.NaN })).toBe(
      false,
    );
    expect(isClipboardRecord({ ...record(), text: 'a'.repeat(5001) })).toBe(
      false,
    );
  });

  it('keeps the newest 500 valid records', () => {
    const records = Array.from({ length: 501 }, (_, index) =>
      record({ id: String(index), createdAt: index }),
    );
    const normalized = normalizeClipboardRecords([
      { broken: true },
      ...records,
    ]);

    expect(normalized).toHaveLength(500);
    expect(normalized[0]?.id).toBe('500');
    expect(normalized.at(-1)?.id).toBe('1');
  });

  it('strips unknown persisted fields and deduplicates record ids', () => {
    const candidate = {
      ...record({ id: 'canonical', note: '  note  ' }),
      injected: 'must not persist',
      highlightAnchor: {
        xpath: '/html[1]/body[1]/p[1]',
        exact: 'A useful sentence.',
        prefix: '',
        suffix: '',
        injected: 'anchor extra',
      },
    };

    const normalized = normalizeClipboardRecords([candidate, candidate]);

    expect(normalized).toHaveLength(1);
    expect(normalized[0]).not.toHaveProperty('injected');
    expect(normalized[0]?.highlightAnchor).not.toHaveProperty('injected');
    expect(normalized[0]?.note).toBe('note');
  });

  it('byte-bounds multi-byte history while retaining pinned records first', () => {
    const largeText = '汉'.repeat(5000);
    const records = Array.from({ length: 500 }, (_, index) =>
      record({
        id: String(index),
        text: largeText,
        createdAt: index,
        isPinned: index === 0,
        highlightAnchor: {
          xpath: '/html[1]/body[1]/p[1]',
          exact: largeText,
          prefix: '中'.repeat(80),
          suffix: '文'.repeat(80),
        },
      }),
    );

    const normalized = normalizeClipboardRecords(records);

    expect(
      new TextEncoder().encode(JSON.stringify(normalized)).byteLength,
    ).toBeLessThanOrEqual(CLIPBOARD_LOCAL_BYTE_BUDGET);
    expect(normalized.some(({ id }) => id === '0')).toBe(true);
    expect(normalized.length).toBeLessThan(500);
  });

  it('groups records using local calendar days', () => {
    const now = new Date(2026, 6, 17, 12).getTime();
    const records = [
      record({ id: 'today', createdAt: new Date(2026, 6, 17, 9).getTime() }),
      record({
        id: 'yesterday',
        createdAt: new Date(2026, 6, 16, 23).getTime(),
      }),
      record({ id: 'older', createdAt: new Date(2026, 6, 12, 8).getTime() }),
    ];

    expect(
      groupClipboardRecords(records, now).map((group) => group.kind),
    ).toEqual(['today', 'yesterday', 'date']);
  });

  it('sorts records newest first inside date groups', () => {
    const now = new Date(2026, 6, 17, 12).getTime();
    const groups = groupClipboardRecords(
      [
        record({ id: 'older', createdAt: new Date(2026, 6, 17, 8).getTime() }),
        record({ id: 'newer', createdAt: new Date(2026, 6, 17, 10).getTime() }),
      ],
      now,
    );

    expect(groups[0]?.records.map(({ id }) => id)).toEqual(['newer', 'older']);
  });

  it('filters clipboard records by text, source, note and pin state', () => {
    const records = [
      record({
        id: 'pinned',
        text: 'Rust ownership notes',
        pageTitle: 'Rust book',
        url: 'https://doc.rust-lang.org/book',
        note: 'chapter 4',
        isPinned: true,
      }),
      record({
        id: 'second',
        text: 'TypeScript handbook',
        pageTitle: 'TS docs',
        url: 'https://www.typescriptlang.org/docs',
      }),
    ];

    expect(filterClipboardRecords(records, '  OWNERSHIP ').map(({ id }) => id)).toEqual([
      'pinned',
    ]);
    expect(filterClipboardRecords(records, 'typescriptlang').map(({ id }) => id)).toEqual([
      'second',
    ]);
    expect(filterClipboardRecords(records, 'chapter 4').map(({ id }) => id)).toEqual([
      'pinned',
    ]);
    expect(filterClipboardRecords(records, '', true).map(({ id }) => id)).toEqual([
      'pinned',
    ]);
    expect(filterClipboardRecords(records, 'missing')).toEqual([]);
  });
});
