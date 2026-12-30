import type { ExtensionSettings } from '../types';

export const OPTIONS_SETTING_KEYS = [
  'ignoredDomains',
  'blockedDomains',
  'customRules',
  'themeMode',
  'accentTheme',
  'clipboardEnabled',
  'collapseGroups',
  'autoGroupNewTabs',
  'autoFreezeTabs',
  'autoFreezeDelayMinutes',
  'autoFreezeIgnoredDomains',
  'clipboardPausedDomains',
  'mirrorNativeGroups',
] as const satisfies readonly (keyof ExtensionSettings)[];

function valuesEqual(left: unknown, right: unknown): boolean {
  return JSON.stringify(left) === JSON.stringify(right);
}

/** Returns only option fields changed relative to the last saved snapshot. */
export function createSettingsPatch(
  saved: ExtensionSettings,
  draft: ExtensionSettings,
): Partial<ExtensionSettings> {
  const patch: Partial<ExtensionSettings> = {};
  for (const key of OPTIONS_SETTING_KEYS) {
    if (!valuesEqual(saved[key], draft[key])) {
      Object.assign(patch, { [key]: draft[key] });
    }
  }
  return patch;
}

/** Applies external settings while retaining fields edited locally since base. */
export function mergeSettingsPreservingDirtyFields(
  base: ExtensionSettings,
  draft: ExtensionSettings,
  external: ExtensionSettings,
): ExtensionSettings {
  const merged = { ...external };
  for (const key of OPTIONS_SETTING_KEYS) {
    if (!valuesEqual(base[key], draft[key])) {
      Object.assign(merged, { [key]: draft[key] });
    }
  }
  return merged;
}
