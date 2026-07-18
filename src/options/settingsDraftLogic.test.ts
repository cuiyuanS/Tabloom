import { describe, expect, it } from 'vitest';

import { DEFAULT_SETTINGS } from '../constants';
import {
  createSettingsPatch,
  mergeSettingsPreservingDirtyFields,
} from './settingsDraftLogic';

describe('options settings draft logic', () => {
  it('creates a patch containing only changed option fields', () => {
    const draft = {
      ...DEFAULT_SETTINGS,
      clipboardEnabled: false,
      themeMode: 'dark' as const,
    };

    expect(createSettingsPatch({ ...DEFAULT_SETTINGS }, draft)).toEqual({
      clipboardEnabled: false,
      themeMode: 'dark',
    });
  });

  it('merges external changes without replacing locally dirty fields', () => {
    const base = { ...DEFAULT_SETTINGS };
    const draft = { ...base, themeMode: 'dark' as const };
    const external = { ...base, clipboardEnabled: false };

    expect(mergeSettingsPreservingDirtyFields(base, draft, external)).toEqual({
      ...external,
      themeMode: 'dark',
    });
  });

  it('preserves edits made after a save request started', () => {
    const requestDraft = { ...DEFAULT_SETTINGS, clipboardEnabled: false };
    const currentDraft = { ...requestDraft, accentTheme: 'coral' as const };
    const response = { ...DEFAULT_SETTINGS, clipboardEnabled: false };

    expect(
      mergeSettingsPreservingDirtyFields(requestDraft, currentDraft, response),
    ).toEqual({ ...response, accentTheme: 'coral' });
  });
});
