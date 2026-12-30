import {
  CLIPBOARD_HISTORY_LIMIT,
  CLIPBOARD_LOCAL_BYTE_BUDGET,
  CLIPBOARD_NOTE_LIMIT,
  CLIPBOARD_PAGE_TITLE_LIMIT,
  CLIPBOARD_RECORD_ID_LIMIT,
  CLIPBOARD_TEXT_LIMIT,
  CLIPBOARD_URL_LIMIT,
  HIGHLIGHT_PALETTE,
  HIGHLIGHT_CONTEXT_LIMIT,
  HIGHLIGHT_XPATH_LIMIT,
} from '../constants';
import type {
  ClipboardDateGroup,
  ClipboardHighlightAnchor,
  ClipboardRecord,
  ClipboardRecordInput,
} from '../types';

const HIGHLIGHT_COLORS: ReadonlySet<string> = new Set(
  HIGHLIGHT_PALETTE.map(({ id }) => id),
);

function normalizeText(value: string): string {
  return value.trim().replace(/\s+/g, ' ');
}

function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

function isHighlightAnchor(value: unknown): value is ClipboardHighlightAnchor {
  if (typeof value !== 'object' || value === null) return false;
  const anchor = value as Partial<ClipboardHighlightAnchor>;
  return (
    typeof anchor.xpath === 'string' &&
    anchor.xpath.length > 0 &&
    anchor.xpath.length <= HIGHLIGHT_XPATH_LIMIT &&
    anchor.xpath.startsWith('/') &&
    typeof anchor.exact === 'string' &&
    anchor.exact.length > 0 &&
    anchor.exact.length <= CLIPBOARD_TEXT_LIMIT &&
    typeof anchor.prefix === 'string' &&
    anchor.prefix.length <= HIGHLIGHT_CONTEXT_LIMIT &&
    typeof anchor.suffix === 'string' &&
    anchor.suffix.length <= HIGHLIGHT_CONTEXT_LIMIT
  );
}

function getLocalDateKey(timestamp: number): string {
  const date = new Date(timestamp);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

/** Creates a validated, normalized clipboard record from page selection data. */
export function createClipboardRecord(
  input: ClipboardRecordInput,
  createdAt = Date.now(),
  id: string = crypto.randomUUID(),
  note?: string,
): ClipboardRecord | null {
  if (
    typeof input !== 'object' ||
    input === null ||
    typeof input.text !== 'string' ||
    typeof input.pageTitle !== 'string' ||
    typeof input.url !== 'string' ||
    typeof input.color !== 'string'
  ) {
    return null;
  }
  const text = normalizeText(input.text);
  const pageTitle = normalizeText(input.pageTitle);
  const normalizedNote = note?.trim();
  if (
    text.length === 0 ||
    text.length > CLIPBOARD_TEXT_LIMIT ||
    pageTitle.length > CLIPBOARD_PAGE_TITLE_LIMIT ||
    !HIGHLIGHT_COLORS.has(input.color) ||
    input.url.length > CLIPBOARD_URL_LIMIT ||
    !isHttpUrl(input.url) ||
    !Number.isFinite(createdAt) ||
    createdAt < 0 ||
    id.length === 0 ||
    id.length > CLIPBOARD_RECORD_ID_LIMIT ||
    (normalizedNote !== undefined &&
      normalizedNote.length > CLIPBOARD_NOTE_LIMIT)
  ) {
    return null;
  }

  return {
    id,
    text,
    color: input.color,
    pageTitle,
    url: input.url,
    isPinned: false,
    createdAt,
    ...(normalizedNote ? { note: normalizedNote } : {}),
    ...(isHighlightAnchor(input.highlightAnchor)
      ? { highlightAnchor: input.highlightAnchor }
      : {}),
  };
}

/** Checks whether unknown storage data is a complete clipboard record. */
export function isClipboardRecord(value: unknown): value is ClipboardRecord {
  return toCanonicalClipboardRecord(value) !== null;
}

function toCanonicalClipboardRecord(value: unknown): ClipboardRecord | null {
  if (typeof value !== 'object' || value === null) return null;
  const record = value as Partial<ClipboardRecord>;
  const valid =
    typeof record.id === 'string' &&
    record.id.length > 0 &&
    record.id.length <= CLIPBOARD_RECORD_ID_LIMIT &&
    typeof record.text === 'string' &&
    record.text.trim().length > 0 &&
    record.text.length <= CLIPBOARD_TEXT_LIMIT &&
    typeof record.color === 'string' &&
    HIGHLIGHT_COLORS.has(record.color) &&
    typeof record.pageTitle === 'string' &&
    record.pageTitle.length <= CLIPBOARD_PAGE_TITLE_LIMIT &&
    typeof record.url === 'string' &&
    record.url.length <= CLIPBOARD_URL_LIMIT &&
    isHttpUrl(record.url) &&
    typeof record.createdAt === 'number' &&
    Number.isFinite(record.createdAt) &&
    record.createdAt >= 0 &&
    (record.note === undefined ||
      (typeof record.note === 'string' &&
        record.note.trim().length <= CLIPBOARD_NOTE_LIMIT)) &&
    (record.highlightAnchor === undefined ||
      isHighlightAnchor(record.highlightAnchor));
  if (!valid) return null;

  const note = record.note?.trim();
  const anchor = record.highlightAnchor;
  return {
    id: record.id as string,
    text: normalizeText(record.text as string),
    color: record.color as ClipboardRecord['color'],
    pageTitle: normalizeText(record.pageTitle as string),
    url: record.url as string,
    isPinned: record.isPinned === true,
    createdAt: record.createdAt as number,
    ...(note ? { note } : {}),
    ...(anchor
      ? {
          highlightAnchor: {
            xpath: anchor.xpath,
            exact: anchor.exact,
            prefix: anchor.prefix,
            suffix: anchor.suffix,
          },
        }
      : {}),
  };
}

/** Filters, sorts, and caps persisted clipboard history. */
export function normalizeClipboardRecords(value: unknown): ClipboardRecord[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const candidates = value
    .flatMap((candidate) => {
      const record = toCanonicalClipboardRecord(candidate);
      if (!record || seen.has(record.id)) return [];
      seen.add(record.id);
      return [record];
    })
    .sort(
      (left, right) =>
        Number(right.isPinned) - Number(left.isPinned) ||
        right.createdAt - left.createdAt,
    );
  const selected: ClipboardRecord[] = [];
  let byteLength = 2;
  for (const record of candidates) {
    const recordBytes = new TextEncoder().encode(
      JSON.stringify(record),
    ).byteLength;
    const separatorBytes = selected.length > 0 ? 1 : 0;
    if (
      byteLength + separatorBytes + recordBytes >
      CLIPBOARD_LOCAL_BYTE_BUDGET
    ) {
      console.warn(
        'normalizeClipboardRecords: skipped oversized record exceeding byte budget.',
        { recordId: record.id, recordBytes, totalBytes: byteLength },
      );
      continue;
    }
    selected.push(record);
    byteLength += separatorBytes + recordBytes;
    if (selected.length >= CLIPBOARD_HISTORY_LIMIT) break;
  }
  return selected.sort((left, right) => right.createdAt - left.createdAt);
}

/** Filters clipboard records by text, page, URL or note and optional pin state. */
export function filterClipboardRecords(
  records: readonly ClipboardRecord[],
  query: string,
  pinnedOnly = false,
): ClipboardRecord[] {
  const normalized = query.trim().toLowerCase();
  return records.filter((record) => {
    if (pinnedOnly && !record.isPinned) return false;
    if (normalized.length === 0) return true;
    return (
      record.text.toLowerCase().includes(normalized) ||
      record.pageTitle.toLowerCase().includes(normalized) ||
      record.url.toLowerCase().includes(normalized) ||
      (record.note ?? '').toLowerCase().includes(normalized)
    );
  });
}

/** Groups clipboard records by local calendar day, newest first.
 *  Callers should pass records already normalized by {@link normalizeClipboardRecords}. */
export function groupClipboardRecords(
  records: readonly ClipboardRecord[],
  now = Date.now(),
): ClipboardDateGroup[] {
  // Guard against malformed input now that callers may pass records that were
  // not re-normalized: a record without a finite `createdAt` would otherwise
  // produce an "Invalid Date" key and silently corrupt grouping.
  const validRecords = records.filter(
    (record) =>
      typeof record.createdAt === 'number' && Number.isFinite(record.createdAt),
  );
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  const todayKey = getLocalDateKey(today.getTime());
  const yesterdayKey = getLocalDateKey(yesterday.getTime());
  const groups = new Map<string, ClipboardRecord[]>();

  for (const record of validRecords) {
    const key = getLocalDateKey(record.createdAt);
    const group = groups.get(key) ?? [];
    group.push(record);
    groups.set(key, group);
  }

  return [...groups.entries()]
    .map(([key, groupRecords]): ClipboardDateGroup => {
      // Sort each day's records newest-first. Callers may pass already-normalized
      // records, but we must not rely on input order after the internal
      // normalization was removed.
      const sorted = [...groupRecords].sort(
        (left, right) => right.createdAt - left.createdAt,
      );
      const first = sorted[0];
      return {
        key,
        kind:
          key === todayKey
            ? 'today'
            : key === yesterdayKey
              ? 'yesterday'
              : 'date',
        date: first?.createdAt ?? now,
        records: sorted,
      };
    })
    // Order the day groups newest-first too, so "Today" precedes "Yesterday"
    // precedes older days even when the input records arrive out of order.
    .sort((left, right) => right.date - left.date);
}
