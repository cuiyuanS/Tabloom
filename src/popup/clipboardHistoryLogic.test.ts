import { describe, expect, it } from 'vitest';

import type { ClipboardRecord } from '../types';
import {
  getClipboardCountBadgeVisible,
  getRecentClipboardRecords,
  getVisiblePanelTabs,
} from './clipboardHistoryLogic';

function record(id: string, createdAt: number): ClipboardRecord {
  return {
    id,
    text: id,
    color: 'yellow',
    pageTitle: 'Example',
    url: 'https://example.com',
    isPinned: false,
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

  it('hides the Clipboard tab while the feature is disabled', () => {
    expect(getVisiblePanelTabs(false)).toEqual(['workspace']);
    expect(getVisiblePanelTabs(true)).toEqual(['workspace', 'clipboard']);
  });

  it('shows a count badge only when records exist', () => {
    expect(getClipboardCountBadgeVisible(0)).toBe(false);
    expect(getClipboardCountBadgeVisible(1)).toBe(true);
  });
});
