import { describe, expect, it } from 'vitest';

import { buildSavedTabsMarkdown } from './savedTabExport';
import type { SavedTab } from './types';

const labels = { title: 'Saved for later', queue: 'Queue', archive: 'Archive' };

function savedTab(overrides: Partial<SavedTab>): SavedTab {
  return {
    id: 'id',
    title: 'Example',
    url: 'https://example.com/',
    savedAt: '2026-12-30T08:00:00.000Z',
    completedAt: null,
    completed: false,
    ...overrides,
  };
}

describe('saved tabs Markdown export', () => {
  it('separates queue and archive entries with escaped titles', () => {
    const markdown = buildSavedTabsMarkdown(
      [
        savedTab({
          id: '1',
          title: 'Read [later]\nsoon',
          url: 'https://example.com/a',
        }),
        savedTab({
          id: '2',
          title: 'Archived',
          url: 'https://example.com/b',
          completed: true,
          completedAt: '2026-12-30T09:00:00.000Z',
        }),
      ],
      labels,
    );

    expect(markdown).toBe(
      [
        '# Saved for later',
        '',
        '## Queue (1)',
        '',
        '- [Read \\[later\\] soon](https://example.com/a) — 2026-12-30',
        '',
        '## Archive (1)',
        '',
        '- [Archived](https://example.com/b) — 2026-12-30',
        '',
      ].join('\n'),
    );
  });

  it('keeps empty sections readable', () => {
    expect(buildSavedTabsMarkdown([], labels)).toBe(
      '# Saved for later\n\n## Queue (0)\n\n## Archive (0)\n',
    );
  });
});