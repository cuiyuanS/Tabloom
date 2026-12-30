import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  STORAGE_KEYS,
  STORAGE_SCHEMA_VERSION,
} from '../constants';
import type { CustomGroupLayout, ExtensionSettings } from '../types';
import { SAVED_TAB_RECORD_PREFIX } from '../newtab/savedTabLogic';
import {
  buildBackup,
  importBackup,
  parseBackupFile,
  validateBackup,
} from './backupService';

function backupDocument(overrides: Record<string, unknown> = {}): unknown {
  return {
    kind: 'tabloom-backup',
    version: 2,
    exportedAt: '2026-11-04T00:00:00.000Z',
    settings: { clipboardEnabled: false },
    customGroups: {
      groups: [{ id: 'work-1', title: 'Work' }],
      assignments: { 'https://example.com/a': 'custom:work-1' },
      pinned: ['github.com'],
    },
    savedTabs: [
      {
        id: 'saved-1',
        title: 'Example',
        url: 'https://example.com/a',
        savedAt: '2026-11-03T00:00:00.000Z',
      },
    ],
    namedSessions: [
      {
        id: 'session-1',
        name: 'Work',
        savedAt: '2026-11-03T00:00:00.000Z',
        windows: [
          { tabs: [{ title: 'Example', url: 'https://example.com/a' }] },
        ],
      },
    ],
    ...overrides,
  };
}

describe('backup validation', () => {
  it('normalizes a valid current backup document', () => {
    const backup = validateBackup(backupDocument());
    expect(backup).not.toBeNull();
    expect(backup?.settings.clipboardEnabled).toBe(false);
    expect(backup?.customGroups.groups).toEqual([
      { id: 'work-1', title: 'Work' },
    ]);
    expect(backup?.customGroups.pinned).toEqual(['github.com']);
    expect(backup?.savedTabs).toHaveLength(1);
    expect(backup?.namedSessions).toHaveLength(1);
  });

  it('accepts legacy version 1 backups without saved tabs or sessions', () => {
    const backup = validateBackup(
      backupDocument({
        version: 1,
        savedTabs: undefined,
        namedSessions: undefined,
      }),
    );
    expect(backup).not.toBeNull();
    expect(backup?.version).toBe(2);
    expect(backup?.savedTabs).toEqual([]);
    expect(backup?.namedSessions).toEqual([]);
  });

  it('rejects broken documents', () => {
    expect(validateBackup(null)).toBeNull();
    expect(validateBackup('nope')).toBeNull();
    expect(validateBackup(backupDocument({ kind: 'other' }))).toBeNull();
    expect(validateBackup(backupDocument({ version: 3 }))).toBeNull();
    expect(validateBackup(backupDocument({ exportedAt: 42 }))).toBeNull();
  });

  it('sanitizes hostile inner fields instead of rejecting the file', () => {
    const backup = validateBackup(
      backupDocument({
        settings: { clipboardEnabled: 'yes', themeMode: 'neon' },
        customGroups: {
          groups: [{ id: '', title: 'x' }],
          assignments: { bad: 'custom:x' },
        },
      }),
    );
    expect(backup?.settings.clipboardEnabled).toBe(true);
    expect(backup?.settings.themeMode).toBe('auto');
    expect(backup?.customGroups.groups).toEqual([]);
  });
});

describe('backup import', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('writes normalized data, replaces saved tabs, and clears stale saved keys', async () => {
    const stored: Record<string, unknown> = {
      [`${SAVED_TAB_RECORD_PREFIX}old`]: { id: 'old' },
    };
    const set = vi.fn((patch: Record<string, unknown>) => {
      Object.assign(stored, patch);
    });
    const remove = vi.fn((keys: string[]) => {
      for (const key of keys) delete stored[key];
    });
    const localSet = vi.fn();
    vi.stubGlobal('chrome', {
      storage: {
        sync: {
          get: vi.fn(() => Promise.resolve({ ...stored })),
          set,
          remove,
        },
        local: { set: localSet },
      },
    });

    const parsed = backupDocument();
    const file = new File([JSON.stringify(parsed)], 'backup.json', {
      type: 'application/json',
    });
    const restored = await importBackup(file);

    expect(restored.customGroups.groups).toHaveLength(1);
    expect(remove).toHaveBeenCalledWith([`${SAVED_TAB_RECORD_PREFIX}old`]);
    expect(set).toHaveBeenCalledOnce();
    const patch = set.mock.calls[0]?.[0] as Record<string, unknown>;
    expect(patch[STORAGE_KEYS.schemaVersion]).toBe(STORAGE_SCHEMA_VERSION);
    const settings = patch[STORAGE_KEYS.settings] as ExtensionSettings;
    expect(settings.clipboardEnabled).toBe(false);
    const layout = patch[STORAGE_KEYS.customGroups] as CustomGroupLayout;
    expect(layout.assignments['https://example.com/a']).toBe('custom:work-1');
    expect(patch[`${SAVED_TAB_RECORD_PREFIX}saved-1`]).toMatchObject({
      id: 'saved-1',
      url: 'https://example.com/a',
    });
    expect(localSet).toHaveBeenCalledWith({
      [STORAGE_KEYS.namedSessions]: [
        expect.objectContaining({ id: 'session-1', name: 'Work' }),
      ],
    });
  });

  it('parses without writing so the UI can ask for confirmation', async () => {
    const set = vi.fn();
    vi.stubGlobal('chrome', {
      storage: { sync: { get: vi.fn(), set, remove: vi.fn() } },
    });
    const file = new File([JSON.stringify(backupDocument())], 'backup.json', {
      type: 'application/json',
    });
    const backup = await parseBackupFile(file);
    expect(backup.version).toBe(2);
    expect(set).not.toHaveBeenCalled();
  });

  it('rejects invalid files without touching storage', async () => {
    const set = vi.fn();
    vi.stubGlobal('chrome', {
      storage: {
        sync: {
          get: vi.fn(() => Promise.resolve({})),
          set,
          remove: vi.fn(),
        },
        local: { set: vi.fn() },
      },
    });

    const file = new File([JSON.stringify({ kind: 'nope' })], 'bad.json', {
      type: 'application/json',
    });
    await expect(importBackup(file)).rejects.toThrow('Invalid backup');
    expect(set).not.toHaveBeenCalled();
  });

  it('builds the backup document from live storage', async () => {
    const stored: Record<string, unknown> = {
      [STORAGE_KEYS.settings]: { clipboardEnabled: true },
      [STORAGE_KEYS.customGroups]: {
        groups: [{ id: 'a', title: 'A' }],
        assignments: {},
      },
      [`${SAVED_TAB_RECORD_PREFIX}saved-1`]: {
        id: 'saved-1',
        title: 'Saved',
        url: 'https://example.com/saved',
        savedAt: '2026-11-03T00:00:00.000Z',
      },
    };
    vi.stubGlobal('chrome', {
      storage: {
        sync: {
          get: vi.fn((keys: string | string[] | null) =>
            Promise.resolve(
              keys === null
                ? { ...stored }
                : Object.fromEntries(
                    (Array.isArray(keys) ? keys : [keys]).flatMap((key) =>
                      key in stored ? [[key, stored[key]]] : [],
                    ),
                  ),
            ),
          ),
          set: vi.fn(),
        },
        local: {
          get: vi.fn((key: string) =>
            Promise.resolve(
              key === STORAGE_KEYS.namedSessions
                ? {
                    [STORAGE_KEYS.namedSessions]: [
                      {
                        id: 'session-1',
                        name: 'Work',
                        savedAt: '2026-11-03T00:00:00.000Z',
                        windows: [
                          {
                            tabs: [
                              {
                                title: 'Example',
                                url: 'https://example.com/a',
                              },
                            ],
                          },
                        ],
                      },
                    ],
                  }
                : {},
            ),
          ),
        },
      },
    });

    const backup = await buildBackup();
    expect(backup.kind).toBe('tabloom-backup');
    expect(backup.version).toBe(2);
    expect(backup.settings.clipboardEnabled).toBe(true);
    expect(backup.customGroups.groups[0]?.title).toBe('A');
    expect(backup.savedTabs[0]?.title).toBe('Saved');
    expect(backup.namedSessions[0]?.name).toBe('Work');
  });
});