import { describe, expect, it, vi } from 'vitest';

import {
  persistAppLanguage,
  resolveEffectiveLanguage,
  resolveContentLanguageSnapshot,
} from './languageLogic';

describe('language synchronization', () => {
  it('does not let an older storage snapshot overwrite a newer language event', () => {
    expect(resolveContentLanguageSnapshot('zh-CN', 'en', 0, 1)).toBe('zh-CN');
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
    expect(resolveEffectiveLanguage('system', 'ja-JP')).toBe('ja');
  });

  it('preserves an explicit preference over the browser locale', () => {
    expect(resolveEffectiveLanguage('fr', 'ja-JP')).toBe('fr');
  });
});
