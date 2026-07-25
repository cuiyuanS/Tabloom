import { describe, expect, it } from 'vitest';

import { resolveStoredTheme, resolveThemeMode } from './useTheme';

describe('theme mode resolution', () => {
  it('follows the browser preference in automatic mode', () => {
    expect(resolveThemeMode('auto', true)).toBe('dark');
    expect(resolveThemeMode('auto', false)).toBe('light');
  });

  it('keeps explicit light and dark overrides', () => {
    expect(resolveThemeMode('light', true)).toBe('light');
    expect(resolveThemeMode('dark', false)).toBe('dark');
  });

  it('returns to default theme settings when synchronized settings are removed', () => {
    expect(resolveStoredTheme(undefined)).toEqual({
      themeMode: 'auto',
      accentTheme: 'teal',
    });
    expect(resolveStoredTheme({ themeMode: 'dark', accentTheme: 'coral' })).toEqual(
      {
        themeMode: 'dark',
        accentTheme: 'coral',
      },
    );
  });
});
