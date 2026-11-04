import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  STORAGE_KEYS,
  STORAGE_SCHEMA_VERSION,
} from '../constants';
import type { CustomGroupLayout, ExtensionSettings } from '../types';
import { buildBackup, importBackup, validateBackup } from './backupService';

function backupDocument(overrides: Record<string, unknown> = {}): unknown {
  return {
    kind: 'tabloom-backup',
    version: 1,
    exportedAt: '2026-11-04T00:00:00.000Z',
    settings: { clipboardEnabled: false },
    customGroups: {
      groups: [{ id: 'work-1', title: 'Work' }],
      assignments: { 'https://example.com/a': 'custom:work-1' },
      pinned: ['github.com'],
    },
    ...overrides,
  };
}

describe('backup validation', () => {
  it('normalizes a valid backup document', () => {
    const backup = validateBackup(backupDocument());
    expect(backup).not.toBeNull();
    expect(backup?.settings.clipboardEnabled).toBe(false);
    expect(backup?.customGroups.groups).toEqual([{ id: 'work-1', title: 'Work' }]);
    expect(backup?.customGroups.pinned).toEqual(['github.com']);
  });

  it('rejects broken documents', () => {
    expect(validateBackup(null)).toBeNull();
    expect(validateBackup('nope')).toBeNull();
    expect(validateBackup(backupDocument({ kind: 'other' }))).toBeNull();
    expect(validateBackup(backupDocument({ version: 2 }))).toBeNull();
    expect(validateBackup(backupDocument({ exportedAt: 42 }))).toBeNull();
  });

  it('sanitizes hostile inner fields instead of rejecting the file', () => {
    const backup = validateBackup(
      backupDocument({
        settings: { clipboardEnabled: 'yes', themeMode: 'neon' },
        customGroups: { groups: [{ id: '', title: 'x' }], assignments: { bad: 'custom:x' } },
      }),
    );
    expect(backup?.settings.clipboardEnabled).toBe(true);
    expect(backup?.settings.themeMode).toBe('auto');
    expect(backup?.customGroups.groups).toEqual([]);
  });
});

describe('backup import', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('writes normalized settings and custom groups in one shot', async () => {
    const stored: Record<string, unknown> = {};
    const set = vi.fn((patch: Record<string, unknown>) => {
      Object.assign(stored, patch);
    });
    vi.stubGlobal('chrome', {
      storage: {
        sync: {
          get: vi.fn((keys: string | string[]) =>
            Promise.resolve(
              Object.fromEntries(
                (Array.isArray(keys) ? keys : [keys]).flatMap((key) =>
                  key in stored ? [[key, stored[key]]] : [],
                ),
              ),
            ),
          ),
          set,
        },
      },
    });

    const parsed = backupDocument();
    const file = new File([JSON.stringify(parsed)], 'backup.json', {
      type: 'application/json',
    });
    const restored = await importBackup(file);

    expect(restored.customGroups.groups).toHaveLength(1);
    expect(set).toHaveBeenCalledOnce();
    const patch = set.mock.calls[0]?.[0] as Record<string, unknown>;
    expect(patch[STORAGE_KEYS.schemaVersion]).toBe(STORAGE_SCHEMA_VERSION);
    const settings = patch[STORAGE_KEYS.settings] as ExtensionSettings;
    expect(settings.clipboardEnabled).toBe(false);
    const layout = patch[STORAGE_KEYS.customGroups] as CustomGroupLayout;
    expect(layout.assignments['https://example.com/a']).toBe('custom:work-1');
  });

  it('rejects invalid files without touching storage', async () => {
    const set = vi.fn((patch: Record<string, unknown>) => {
      Object.assign({}, patch);
    });
    vi.stubGlobal('chrome', {
      storage: {
        sync: {
          get: vi.fn(() => Promise.resolve({})),
          set,
        },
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
    };
    vi.stubGlobal('chrome', {
      storage: {
        sync: {
          get: vi.fn((keys: string | string[]) =>
            Promise.resolve(
              Object.fromEntries(
                (Array.isArray(keys) ? keys : [keys]).flatMap((key) =>
                  key in stored ? [[key, stored[key]]] : [],
                ),
              ),
            ),
          ),
          set: vi.fn((patch: Record<string, unknown>) => {
            Object.assign(stored, patch);
          }),
        },
      },
    });

    const backup = await buildBackup();
    expect(backup.kind).toBe('tabloom-backup');
    expect(backup.settings.clipboardEnabled).toBe(true);
    expect(backup.customGroups.groups[0]?.title).toBe('A');
  });
});
