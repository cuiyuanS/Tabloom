import type { ClipboardRecord } from '../types';

/** Returns the compact overview slice while preserving newest-first order. */
export function getRecentClipboardRecords(
  records: readonly ClipboardRecord[],
): ClipboardRecord[] {
  return records.slice(0, 3).map((record) => ({ ...record }));
}
