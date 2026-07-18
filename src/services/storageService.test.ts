import { describe, expect, it } from 'vitest';

import { DEFAULT_SETTINGS, SYNC_ITEM_BYTE_BUDGET } from '../constants';
import { normalizeSettings } from './storageService';

describe('settings normalization', () => {
  it('rejects invalid scalar types from synchronized storage', () => {
    const settings = normalizeSettings({
      clipboardEnabled: 'false',
      autoGroupNewTabs: 1,
      themeMode: 'neon',
      accentTheme: 'unknown',
    });

    expect(settings.clipboardEnabled).toBe(DEFAULT_SETTINGS.clipboardEnabled);
    expect(settings.autoGroupNewTabs).toBe(DEFAULT_SETTINGS.autoGroupNewTabs);
    expect(settings.themeMode).toBe(DEFAULT_SETTINGS.themeMode);
    expect(settings.accentTheme).toBe(DEFAULT_SETTINGS.accentTheme);
  });

  it('bounds and filters untrusted collection fields', () => {
    const settings = normalizeSettings({
      ignoredDomains: [' Example.COM ', 42, 'a'.repeat(254)],
      customRules: [
        { domain: 'Docs.Example.com', groupName: ' Docs ' },
        { domain: '', groupName: 'Invalid' },
      ],
      quickLinks: [
        { id: 'docs', title: ' Docs ', url: 'https://example.com/docs' },
        { id: 'script', title: 'Unsafe', url: 'javascript:alert(1)' },
      ],
    });

    expect(settings.ignoredDomains).toEqual(['example.com']);
    expect(settings.customRules).toEqual([
      { domain: 'docs.example.com', groupName: 'Docs' },
    ]);
    expect(settings.quickLinks).toEqual([
      { id: 'docs', title: 'Docs', url: 'https://example.com/docs' },
    ]);
  });

  it('keeps multi-byte synchronized settings within the item budget', () => {
    const settings = normalizeSettings({
      customRules: Array.from({ length: 100 }, (_, index) => ({
        domain: `${index}.example.com`,
        groupName: '分组'.repeat(60),
      })),
      quickLinks: Array.from({ length: 50 }, (_, index) => ({
        id: `link-${index}`,
        title: '入口'.repeat(60),
        url: `https://example.com/${'a'.repeat(1900)}${index}`,
      })),
    });

    expect(
      new TextEncoder().encode(JSON.stringify(settings)).byteLength,
    ).toBeLessThanOrEqual(SYNC_ITEM_BYTE_BUDGET);
    expect(settings.quickLinks.length).toBeLessThan(50);
  });
});
