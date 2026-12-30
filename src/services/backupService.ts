import {
  STORAGE_KEYS,
  STORAGE_SCHEMA_VERSION,
} from '../constants';
import type { CustomGroupLayout, ExtensionSettings } from '../types';
import {
  getCustomGroupLayout,
  normalizeCustomGroupLayout,
} from './customGroupService';
import { getSettings, normalizeSettings } from './storageService';

export interface TabloomBackup {
  kind: 'tabloom-backup';
  version: 1;
  exportedAt: string;
  settings: ExtensionSettings;
  customGroups: CustomGroupLayout;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

/** Validates an untrusted parsed backup file, or returns null. */
export function validateBackup(value: unknown): TabloomBackup | null {
  if (!isObject(value)) return null;
  if (value.kind !== 'tabloom-backup' || value.version !== 1) return null;
  if (typeof value.exportedAt !== 'string') return null;
  return {
    kind: 'tabloom-backup',
    version: 1,
    exportedAt: value.exportedAt,
    settings: normalizeSettings(value.settings),
    customGroups: normalizeCustomGroupLayout(value.customGroups),
  };
}

/** Builds the backup document from the current synchronized state. */
export async function buildBackup(): Promise<TabloomBackup> {
  const [settings, customGroups] = await Promise.all([
    getSettings(),
    getCustomGroupLayout(),
  ]);
  return {
    kind: 'tabloom-backup',
    version: 1,
    exportedAt: new Date().toISOString(),
    settings,
    customGroups,
  };
}

/** Exports rules, quick links, and custom groups as a JSON download. */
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

/**
 * Restores a backup file over the synchronized settings and custom groups.
 * Both stores are replaced atomically enough for the dashboard: the settings
 * key write also carries the schema version so stale local drafts resync.
 */
export async function importBackup(file: File): Promise<TabloomBackup> {
  const parsed: unknown = JSON.parse(await file.text());
  const backup = validateBackup(parsed);
  if (backup === null) {
    throw new Error('Invalid backup file.');
  }
  await chrome.storage.sync.set({
    [STORAGE_KEYS.settings]: backup.settings,
    [STORAGE_KEYS.customGroups]: backup.customGroups,
    [STORAGE_KEYS.schemaVersion]: STORAGE_SCHEMA_VERSION,
  });
  return backup;
}
