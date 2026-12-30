import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  DEFAULT_SETTINGS,
  STORAGE_KEYS,
  STORAGE_SCHEMA_VERSION,
  SYNC_ITEM_BYTE_BUDGET,
} from '../constants';
import type { ExtensionSettings } from '../types';
import {
  addQuickLink,
  getSettings,
  migrateSettings,
  normalizeSettings,
  updateSettings,
} from './storageService';

describe('settings normalization', () => {
  afterEach(() => vi.unstubAllGlobals());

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

  it('seeds default quick links only when the field is absent', () => {
    // Fresh install: no quickLinks key at all -> ship Google/Baidu defaults.
    const fresh = normalizeSettings({});
    expect(fresh.quickLinks).toEqual(
      DEFAULT_SETTINGS.quickLinks.map((link) => ({ ...link })),
    );

    // Corrupted or cross-device sync value: explicitly null/non-array must not
    // be silently resurrected into the defaults (would overwrite real links).
    const fromNull = normalizeSettings({ quickLinks: null });
    expect(fromNull.quickLinks).toEqual([]);

    const fromScalar = normalizeSettings({ quickLinks: 'broken' });
    expect(fromScalar.quickLinks).toEqual([]);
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

  it('keeps reads pure and writes canonical data only during migration', async () => {
    const stored: Record<string, unknown> = {
      [STORAGE_KEYS.settings]: { clipboardEnabled: false, unknown: true },
      [STORAGE_KEYS.schemaVersion]: 1,
    };
    const set = vi.fn((values: Record<string, unknown>) =>
      Object.assign(stored, values),
    );
    vi.stubGlobal('chrome', {
      storage: {
        sync: {
          get: vi.fn(() => ({ ...stored })),
          set,
        },
      },
    });

    await expect(getSettings()).resolves.toMatchObject({
      clipboardEnabled: false,
    });
    expect(set).not.toHaveBeenCalled();

    await expect(migrateSettings()).resolves.toMatchObject({
      clipboardEnabled: false,
    });
    expect(set).toHaveBeenCalledOnce();
    expect(stored[STORAGE_KEYS.schemaVersion]).toBe(STORAGE_SCHEMA_VERSION);
    expect(stored[STORAGE_KEYS.settings]).not.toHaveProperty('unknown');
  });

  it('rejects a quick link instead of silently trimming existing settings', async () => {
    const settings = normalizeSettings({
      customRules: Array.from({ length: 100 }, (_, index) => ({
        domain: `${index}.example.com`,
        groupName: '分组'.repeat(60),
      })),
      quickLinks: [],
    });
    const set = vi.fn();
    vi.stubGlobal('chrome', {
      storage: {
        sync: {
          get: vi.fn(() => ({ [STORAGE_KEYS.settings]: settings })),
          set,
        },
      },
    });

    await expect(
      addQuickLink({
        id: 'large',
        title: 'Large',
        url: `https://example.com/${'a'.repeat(1900)}`,
      }),
    ).rejects.toThrow('storage limit');
    expect(set).not.toHaveBeenCalled();
  });
});

describe('updateSettings preserves untouched collections', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('does not wipe quickLinks when a patch sets it to undefined', async () => {
    const storedQuickLinks = [
      { id: 'docs', title: 'Docs', url: 'https://example.com/docs' },
      { id: 'mail', title: 'Mail', url: 'https://example.com/mail' },
    ];
    const stored: Record<string, unknown> = {
      [STORAGE_KEYS.settings]: {
        ...DEFAULT_SETTINGS,
        quickLinks: storedQuickLinks,
      },
      [STORAGE_KEYS.schemaVersion]: STORAGE_SCHEMA_VERSION,
    };
    const set = vi.fn<(arg: Record<string, unknown>) => void>();
    vi.stubGlobal('chrome', {
      storage: {
        sync: {
          get: vi.fn(() => ({ ...stored })),
          set,
        },
      },
    });

    const patch: Partial<ExtensionSettings> = {
      themeMode: 'dark',
      quickLinks: undefined,
    };
    const result = await updateSettings(patch);

    expect(result.quickLinks).toEqual(storedQuickLinks);
    expect(set).toHaveBeenCalledOnce();
    const written = (set.mock.calls[0] ?? [])[0];
    expect(
      (written?.[STORAGE_KEYS.settings] as ExtensionSettings | undefined)
        ?.quickLinks,
    ).toEqual(storedQuickLinks);
  });

  it('does not wipe quickLinks when a patch sets it to null', async () => {
    const storedQuickLinks = [
      { id: 'docs', title: 'Docs', url: 'https://example.com/docs' },
    ];
    const stored: Record<string, unknown> = {
      [STORAGE_KEYS.settings]: {
        ...DEFAULT_SETTINGS,
        quickLinks: storedQuickLinks,
      },
      [STORAGE_KEYS.schemaVersion]: STORAGE_SCHEMA_VERSION,
    };
    const set = vi.fn<(arg: Record<string, unknown>) => void>();
    vi.stubGlobal('chrome', {
      storage: {
        sync: {
          get: vi.fn(() => ({ ...stored })),
          set,
        },
      },
    });

    const patch: Partial<ExtensionSettings> = {
      themeMode: 'dark',
      quickLinks: null as unknown as ExtensionSettings['quickLinks'],
    };
    const result = await updateSettings(patch);

    expect(result.quickLinks).toEqual(storedQuickLinks);
    expect(set).toHaveBeenCalledOnce();
    const written = (set.mock.calls[0] ?? [])[0];
    expect(
      (written?.[STORAGE_KEYS.settings] as ExtensionSettings | undefined)
        ?.quickLinks,
    ).toEqual(storedQuickLinks);
  });

  it('keeps quickLinks when the patch omits the key entirely', async () => {
    const storedQuickLinks = [
      { id: 'docs', title: 'Docs', url: 'https://example.com/docs' },
    ];
    const stored: Record<string, unknown> = {
      [STORAGE_KEYS.settings]: {
        ...DEFAULT_SETTINGS,
        quickLinks: storedQuickLinks,
      },
      [STORAGE_KEYS.schemaVersion]: STORAGE_SCHEMA_VERSION,
    };
    const set = vi.fn();
    vi.stubGlobal('chrome', {
      storage: {
        sync: {
          get: vi.fn(() => ({ ...stored })),
          set,
        },
      },
    });

    const result = await updateSettings({ accentTheme: 'violet' });

    expect(result.quickLinks).toEqual(storedQuickLinks);
  });
});
