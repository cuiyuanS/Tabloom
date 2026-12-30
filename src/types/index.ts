export type TabGroupColor =
  | 'grey'
  | 'blue'
  | 'red'
  | 'yellow'
  | 'green'
  | 'pink'
  | 'purple'
  | 'cyan'
  | 'orange';

export interface BrowserTab {
  id: number;
  title: string;
  url: string;
  hostname: string;
}

export interface DomainGroup {
  domain: string;
  title: string;
  color: TabGroupColor;
  tabs: number[];
}

export interface CustomRule {
  domain: string;
  groupName: string;
}

export interface QuickLink {
  id: string;
  title: string;
  url: string;
}

/** A user-created dashboard group that tabs can be dragged into. */
export interface CustomGroup {
  id: string;
  title: string;
}

/** Persisted drag-and-drop layout: custom groups plus URL-to-group overrides. */
export interface CustomGroupLayout {
  groups: CustomGroup[];
  assignments: Record<string, string>;
  /** Group keys pinned to the top of the dashboard, in pin order. */
  pinned?: string[];
  /** Natural domain key to target group key; applied when no URL override. */
  rules?: Record<string, string>;
  /** Dashboard card keys in the user-arranged order. */
  cardOrder?: string[];
}

/** One window's worth of tabs inside a named session snapshot. */
export interface NamedSessionWindow {
  tabs: { title: string; url: string }[];
}

/** A named, restorable snapshot of every open window. */
export interface NamedSession {
  id: string;
  name: string;
  savedAt: string;
  windows: NamedSessionWindow[];
}

/** Per-day dashboard counters shown in the metrics rail. */
export interface DailyStats {
  day: string;
  closed: number;
  saved: number;
  opened: number;
}

export type ThemeMode = 'auto' | 'light' | 'dark';
export type AccentTheme = 'teal' | 'blue' | 'coral' | 'violet';
export type AutoFreezeDelayMinutes = 15 | 30 | 60 | 120;
export type HighlightColor = 'yellow' | 'green' | 'blue' | 'pink' | 'purple';

export interface ClipboardHighlightAnchor {
  xpath: string;
  exact: string;
  prefix: string;
  suffix: string;
}

export interface ClipboardRecordInput {
  text: string;
  color: HighlightColor;
  pageTitle: string;
  url: string;
  highlightAnchor?: ClipboardHighlightAnchor;
}

export interface ClipboardRecord extends ClipboardRecordInput {
  id: string;
  isPinned: boolean;
  createdAt: number;
  note?: string;
  highlightAnchor?: ClipboardHighlightAnchor;
}

export interface ClipboardDateGroup {
  key: string;
  kind: 'today' | 'yesterday' | 'date';
  date: number;
  records: ClipboardRecord[];
}

export interface ExtensionSettings {
  collapseGroups: boolean;
  autoGroupNewTabs: boolean;
  ignoredDomains: string[];
  blockedDomains: string[];
  customRules: CustomRule[];
  themeMode: ThemeMode;
  accentTheme: AccentTheme;
  autoFreezeTabs: boolean;
  autoFreezeDelayMinutes: AutoFreezeDelayMinutes;
  autoFreezeIgnoredDomains: string[];
  quickLinks: QuickLink[];
  clipboardEnabled: boolean;
  clipboardPausedDomains: string[];
  /** Apply drag-and-drop dashboard group changes to native Chrome tab groups. */
  mirrorNativeGroups: boolean;
}

export interface GroupingSummary {
  tabCount: number;
  groupCount: number;
  groupedTabCount: number;
}

export interface PopupState extends GroupingSummary {
  settings: ExtensionSettings;
}

export interface ClassificationResult {
  domain: string;
  title: string;
}

export interface Classifier {
  /** Classifies a browser tab, or returns null when it should not be grouped. */
  classify(
    tab: BrowserTab,
  ): ClassificationResult | null | Promise<ClassificationResult | null>;
}

export type RecentlyClosedKind = 'tab' | 'group' | 'duplicates';

export interface RecentlyClosedTab {
  title: string;
  url: string;
  windowId: number;
}

export interface RecentlyClosedEntry {
  id: string;
  kind: RecentlyClosedKind;
  label: string;
  tabs: RecentlyClosedTab[];
  closedAt: number;
}

export type ExtensionRequest =
  | { type: 'GROUP_CURRENT_WINDOW'; settings?: Partial<ExtensionSettings> }
  | { type: 'FREEZE_IDLE_TABS' }
  | { type: 'GET_POPUP_STATE' }
  | { type: 'GET_SETTINGS' }
  | { type: 'UPDATE_SETTINGS'; settings: Partial<ExtensionSettings> }
  | { type: 'ADD_CLIPBOARD_RECORD'; record: ClipboardRecordInput }
  | { type: 'GET_CLIPBOARD_HISTORY' }
  | { type: 'GET_RESTORABLE_CLIPBOARD_RECORDS'; url: string }
  | { type: 'DELETE_CLIPBOARD_RECORD'; id: string }
  | { type: 'RESTORE_CLIPBOARD_RECORD'; record: ClipboardRecord }
  | { type: 'TOGGLE_CLIPBOARD_PIN'; id: string }
  | { type: 'UPDATE_CLIPBOARD_NOTE'; id: string; note: string }
  | { type: 'OPEN_CLIPBOARD_SOURCE'; url: string }
  | { type: 'GET_SAVED_TABS' }
  | { type: 'ADD_SAVED_TAB'; title: string; url: string }
  | { type: 'SET_SAVED_TAB_COMPLETED'; id: string; completed: boolean }
  | { type: 'SET_SAVED_TABS_COMPLETED'; ids: string[]; completed: boolean }
  | { type: 'DELETE_SAVED_TAB'; id: string }
  | { type: 'DELETE_SAVED_TABS'; ids: string[] }
  | { type: 'ADD_QUICK_LINK'; link: QuickLink }
  | { type: 'DELETE_QUICK_LINK'; id: string };

export type ExtensionResponse<T = undefined> =
  { ok: true; data: T } | { ok: false; error: string };

/** Error type used at extension service boundaries. */
export class ExtensionError extends Error {
  public readonly code: string;

  /** Creates an extension error with a stable machine-readable code. */
  public constructor(code: string, message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = 'ExtensionError';
    this.code = code;
  }
}
