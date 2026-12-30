import { createMessages, mergeCatalog } from './catalog';
import type { MessageCatalog } from './catalog';
import { LANGUAGE_STORAGE_KEY } from '../constants';
import {
  CATALOG_LOADERS,
  ENGLISH_CATALOG,
} from './generated/catalogLoaders';
import { APP_LOCALES } from './locales';
import type { AppLanguage, LanguagePreference } from './locales';
import {
  resolveEffectiveLanguage,
  resolveLanguageStorageValue,
} from './languageLogic';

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
  searchPlaceholder: string;
  noSearchResults: string;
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
  freezeIdleTabs: string;
  freezingTabs: string;
  freezeDone: (count: number) => string;
  freezeNone: string;
  freezeError: string;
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
  cancel: string;
  bulkSelect: string;
  bulkDone: string;
  selectAllSaved: string;
  clearSavedSelection: string;
  selectedSavedCount: (count: number) => string;
  selectSavedItem: (title: string) => string;
  archiveSelected: string;
  restoreSelected: string;
  deleteSelected: string;
  confirmDeleteSelected: (count: number) => string;
  savedBulkArchived: (count: number) => string;
  savedBulkRestored: (count: number) => string;
  savedBulkDeleted: (count: number) => string;
  exportSavedMarkdown: string;
  savedExported: string;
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
  editQuickLink: (title: string) => string;
  saveQuickLinkEdit: string;
  cancelQuickLinkEdit: string;
  moveQuickLinkUp: (title: string) => string;
  moveQuickLinkDown: (title: string) => string;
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
  moveTabTo: string;
  pinGroup: (title: string) => string;
  unpinGroup: (title: string) => string;
  allWindows: string;
  windowN: (n: number) => string;
  mergeWindows: string;
  windowsMerged: string;
  palettePlaceholder: string;
  paletteEmpty: string;
  openCommandPalette: string;
  undo: string;
  exportGroupToBookmarks: (title: string) => string;
  groupExportedToBookmarks: (count: number) => string;
  matchingTabsCount: (count: number) => string;
  savedAgeShort: (days: number) => string;
  archiveStaleItems: (count: number) => string;
  staleArchived: (count: number) => string;
  sessionsTitle: string;
  saveCurrentSession: string;
  sessionNamePlaceholder: string;
  sessionSaved: string;
  sessionRestored: (count: number) => string;
  sessionDeleted: string;
  restoreSession: (name: string) => string;
  deleteSession: (name: string) => string;
  noSessions: string;
  ruleSuggested: (count: number) => string;
  createRule: string;
  ruleCreated: string;
  ruleRemoved: string;
  statsToday: string;
  todayClosed: (count: number) => string;
  todaySaved: (count: number) => string;
  focusMode: string;
  openSettings: string;
  openSidePanel: string;
  openDashboard: string;
  addCurrentPageToQuickLinks: string;
  saveCurrentPageForLater: string;
  alreadySavedForLater: string;
  savePageUnsupported: string;
  quickLinkAdded: string;
  quickLinkDuplicate: string;
  quickLinkUnsupported: string;
  importBookmarks: string;
  bookmarksImported: (count: number) => string;
  bookmarksEmpty: string;
  statsWeek: string;
  statsTrendClosed: string;
  statsTrendSaved: string;
  actionKind: string;
  actionDedupe: string;
  actionDedupeHint: string;
  actionArchiveStale: string;
  actionArchiveStaleHint: string;
  actionFreezeIdle: string;
  actionFreezeIdleHint: string;
  actionSaveSession: string;
  actionSaveSessionHint: string;
  actionToggleFocus: string;
  actionToggleFocusHint: string;
  actionOpenSettings: string;
  actionOpenSettingsHint: string;
  actionOpenRecent: string;
  actionOpenRecentHint: string;
  noStaleSaved: string;
  freezeIdleDone: (count: number) => string;
  freezeIdleNone: string;
  recentlyClosedTitle: string;
  recentlyClosedSubtitle: string;
  recentlyClosedEmpty: string;
  recentlyClosedRestore: string;
  recentlyClosedSave: string;
  recentlyClosedDelete: string;
  recentlyClosedClear: string;
  recentlyClosedRestored: (count: number) => string;
  recentlyClosedSaved: (count: number) => string;
  recentlyClosedKindTab: string;
  recentlyClosedKindGroup: string;
  recentlyClosedKindDuplicates: string;
  onboardingTitle: string;
  onboardingSubtitle: string;
  onboardingStep1Title: string;
  onboardingStep1Desc: string;
  onboardingStep2Title: string;
  onboardingStep2Desc: string;
  onboardingStep3Title: string;
  onboardingStep3Desc: string;
  onboardingStart: string;
  onboardingClose: string;
  clipboard: {
    title: string;
    count: (count: number) => string;
    today: string;
    yesterday: string;
    empty: string;
    loading: string;
    searchPlaceholder: string;
    noSearchResults: string;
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
  freezeDelayLabel: string;
  freezeDelayDescription: string;
  freezeDelayOption: (minutes: number) => string;
  freezeIgnoredTitle: string;
  freezeIgnoredDescription: string;
  emptyFreezeIgnored: string;
  clipboardPausedTitle: string;
  clipboardPausedDescription: string;
  emptyClipboardPaused: string;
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
  backupTitle: string;
  backupDescription: string;
  exportBackup: string;
  importBackup: string;
  backupImported: string;
  backupImportError: string;
  backupConfirmTitle: string;
  backupConfirmDescription: string;
  confirmImport: string;
  cancel: string;
  restoreDefaults: string;
  restoreDefaultsConfirm: string;
  confirmReset: string;
  mirrorTitle: string;
  mirrorDescription: string;
  shortcutsTitle: string;
  shortcutsDescription: string;
  shortcutsManage: string;
  replayOnboarding: string;
  shortcutsNotSet: string;
  shortcutSaveCurrentTab: string;
  shortcutGroupCurrentWindow: string;
  shortcutFreezeIdleTabs: string;
  shortcutOpenDashboard: string;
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

const MESSAGE_CACHE = new Map<AppLanguage, Messages>();

/** Catalogs already resolved in this context; English doubles as the fallback. */
const LOADED_CATALOGS: Partial<Record<AppLanguage, MessageCatalog>> = {
  en: ENGLISH_CATALOG,
};

let messageVersion = 0;
const messageListeners = new Set<() => void>();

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

function buildMessages(language: AppLanguage): Messages {
  const catalog = mergeCatalog(
    ENGLISH_CATALOG,
    LOADED_CATALOGS[language] ?? {},
  );
  const messages = deepFreeze(createMessages(catalog));
  MESSAGE_CACHE.set(language, messages);
  return messages;
}

/** Exposes instantiated locale keys for focused lazy-cache tests. */
export function getCachedMessageLanguagesForTest(): readonly AppLanguage[] {
  return [...MESSAGE_CACHE.keys()];
}

/** Clears the memoized message cache so lazy-cache tests start clean. */
export function resetMessageCacheForTest(): void {
  MESSAGE_CACHE.clear();
  for (const key of Object.keys(LOADED_CATALOGS) as AppLanguage[]) {
    if (key !== 'en') delete LOADED_CATALOGS[key];
  }
  messageVersion += 1;
}

/**
 * Returns the messages for a language without loading anything. Languages
 * whose catalog has not been fetched yet fall back to English; callers that
 * need the real translations must await {@link ensureMessages} first.
 */
export function getMessages(language: AppLanguage): Messages {
  const cached = MESSAGE_CACHE.get(language);
  if (cached) return cached;
  return buildMessages(language);
}

/**
 * Loads the locale catalog on demand, caches the result, and notifies
 * subscribers so synchronous consumers can re-render with real translations.
 */
export async function ensureMessages(language: AppLanguage): Promise<Messages> {
  const existing = LOADED_CATALOGS[language];
  if (existing !== undefined) {
    return MESSAGE_CACHE.get(language) ?? buildMessages(language);
  }

  const loader = CATALOG_LOADERS[language];
  const loaded = loader ? await loader() : { default: ENGLISH_CATALOG };
  LOADED_CATALOGS[language] = loaded.default;
  const messages = buildMessages(language);
  messageVersion += 1;
  for (const listener of messageListeners) listener();
  return messages;
}

/** Injects an already-imported catalog; used by the static content-script path. */
export function injectCatalog(
  language: AppLanguage,
  catalog: MessageCatalog,
): Messages {
  LOADED_CATALOGS[language] = catalog;
  return buildMessages(language);
}

/** Subscribes to locale loads; returns an unsubscribe function. */
export function subscribeToMessages(listener: () => void): () => void {
  messageListeners.add(listener);
  return () => {
    messageListeners.delete(listener);
  };
}

/** Changes whenever a locale catalog finishes loading. */
export function getMessageVersion(): number {
  return messageVersion;
}

/** Returns the browser UI locale with a navigator fallback outside Chrome. */
export function resolveBrowserLocale(): string | undefined {
  try {
    return chrome.i18n.getUILanguage();
  } catch {
    return navigator.language;
  }
}

/**
 * Resolves the effective language from synchronized storage and preloads its
 * catalog. Entry points await this before mounting to avoid a locale flash.
 */
export async function initMessages(): Promise<AppLanguage> {
  let preference: LanguagePreference = 'system';
  try {
    const stored = await chrome.storage.sync.get(LANGUAGE_STORAGE_KEY);
    preference = resolveLanguageStorageValue(stored[LANGUAGE_STORAGE_KEY]);
  } catch {
    // Browser language remains the safe fallback when sync storage is unavailable.
  }
  const language = resolveEffectiveLanguage(preference, resolveBrowserLocale());
  await ensureMessages(language);
  return language;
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
