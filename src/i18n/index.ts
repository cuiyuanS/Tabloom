import { createMessages, mergeCatalog } from './catalog';
import type { MessageCatalog } from './catalog';
import { CATALOGS } from './generated/catalogManifest';
import { APP_LOCALES } from './locales';
import type { AppLanguage } from './locales';

export {
  APP_LOCALES,
  getTextDirection,
  isAppLanguage,
  isLanguagePreference,
  resolveLanguage,
  toChromeLocale,
} from './locales';
export type {
  AppLanguage,
  ChromeLocale,
  LanguagePreference,
  TextDirection,
} from './locales';

export interface ClipboardMessages {
  workspaceTab: string;
  clipboardTab: string;
  clipboardCount: (count: number) => string;
  enabledLabel: string;
  enabledDescription: string;
  disabledDescription: string;
  recentTitle: string;
  viewAll: string;
  historyTitle: string;
  recordCount: (count: number) => string;
  today: string;
  yesterday: string;
  empty: string;
  deleteRecord: (title: string) => string;
  openRecord: (title: string) => string;
  deleted: string;
  restored: string;
  undo: string;
  historyLoadError: string;
  openError: string;
  copied: string;
  copyFailed: string;
  pinnedTitle: string;
  copyRecord: (title: string) => string;
  copyWithSource: (title: string) => string;
  pinRecord: (title: string) => string;
  unpinRecord: (title: string) => string;
  editNote: (title: string) => string;
  addNote: (title: string) => string;
  noteLabel: string;
  notePlaceholder: string;
  saveNote: string;
  cancelNote: string;
  clearNote: string;
  noteSaved: string;
  noteError: string;
  sourceCopied: string;
  exportTitle: string;
  exportMarkdown: string;
  exportJson: string;
  exportSuccess: string;
  exportError: string;
}

export interface PopupMessages {
  appName: string;
  currentWindow: string;
  ready: string;
  windowStats: string;
  tabs: string;
  groups: string;
  noTabs: string;
  openPage: string;
  groupingTabs: string;
  organizing: string;
  groupTabs: string;
  preferences: string;
  collapseGroups: string;
  collapseGroupsDescription: string;
  autoGroupNewTabs: string;
  autoGroupDescription: string;
  autoFreezeTabs: string;
  autoFreezeDescription: string;
  manageRules: string;
  readWindowError: string;
  loadError: string;
  saveSettingError: string;
  groupError: string;
  grouped: (tabs: number, groups: number) => string;
  noMatchingTabs: string;
  clipboard: ClipboardMessages;
}

export interface NewTabMessages {
  appName: string;
  searchOpenTabs: string;
  clearSearch: string;
  refreshDashboard: string;
  browserOverview: string;
  openTabs: string;
  domains: string;
  windows: string;
  duplicates: string;
  saved: string;
  removeDuplicates: string;
  exactDuplicatesClosed: string;
  closeExtraTabs: (count: number) => string;
  extraTabsClosed: string;
  acrossWindows: string;
  liveWorkspace: string;
  openTabsByDomain: string;
  loadingOpenTabs: string;
  noMatchingTabs: string;
  noWebTabs: string;
  tryAnotherSearch: string;
  nextPageHint: string;
  tabFocused: string;
  tabClosed: string;
  savedForLater: string;
  tabsClosed: (count: number) => string;
  groupDuplicatesClosed: (title: string) => string;
  movedToArchive: string;
  restoredAndOpened: string;
  openedInNewTab: string;
  savedItemDeleted: string;
  working: string;
  duplicateBadge: (count: number) => string;
  removeGroupDuplicates: (title: string) => string;
  closeAllGroupTabs: (title: string) => string;
  saveTabForLater: (title: string) => string;
  closeTab: (title: string) => string;
  showLess: string;
  showMore: (count: number) => string;
  readingQueue: string;
  savedForLaterTitle: string;
  savedTabStatus: string;
  queue: string;
  archive: string;
  searchQueue: string;
  searchArchive: string;
  noResults: string;
  queueClear: string;
  archiveEmpty: string;
  savedSyncHint: string;
  markComplete: (title: string) => string;
  restoreAndOpen: (title: string) => string;
  openInNewTab: (title: string) => string;
  deleteSavedItem: (title: string) => string;
  loadError: string;
  actionError: string;
  launchpads: string;
  launchpadsDescription: string;
  localFiles: string;
  supportAuthor: string;
  donationTitle: string;
  donationDescription: string;
  donationEyebrow: string;
  wechatPay: string;
  alipay: string;
  scanToSupport: string;
  donationThanks: string;
  donationQrMissing: string;
  closeDonation: string;
  quickLaunch: string;
  manageQuickLinks: string;
  quickLinksTitle: string;
  quickLinksDescription: string;
  quickLinkName: string;
  quickLinkUrl: string;
  addQuickLink: string;
  removeQuickLink: (title: string) => string;
  invalidQuickLink: string;
  duplicateQuickLink: string;
  noQuickLinks: string;
  quickLinksSaved: string;
  closeQuickLinks: string;
  defaultCustomGroupTitle: string;
  dropToCreateGroup: string;
  tabMovedToGroup: (title: string) => string;
  newGroupCreated: (title: string) => string;
  groupRenamed: string;
  renameGroup: (title: string) => string;
  disbandGroup: (title: string) => string;
  groupDisbanded: string;
  openSettings: string;
  clipboard: {
    title: string;
    count: (count: number) => string;
    today: string;
    yesterday: string;
    empty: string;
    loading: string;
    openRecord: (title: string) => string;
    deleteRecord: (title: string) => string;
    deleted: string;
    restored: string;
    undo: string;
    copied: string;
    copyFailed: string;
    pinnedTitle: string;
    copyRecord: (title: string) => string;
    copyWithSource: (title: string) => string;
    pinRecord: (title: string) => string;
    unpinRecord: (title: string) => string;
    editNote: (title: string) => string;
    addNote: (title: string) => string;
    noteLabel: string;
    notePlaceholder: string;
    saveNote: string;
    cancelNote: string;
    clearNote: string;
    noteSaved: string;
    noteError: string;
    sourceCopied: string;
    exportTitle: string;
    exportMarkdown: string;
    exportJson: string;
    exportSuccess: string;
    exportError: string;
    loadError: string;
  };
}

export interface OptionsMessages {
  eyebrow: string;
  title: string;
  description: string;
  loading: string;
  loadError: string;
  saveError: string;
  saved: string;
  unsaved: string;
  appearanceTitle: string;
  appearanceDescription: string;
  themeModeLabel: string;
  themeAuto: string;
  themeLight: string;
  themeDark: string;
  accentLabel: string;
  accentTeal: string;
  accentBlue: string;
  accentCoral: string;
  accentViolet: string;
  clipboardTitle: string;
  clipboardDescription: string;
  behaviorTitle: string;
  behaviorDescription: string;
  collapseGroups: string;
  collapseGroupsDescription: string;
  autoGroupNewTabs: string;
  autoGroupDescription: string;
  autoFreezeTabs: string;
  autoFreezeDescription: string;
  ignoredTitle: string;
  ignoredDescription: string;
  blockedTitle: string;
  blockedDescription: string;
  customTitle: string;
  customDescription: string;
  domainPlaceholder: string;
  groupNamePlaceholder: string;
  addDomain: string;
  addRule: string;
  removeDomain: (domain: string) => string;
  removeRule: (domain: string) => string;
  invalidDomain: string;
  duplicateDomain: string;
  invalidRule: string;
  emptyIgnored: string;
  emptyBlocked: string;
  emptyRules: string;
  saveChanges: string;
  resetChanges: string;
  ruleCount: (count: number) => string;
  languageLabel: string;
  languageDescription: string;
}

export interface SelectionClipboardMessages {
  title: string;
  chooseColor: string;
  pageChanged: string;
  selectionTooLong: string;
  highlightedCopiedSaved: string;
  copiedSavedNoHighlight: string;
  copiedSaveFailed: string;
  highlightedSavedCopyFailed: string;
  incomplete: string;
  highlightPruned: string;
  colorNames: {
    yellow: string;
    green: string;
    blue: string;
    pink: string;
    purple: string;
  };
}

export interface ClipboardExportMessages {
  title: string;
  exportedAt: string;
  pinned: string;
  note: string;
  source: string;
  sourcePrefix: string;
  color: string;
  savedAt: string;
}

export interface Messages {
  languageControl: string;
  followBrowser: string;
  languageSearch: string;
  selectionClipboard: SelectionClipboardMessages;
  clipboardExport: ClipboardExportMessages;
  popup: PopupMessages;
  newTab: NewTabMessages;
  options: OptionsMessages;
}

function requireEnglishCatalog(): MessageCatalog {
  const catalog = CATALOGS.en;
  if (!catalog) throw new Error('English message catalog is missing.');
  return catalog;
}

const ENGLISH_CATALOG = requireEnglishCatalog();

const MESSAGE_CACHE = new Map<AppLanguage, Messages>();

function isFreezable(value: unknown): value is object {
  return (
    (typeof value === 'object' && value !== null) || typeof value === 'function'
  );
}

function deepFreeze<T>(value: T): T {
  if (!isFreezable(value)) return value;

  for (const key of Reflect.ownKeys(value)) {
    const child: unknown = Reflect.get(value, key);
    deepFreeze(child);
  }
  return Object.freeze(value);
}

/** Exposes instantiated locale keys for focused lazy-cache tests. */
export function getCachedMessageLanguagesForTest(): readonly AppLanguage[] {
  return [...MESSAGE_CACHE.keys()];
}

/** Clears the memoized message cache so lazy-cache tests start clean. */
export function resetMessageCacheForTest(): void {
  MESSAGE_CACHE.clear();
}

/** Returns the memoized messages for an application language. */
export function getMessages(language: AppLanguage): Messages {
  const cached = MESSAGE_CACHE.get(language);
  if (cached) return cached;

  const catalog = mergeCatalog(ENGLISH_CATALOG, CATALOGS[language] ?? {});
  const messages = deepFreeze(createMessages(catalog));
  MESSAGE_CACHE.set(language, messages);
  return messages;
}

const MESSAGE_KEYS = Object.fromEntries(
  APP_LOCALES.map((locale) => [locale.language, undefined]),
) as Record<AppLanguage, undefined>;

export const MESSAGES = new Proxy(MESSAGE_KEYS, {
  get(target, property, receiver): unknown {
    if (
      typeof property === 'string' &&
      Object.prototype.hasOwnProperty.call(target, property)
    ) {
      return getMessages(property as AppLanguage);
    }

    const value: unknown = Reflect.get(target, property, receiver);
    return value;
  },
}) as unknown as Readonly<Record<AppLanguage, Messages>>;

/** Returns a localized title for special and Chinese-language domain groups. */
export function getLocalizedGroupTitle(
  key: string,
  fallback: string,
  language: AppLanguage,
): string {
  if (key === '__launchpads__') return MESSAGES[language].newTab.launchpads;
  if (key === 'local-files') return MESSAGES[language].newTab.localFiles;
  if (language.startsWith('zh') && key === 'zhihu.com') return '知乎';
  if (language.startsWith('zh') && key === 'weibo.com') return '微博';
  return fallback;
}

/** Returns localized supporting text for special dashboard groups. */
export function getLocalizedGroupDomain(
  key: string,
  fallback: string,
  language: AppLanguage,
): string {
  if (key === '__launchpads__') {
    return MESSAGES[language].newTab.launchpadsDescription;
  }
  if (key === 'local-files') return MESSAGES[language].newTab.localFiles;
  return fallback;
}
