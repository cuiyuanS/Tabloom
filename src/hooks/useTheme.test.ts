import { describe, expect, it } from 'vitest';

import { resolveThemeMode } from './useTheme';

describe('theme mode resolution', () => {
  it('follows the browser preference in automatic mode', () => {
    expect(resolveThemeMode('auto', true)).toBe('dark');
    expect(resolveThemeMode('auto', false)).toBe('light');
  });

  it('keeps explicit light and dark overrides', () => {
    expect(resolveThemeMode('light', true)).toBe('light');
    expect(resolveThemeMode('dark', false)).toBe('dark');
  });
});
