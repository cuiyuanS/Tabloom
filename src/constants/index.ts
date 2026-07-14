import type { ExtensionSettings, QuickLink, TabGroupColor } from '../types';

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
  themeMode: 'auto',
  accentTheme: 'teal',
  autoFreezeTabs: false,
  quickLinks: [
    { id: 'google', title: 'Google', url: 'https://www.google.com/' },
    { id: 'baidu', title: '百度', url: 'https://www.baidu.com/' },
  ],
};

export const STORAGE_KEYS = {
  settings: 'settings',
  lastSummary: 'lastSummary',
  schemaVersion: 'schemaVersion',
} as const;

export const STORAGE_SCHEMA_VERSION = 3;

export const DEFAULT_QUICK_LINKS: readonly QuickLink[] =
  DEFAULT_SETTINGS.quickLinks;

export const KNOWN_GROUP_NAMES: Readonly<Record<string, string>> = {
  'google.com': 'Google',
  'github.com': 'GitHub',
  'zhihu.com': '知乎',
  'bilibili.com': 'Bilibili',
  'douyin.com': '抖音',
};
