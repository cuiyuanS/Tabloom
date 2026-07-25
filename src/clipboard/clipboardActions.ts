import { getMessages, type AppLanguage } from '../i18n';
import type { ClipboardRecord } from '../types';

export type ClipboardExportFormat = 'markdown' | 'json';

function sourceLabel(record: ClipboardRecord): string {
  const title = record.pageTitle.trim();
  if (title) return title;
  try {
    return new URL(record.url).hostname;
  } catch {
    return record.url;
  }
}

function escapeMarkdown(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/([\\`*_{}[\]()#+.!|-])/g, '\\$1');
}

/** Formats a selection and its source as plain text. */
export function formatClipboardRecordWithSource(
  record: ClipboardRecord,
  language: AppLanguage,
): string {
  const label = getMessages(language).clipboardExport.sourcePrefix;
  return `${record.text}\n\n${label}${sourceLabel(record)}\n${record.url}`;
}

/** Orders exports with pinned records first and newest records first. */
export function sortClipboardRecordsForExport(
  records: readonly ClipboardRecord[],
): ClipboardRecord[] {
  return [...records].sort((left, right) => {
    if (left.isPinned !== right.isPinned) return left.isPinned ? -1 : 1;
    return right.createdAt - left.createdAt;
  });
}

/** Serializes clipboard history as a human-readable Markdown document. */
export function serializeClipboardMarkdown(
  records: readonly ClipboardRecord[],
  language: AppLanguage,
  exportedAt = Date.now(),
): string {
  const m = getMessages(language).clipboardExport;
  const lines = [
    `# ${m.title}`,
    '',
    `${m.exportedAt}: ${new Date(exportedAt).toISOString()}`,
  ];
  sortClipboardRecordsForExport(records).forEach((record, index) => {
    const pinned = record.isPinned ? ` ${m.pinned}` : '';
    lines.push(
      '',
      `## ${index + 1}. ${escapeMarkdown(sourceLabel(record))}${pinned}`,
      '',
      ...record.text.split('\n').map((line) => `> ${escapeMarkdown(line)}`),
    );
    if (record.note) {
      lines.push(
        '',
        `**${m.note}:** ${escapeMarkdown(record.note)}`,
      );
    }
    lines.push(
      '',
      `**${m.source}:** ${escapeMarkdown(sourceLabel(record))}`,
      `<${record.url.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}>`,
      '',
      `**${m.color}:** ${record.color}`,
      `**${m.savedAt}:** ${new Date(record.createdAt).toISOString()}`,
    );
  });
  return `${lines.join('\n')}\n`;
}

/** Serializes complete clipboard records as a versioned JSON backup. */
export function serializeClipboardJson(
  records: readonly ClipboardRecord[],
  exportedAt = Date.now(),
): string {
  return JSON.stringify(
    {
      version: 1,
      exportedAt: new Date(exportedAt).toISOString(),
      records: sortClipboardRecordsForExport(records),
    },
    null,
    2,
  );
}

/** Creates a stable date-based export filename. */
export function createClipboardExportFilename(
  format: ClipboardExportFormat,
  date = new Date(),
): string {
  const day = [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
  return `tabloom-clipboard-${day}.${format === 'markdown' ? 'md' : 'json'}`;
}
