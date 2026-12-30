import type { SavedTab } from './types';

export interface SavedMarkdownLabels {
  title: string;
  queue: string;
  archive: string;
}

function escapeMarkdownTitle(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/[[\]]/g, '\\$&')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Builds a portable Markdown checklist of queued and archived saved tabs. */
export function buildSavedTabsMarkdown(
  tabs: readonly SavedTab[],
  labels: SavedMarkdownLabels,
): string {
  const queue = tabs.filter((tab) => !tab.completed);
  const archive = tabs.filter((tab) => tab.completed);
  const lines = [`# ${escapeMarkdownTitle(labels.title)}`, ''];

  const appendSection = (heading: string, items: readonly SavedTab[]): void => {
    lines.push(`## ${escapeMarkdownTitle(heading)} (${items.length})`, '');
    for (const tab of items) {
      const title = escapeMarkdownTitle(tab.title || tab.url);
      const date = tab.savedAt.slice(0, 10);
      lines.push(`- [${title}](${tab.url}) — ${date}`);
    }
    if (items.length > 0) lines.push('');
  };

  appendSection(labels.queue, queue);
  appendSection(labels.archive, archive);
  return `${lines.join('\n').trimEnd()}\n`;
}

/** Downloads saved tabs as a Markdown file without leaving the browser. */
export function downloadSavedTabsMarkdown(
  tabs: readonly SavedTab[],
  labels: SavedMarkdownLabels,
): void {
  const markdown = buildSavedTabsMarkdown(tabs, labels);
  const blob = new Blob([markdown], {
    type: 'text/markdown;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `tabloom-saved-${new Date().toISOString().slice(0, 10)}.md`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}