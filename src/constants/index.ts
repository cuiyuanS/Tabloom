import type {
  AutoFreezeDelayMinutes,
  CustomGroupLayout,
  ExtensionSettings,
  HighlightColor,
  QuickLink,
  TabGroupColor,
} from '../types';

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
  collapseGroups: false,
  autoGroupNewTabs: false,
  ignoredDomains: [],
  blockedDomains: [],
  customRules: [],
  themeMode: 'auto',
  accentTheme: 'teal',
  autoFreezeTabs: false,
  autoFreezeDelayMinutes: 30,
  autoFreezeIgnoredDomains: [],
  quickLinks: [
    { id: 'google', title: 'Google', url: 'https://www.google.com/' },
    { id: 'baidu', title: '百度', url: 'https://www.baidu.com/' },
  ],
  clipboardEnabled: true,
  clipboardPausedDomains: [],
  mirrorNativeGroups: false,
};

export const AUTO_FREEZE_DELAY_OPTIONS: readonly AutoFreezeDelayMinutes[] = [
  15, 30, 60, 120,
];

export const STORAGE_KEYS = {
  settings: 'settings',
  lastSummary: 'lastSummary',
  schemaVersion: 'schemaVersion',
  clipboardHistory: 'clipboardHistory',
  customGroups: 'customGroups',
  namedSessions: 'namedSessions',
  dailyStats: 'dailyStats',
  statsHistory: 'statsHistory',
  assignmentHints: 'assignmentHints',
  recentlyClosed: 'recentlyClosed',
  onboarding: 'tabloomOnboarding',
} as const;

/** Prefix marking a dashboard group key as a user-created custom group. */
export const CUSTOM_GROUP_KEY_PREFIX = 'custom:';
export const MAX_CUSTOM_GROUPS = 24;
export const MAX_TAB_ASSIGNMENTS = 150;
export const CUSTOM_GROUP_TITLE_LIMIT = 60;
export const MAX_URL_LENGTH = 2048;
export const MAX_PINNED_GROUPS = 12;
export const MAX_AUTO_RULES = 50;
export const SUGGEST_RULE_THRESHOLD = 3;
export const MAX_HINT_SOURCES = 120;
export const MAX_HINT_TARGETS = 20;
export const MAX_SESSIONS = 20;
export const MAX_RECENTLY_CLOSED = 30;
export const MAX_RECENTLY_CLOSED_TABS = 100;
export const MAX_SESSION_TABS = 500;
export const SESSION_NAME_LIMIT = 60;
export const SESSION_TAB_TITLE_LIMIT = 200;
export const SAVED_STALE_DAYS = 14;
export const MAX_CARD_ORDER = 200;
export const EMPTY_CUSTOM_GROUP_LAYOUT: Readonly<CustomGroupLayout> = {
  groups: [],
  assignments: {},
  pinned: [],
};

export const LANGUAGE_STORAGE_KEY = 'smartTabGroups.uiLanguage';
export const FOCUS_MODE_STORAGE_KEY = 'tabloom.focusMode';

export const STORAGE_SCHEMA_VERSION = 4;

export const CLIPBOARD_HISTORY_LIMIT = 500;
export const CLIPBOARD_LOCAL_BYTE_BUDGET = 8 * 1024 * 1024;
export const CLIPBOARD_TEXT_LIMIT = 5000;
export const CLIPBOARD_NOTE_LIMIT = 2000;
export const CLIPBOARD_PAGE_TITLE_LIMIT = 500;
export const CLIPBOARD_URL_LIMIT = 4096;
export const CLIPBOARD_RECORD_ID_LIMIT = 128;
export const HIGHLIGHT_XPATH_LIMIT = 2048;
export const HIGHLIGHT_CONTEXT_LIMIT = 80;
export const MAX_PINNED_CLIPBOARD_RECORDS = 5;
export const SYNC_ITEM_BYTE_BUDGET = 7_500;
export const SYNC_TOTAL_BYTE_BUDGET = 80 * 1024;

export const HIGHLIGHT_PALETTE: ReadonlyArray<{
  id: HighlightColor;
  value: string;
  translucent: string;
}> = [
  { id: 'yellow', value: '#ffe36e', translucent: 'rgba(255, 227, 110, 0.68)' },
  { id: 'green', value: '#9be6b4', translucent: 'rgba(155, 230, 180, 0.68)' },
  { id: 'blue', value: '#8edbed', translucent: 'rgba(142, 219, 237, 0.68)' },
  { id: 'pink', value: '#f7a8c4', translucent: 'rgba(247, 168, 196, 0.68)' },
  { id: 'purple', value: '#c7b0ee', translucent: 'rgba(199, 176, 238, 0.68)' },
] as const;

export const DEFAULT_QUICK_LINKS: readonly QuickLink[] =
  DEFAULT_SETTINGS.quickLinks;

export const KNOWN_GROUP_NAMES: Readonly<Record<string, string>> = {
  'google.com': 'Google',
  'github.com': 'GitHub',
  'zhihu.com': '知乎',
  'bilibili.com': 'Bilibili',
  'douyin.com': '抖音',
};
