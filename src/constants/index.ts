import type { ExtensionSettings, TabGroupColor } from '../types';

export const TAB_GROUP_COLORS: readonly TabGroupColor[] = [
  'grey',
  'blue',
  'red',
  'yellow',
  'green',
  'pink',
  'purple',
  'cyan',
  'orange',
] as const;

export const DEFAULT_SETTINGS: Readonly<ExtensionSettings> = {
  rememberColors: true,
  collapseGroups: false,
  autoGroupNewTabs: false,
  ignoredDomains: [],
  blockedDomains: [],
  customRules: [],
};

export const STORAGE_KEYS = {
  settings: 'settings',
  lastSummary: 'lastSummary',
  schemaVersion: 'schemaVersion',
} as const;

export const STORAGE_SCHEMA_VERSION = 1;

export const KNOWN_GROUP_NAMES: Readonly<Record<string, string>> = {
  'google.com': 'Google',
  'github.com': 'GitHub',
  'zhihu.com': '知乎',
  'bilibili.com': 'Bilibili',
};
