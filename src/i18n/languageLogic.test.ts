import { describe, expect, it, vi } from 'vitest';

import type { AppLanguage, LanguagePreference } from './locales';
import {
  persistAppLanguage,
  resolveEffectiveLanguage,
  resolveContentLanguageSnapshot,
  resolveLanguageStorageValue,
} from './languageLogic';

describe('language synchronization', () => {
  it('does not let an older storage snapshot overwrite a newer language event', () => {
    expect(resolveContentLanguageSnapshot('zh-CN', 'en', 0, 1)).toBe('zh-CN');
  });

  it('keeps the current system preference when storage has no valid value', () => {
    expect(resolveContentLanguageSnapshot('system', undefined, 1, 1)).toBe(
      'system',
    );
  });

  it('applies a stored system preference for the current revision', () => {
    const preference: LanguagePreference = resolveContentLanguageSnapshot(
      'en',
      'system',
      1,
      1,
    );
    expect(preference).toBe('system');
  });

  it('does not update the interface when synchronized persistence fails', async () => {
    const apply = vi.fn();

    await expect(
      persistAppLanguage(
        'zh-CN',
        () => Promise.reject(new Error('sync unavailable')),
        apply,
      ),
    ).rejects.toThrow('sync unavailable');
    expect(apply).not.toHaveBeenCalled();
  });

  it('resolves the system preference from the browser locale', () => {
    const language: AppLanguage = resolveEffectiveLanguage('system', 'ja-JP');
    expect(language).toBe('ja');
  });

  it('preserves an explicit preference over the browser locale', () => {
    expect(resolveEffectiveLanguage('fr', 'ja-JP')).toBe('fr');
  });

  it('returns to the system preference when the stored override is removed', () => {
    expect(resolveLanguageStorageValue(undefined)).toBe('system');
    expect(resolveLanguageStorageValue('invalid')).toBe('system');
    expect(resolveLanguageStorageValue('fr')).toBe('fr');
  });
});
