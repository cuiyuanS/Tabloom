import { describe, expect, it } from 'vitest';

import type { ClipboardRecord } from '../types';
import { getRecentClipboardRecords } from './clipboardHistoryLogic';

function record(id: string, createdAt: number): ClipboardRecord {
  return {
    id,
    text: id,
    color: 'yellow',
    pageTitle: 'Example',
    url: 'https://example.com',
    createdAt,
  };
}

describe('popup clipboard history logic', () => {
  it('keeps only the three newest records for the overview', () => {
    const records = [
      record('newest', 4),
      record('second', 3),
      record('third', 2),
      record('older', 1),
    ];

    expect(getRecentClipboardRecords(records).map(({ id }) => id)).toEqual([
      'newest',
      'second',
      'third',
    ]);
  });
});
