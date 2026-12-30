import { describe, expect, it } from 'vitest';

import { buildShortcutRows } from './shortcutLogic';

const DEFINITIONS = [
  { name: 'save-current-tab', label: 'Save tab' },
  { name: 'open-dashboard', label: 'Open dashboard' },
];

describe('shortcut rows', () => {
  it('shows registered shortcuts and falls back for unset commands', () => {
    expect(
      buildShortcutRows(
        [
          { name: 'save-current-tab', shortcut: 'Alt+Shift+S' },
          { name: 'open-dashboard', shortcut: ' ' },
          { name: 'unknown-command', shortcut: 'Alt+X' },
        ],
        DEFINITIONS,
        'Not set',
      ),
    ).toEqual([
      {
        name: 'save-current-tab',
        label: 'Save tab',
        shortcut: 'Alt+Shift+S',
      },
      { name: 'open-dashboard', label: 'Open dashboard', shortcut: 'Not set' },
    ]);
  });

  it('uses the fallback for every row when commands are missing', () => {
    expect(buildShortcutRows([], DEFINITIONS, '未设置')).toEqual([
      { name: 'save-current-tab', label: 'Save tab', shortcut: '未设置' },
      { name: 'open-dashboard', label: 'Open dashboard', shortcut: '未设置' },
    ]);
  });
});