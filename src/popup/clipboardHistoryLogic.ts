import type { ClipboardRecord } from '../types';

export type PanelView = 'workspace' | 'clipboard';

/** Returns the compact overview slice while preserving newest-first order. */
export function getRecentClipboardRecords(
  records: readonly ClipboardRecord[],
): ClipboardRecord[] {
  return records.slice(0, 3).map((record) => ({ ...record }));
}

/** Returns the panel tabs that are valid for the current clipboard setting. */
export function getVisiblePanelTabs(enabled: boolean): PanelView[] {
  return enabled ? ['workspace', 'clipboard'] : ['workspace'];
}

/** Keeps the count badge hidden for an empty history. */
export function getClipboardCountBadgeVisible(count: number): boolean {
  return count > 0;
}

/** Restores one optimistically removed record without replacing newer state. */
export function restoreClipboardRecordLocally(
  records: readonly ClipboardRecord[],
  record: ClipboardRecord,
): ClipboardRecord[] {
  return [record, ...records.filter(({ id }) => id !== record.id)].sort(
    (left, right) => right.createdAt - left.createdAt,
  );
}
