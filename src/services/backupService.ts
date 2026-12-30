import {
  STORAGE_KEYS,
  STORAGE_SCHEMA_VERSION,
} from '../constants';
import type {
  CustomGroupLayout,
  ExtensionSettings,
  NamedSession,
} from '../types';
import type { SavedTab } from '../newtab/types';
import {
  getSavedTabStorageKey,
  isSavedTabStorageKey,
  LEGACY_SAVED_TAB_STORAGE_KEY,
  normalizeSavedTabs,
} from '../newtab/savedTabLogic';
import {
  getCustomGroupLayout,
  normalizeCustomGroupLayout,
} from './customGroupService';
import { getSavedTabs } from './savedTabService';
import { getNamedSessions, normalizeNamedSessions } from './sessionService';
import { getSettings, normalizeSettings } from './storageService';

export interface TabloomBackup {
  kind: 'tabloom-backup';
  version: 2;
  exportedAt: string;
  settings: ExtensionSettings;
  customGroups: CustomGroupLayout;
  savedTabs: SavedTab[];
  namedSessions: NamedSession[];
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

/** Validates an untrusted parsed backup file, or returns null. */
export function validateBackup(value: unknown): TabloomBackup | null {
  if (!isObject(value)) return null;
  if (
    value.kind !== 'tabloom-backup' ||
    (value.version !== 1 && value.version !== 2)
  ) {
    return null;
  }
  if (typeof value.exportedAt !== 'string') return null;
  const isCurrentVersion = value.version === 2;
  return {
    kind: 'tabloom-backup',
    version: 2,
    exportedAt: value.exportedAt,
    settings: normalizeSettings(value.settings),
    customGroups: normalizeCustomGroupLayout(value.customGroups),
    savedTabs: isCurrentVersion ? normalizeSavedTabs(value.savedTabs) : [],
    namedSessions: isCurrentVersion
      ? normalizeNamedSessions(value.namedSessions)
      : [],
  };
}

/** Builds the backup document from the current extension state. */
export async function buildBackup(): Promise<TabloomBackup> {
  const [settings, customGroups, savedTabs, namedSessions] = await Promise.all([
    getSettings(),
    getCustomGroupLayout(),
    getSavedTabs(),
    getNamedSessions(),
  ]);
  return {
    kind: 'tabloom-backup',
    version: 2,
    exportedAt: new Date().toISOString(),
    settings,
    customGroups,
    savedTabs,
    namedSessions,
  };
}

/** Exports settings, custom groups, reading queue, and sessions as JSON. */
export async function exportBackup(): Promise<void> {
  const backup = await buildBackup();
  const blob = new Blob([JSON.stringify(backup, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  const stamp = backup.exportedAt.slice(0, 10);
  anchor.href = objectUrl;
  anchor.download = `tabloom-backup-${stamp}.json`;
  anchor.rel = 'noopener';
  anchor.style.display = 'none';
  document.body.append(anchor);
  try {
    anchor.click();
  } finally {
    anchor.remove();
    URL.revokeObjectURL(objectUrl);
  }
}

/** Parses and validates a backup file without modifying stored data. */
export async function parseBackupFile(file: File): Promise<TabloomBackup> {
  const parsed: unknown = JSON.parse(await file.text());
  const backup = validateBackup(parsed);
  if (backup === null) {
    throw new Error('Invalid backup file.');
  }
  return backup;
}

/**
 * Replaces synchronized settings, custom groups, saved tabs, and local named
 * sessions with the backup contents.
 */
export async function applyBackup(backup: TabloomBackup): Promise<void> {
  const sync = await chrome.storage.sync.get(null);
  const staleKeys = Object.keys(sync).filter(
    (key) => isSavedTabStorageKey(key) || key === LEGACY_SAVED_TAB_STORAGE_KEY,
  );
  if (staleKeys.length > 0) {
    await chrome.storage.sync.remove(staleKeys);
  }
  const savedEntries = Object.fromEntries(
    backup.savedTabs.map((tab) => [getSavedTabStorageKey(tab.id), tab]),
  );
  await chrome.storage.sync.set({
    [STORAGE_KEYS.settings]: backup.settings,
    [STORAGE_KEYS.customGroups]: backup.customGroups,
    [STORAGE_KEYS.schemaVersion]: STORAGE_SCHEMA_VERSION,
    ...savedEntries,
  });
  await chrome.storage.local.set({
    [STORAGE_KEYS.namedSessions]: backup.namedSessions,
  });
}

/** Restores a backup file over the stored extension data. */
export async function importBackup(file: File): Promise<TabloomBackup> {
  const backup = await parseBackupFile(file);
  await applyBackup(backup);
  return backup;
}