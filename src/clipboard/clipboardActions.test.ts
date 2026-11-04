import { describe, expect, it } from 'vitest';

import type { ClipboardRecord } from '../types';
import { ensureMessages } from '../i18n';
import {
  createClipboardExportFilename,
  formatClipboardRecordWithSource,
  serializeClipboardJson,
  serializeClipboardMarkdown,
  sortClipboardRecordsForExport,
} from './clipboardActions';

function record(overrides: Partial<ClipboardRecord> = {}): ClipboardRecord {
  return {
    id: 'record-1',
    text: 'Selected *text*',
    color: 'yellow',
    pageTitle: 'Example page',
    url: 'https://example.com/article',
    isPinned: false,
    createdAt: Date.parse('2026-07-18T04:00:00.000Z'),
    ...overrides,
  };
}

describe('clipboard copy and export actions', () => {
  it('formats a source copy in the selected language', async () => {
    await ensureMessages('zh-CN');
    expect(formatClipboardRecordWithSource(record(), 'en')).toBe(
      'Selected *text*\n\nSource: Example page\nhttps://example.com/article',
    );
    expect(formatClipboardRecordWithSource(record(), 'zh-CN')).toContain(
      '来源：Example page',
    );
  });

  it('sorts pinned records first and then newest first', () => {
    expect(
      sortClipboardRecordsForExport([
        record({ id: 'old', createdAt: 1 }),
        record({ id: 'new', createdAt: 3 }),
        record({ id: 'pin', createdAt: 2, isPinned: true }),
      ]).map(({ id }) => id),
    ).toEqual(['pin', 'new', 'old']);
  });

  it('escapes markdown and includes optional notes', () => {
    const markdown = serializeClipboardMarkdown(
      [
        record({
          text: 'Selected *text* <script>alert(1)</script>',
          note: 'Remember #this',
        }),
      ],
      'en',
      Date.parse('2026-07-18T05:00:00.000Z'),
    );
    expect(markdown).toContain('Selected \\*text\\*');
    expect(markdown).toContain('&lt;script&gt;alert\\(1\\)&lt;/script&gt;');
    expect(markdown).not.toContain('<script>');
    expect(markdown).toContain('Remember \\#this');
    expect(markdown).toContain('<https://example.com/article>');
  });

  it('does not allow URL delimiters to break a Markdown link', () => {
    const markdown = serializeClipboardMarkdown(
      [record({ url: 'https://example.com/?next=%3E&value=1' })],
      'en',
    );
    expect(markdown).toContain('<https://example.com/?next=%3E&amp;value=1>');
  });

  it('exports complete versioned JSON and stable filenames', () => {
    const item = record({
      note: 'Private note',
      highlightAnchor: {
        xpath: '/html[1]/body[1]/p[1]',
        exact: 'Selected *text*',
        prefix: '',
        suffix: '',
      },
    });
    const json = JSON.parse(
      serializeClipboardJson([item], Date.parse('2026-07-18T05:00:00.000Z')),
    ) as { version: number; records: ClipboardRecord[] };
    expect(json.version).toBe(1);
    expect(json.records[0]).toMatchObject({
      note: 'Private note',
      highlightAnchor: item.highlightAnchor,
    });
    expect(
      createClipboardExportFilename(
        'markdown',
        new Date('2026-07-18T05:00:00.000Z'),
      ),
    ).toBe('tabloom-clipboard-2026-07-18.md');
  });
});
