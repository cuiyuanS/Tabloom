import {
  CLIPBOARD_HISTORY_LIMIT,
  CLIPBOARD_NOTE_LIMIT,
  CLIPBOARD_TEXT_LIMIT,
  HIGHLIGHT_PALETTE,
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
    typeof anchor.exact === 'string' &&
    anchor.exact.length > 0 &&
    typeof anchor.prefix === 'string' &&
    typeof anchor.suffix === 'string'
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
    !HIGHLIGHT_COLORS.has(input.color) ||
    !isHttpUrl(input.url) ||
    !Number.isFinite(createdAt) ||
    createdAt < 0 ||
    id.length === 0 ||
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
  if (typeof value !== 'object' || value === null) return false;
  const record = value as Partial<ClipboardRecord>;
  return (
    typeof record.id === 'string' &&
    record.id.length > 0 &&
    typeof record.text === 'string' &&
    record.text.trim().length > 0 &&
    record.text.length <= CLIPBOARD_TEXT_LIMIT &&
    typeof record.color === 'string' &&
    HIGHLIGHT_COLORS.has(record.color) &&
    typeof record.pageTitle === 'string' &&
    typeof record.url === 'string' &&
    isHttpUrl(record.url) &&
    typeof record.createdAt === 'number' &&
    Number.isFinite(record.createdAt) &&
    record.createdAt >= 0 &&
    (record.note === undefined ||
      (typeof record.note === 'string' &&
        record.note.trim().length <= CLIPBOARD_NOTE_LIMIT)) &&
    (record.highlightAnchor === undefined ||
      isHighlightAnchor(record.highlightAnchor))
  );
}

/** Filters, sorts, and caps persisted clipboard history. */
export function normalizeClipboardRecords(value: unknown): ClipboardRecord[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter(isClipboardRecord)
    .sort((left, right) => right.createdAt - left.createdAt)
    .slice(0, CLIPBOARD_HISTORY_LIMIT)
    .map((record) => {
      const note = record.note?.trim();
      const normalized: ClipboardRecord = {
        ...record,
        isPinned: record.isPinned === true,
      };
      if (note) normalized.note = note;
      else delete normalized.note;
      return normalized;
    });
}

/** Groups clipboard records by local calendar day, newest first. */
export function groupClipboardRecords(
  records: readonly ClipboardRecord[],
  now = Date.now(),
): ClipboardDateGroup[] {
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  const todayKey = getLocalDateKey(today.getTime());
  const yesterdayKey = getLocalDateKey(yesterday.getTime());
  const groups = new Map<string, ClipboardRecord[]>();

  for (const record of normalizeClipboardRecords([...records])) {
    const key = getLocalDateKey(record.createdAt);
    const group = groups.get(key) ?? [];
    group.push(record);
    groups.set(key, group);
  }

  return [...groups.entries()].map(([key, groupRecords]) => {
    const first = groupRecords[0];
    return {
      key,
      kind:
        key === todayKey
          ? 'today'
          : key === yesterdayKey
            ? 'yesterday'
            : 'date',
      date: first?.createdAt ?? now,
      records: groupRecords,
    };
  });
}
