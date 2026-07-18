import type { AppLanguage } from '../i18n';
import type { ClipboardRecord } from '../types';
import {
  createClipboardExportFilename,
  serializeClipboardJson,
  serializeClipboardMarkdown,
  type ClipboardExportFormat,
} from './clipboardActions';

/** Downloads a local clipboard export without requiring a remote service. */
export function downloadClipboardExport(
  records: readonly ClipboardRecord[],
  format: ClipboardExportFormat,
  language: AppLanguage,
): void {
  const content =
    format === 'json'
      ? serializeClipboardJson(records)
      : serializeClipboardMarkdown(records, language);
  const mimeType = format === 'json' ? 'application/json' : 'text/markdown';
  const blob = new Blob([content], { type: `${mimeType};charset=utf-8` });
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = objectUrl;
  anchor.download = createClipboardExportFilename(format);
  anchor.rel = 'noopener';
  anchor.style.display = 'none';
  document.body.append(anchor);
  try {
    anchor.click();
  } finally {
    anchor.remove();
    URL.revokeObjectURL(objectUrl);
  }
}
