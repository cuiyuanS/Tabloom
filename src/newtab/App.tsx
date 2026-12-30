import {
  Archive,
  ArrowUpRight,
  BookmarkPlus,
  Check,
  ChevronDown,
  ChevronUp,
  CircleX,
  Clock3,
  Coffee,
  Command,
  CopyMinus,
  Download,
  ExternalLink,
  Focus,
  Globe2,
  Github,
  History,
  LoaderCircle,
  Link2,
  ListChecks,
  Merge,
  MoreHorizontal,
  PanelRight,
  Pencil,
  Pin,
  PinOff,
  Plus,
  RefreshCw,
  QrCode,
  RotateCcw,
  Search,
  Settings2,
  Trash2,
  Ungroup,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import { useModalFocusTrap } from '../components/useModalFocusTrap';
import { copyClipboardText } from '../clipboard/copyText';
import {
  formatClipboardRecordWithSource,
  type ClipboardExportFormat,
} from '../clipboard/clipboardActions';
import { downloadClipboardExport } from '../clipboard/downloadClipboardExport';
import { normalizeClipboardRecords } from '../clipboard/clipboardLogic';
import {
  SAVED_AGE_BADGE_DAYS,
  SAVED_STALE_THRESHOLD_DAYS,
  isStaleSavedTab,
  savedAgeDays,
} from './savedTabLogic';
import {
  FOCUS_MODE_STORAGE_KEY,
  SUGGEST_RULE_THRESHOLD,
  STORAGE_KEYS,
} from '../constants';
import { useLanguage } from '../hooks/useLanguage';
import { useTheme } from '../hooks/useTheme';
import { getLocalizedGroupDomain, getLocalizedGroupTitle } from '../i18n';
import type { AppLanguage, NewTabMessages } from '../i18n';
import { getGroupIdentity, isCustomGroupKey, splitHighlight } from './newTabLogic';
import { searchCommandPalette } from './paletteLogic';
import type { PaletteAction, PaletteResult } from './paletteLogic';
import { newTabService } from '../services/newTabService';
import { completeOnboarding, shouldShowOnboarding } from '../services/onboardingService';
import { getBookmarkBarImportLinks } from '../services/bookmarkImportService';
import { recordRecentlyClosedEntry } from '../services/recentlyClosedService';
import {
  mirrorGroupRename,
  mirrorTabAssignments,
  mirrorUngroup,
} from '../services/nativeGroupMirrorService';
import { getNamedSessions } from '../services/sessionService';
import { bumpTodayStats } from '../services/statsService';
import { getSettings, normalizeSettings } from '../services/storageService';
import {
  deleteClipboardHistoryRecord,
  freezeIdleTabs,
  getClipboardHistory,
  openClipboardHistorySource,
  restoreClipboardHistoryRecord,
  toggleClipboardHistoryPin,
  updateClipboardHistoryNote,
  updateExtensionSettings,
} from '../popup/runtimeClient';
import type { ClipboardRecord } from '../types';
import { filterSavedTabs, shouldReloadNewTabSnapshot } from './newTabLogic';
import {
  createQuickLink,
  hasDuplicateQuickLink,
  moveQuickLink,
  updateQuickLink,
} from './quickLinkLogic';
import { downloadSavedTabsMarkdown } from './savedTabExport';
import { restoreClipboardRecordLocally } from '../popup/clipboardHistoryLogic';
import type {
  DashboardGroup,
  DashboardTab,
  NewTabSnapshot,
  SavedTab,
  SavedTabView,
} from './types';
import type { NamedSession, QuickLink } from '../types';
import { ClipboardPanel } from './ClipboardPanel';
import { OnboardingModal } from './OnboardingModal';
import { openTabloomSidePanel } from '../utils/sidePanel';
import { RecentlyClosedModal } from './RecentlyClosedModal';

const INITIAL_SNAPSHOT: NewTabSnapshot = {
  tabs: [],
  groups: [],
  duplicateCount: 0,
  duplicateNewTabCount: 0,
  savedTabs: [],
  quickLinks: [],
  pinnedGroups: [],
  todayStats: { day: '', closed: 0, saved: 0, opened: 0 },
  weeklyStats: [],
};

interface ToastState {
  id: number;
  message: string;
  tone: 'success' | 'error';
  action?: { label: string; onAction: () => void };
}

interface DomainCardProps {
  copy: NewTabMessages;
  group: DashboardGroup;
  language: AppLanguage;
  expanded: boolean;
  busy: string | null;
  query: string;
  draggingTab: DashboardTab | null;
  draggingCardKey: string | null;
  selectedTabIds: ReadonlySet<number>;
  allGroups: readonly DashboardGroup[];
  pinned: boolean;
  renameGroupKey: string | null;
  onToggle: () => void;
  onFocus: (tab: DashboardTab) => void;
  onToggleSelect: (tab: DashboardTab) => void;
  onClose: (tab: DashboardTab) => void;
  onSave: (tab: DashboardTab) => void;
  onCloseGroup: (group: DashboardGroup) => void;
  onDeduplicate: (group: DashboardGroup) => void;
  onDragStartTab: (tab: DashboardTab) => void;
  onDragEndTab: () => void;
  onDropTab: (tab: DashboardTab, group: DashboardGroup) => void;
  onRenameGroup: (group: DashboardGroup, title: string) => void;
  onRenameOpened: (key: string) => void;
  onDisbandGroup: (group: DashboardGroup) => void;
  onTogglePin: (group: DashboardGroup) => void;
  onCreateGroupWithTab: (tab: DashboardTab) => void;
  onExportBookmarks: (group: DashboardGroup) => void;
  onCardDragStart: (group: DashboardGroup) => void;
  onCardDragEnd: () => void;
  onCardDrop: (
    draggedKey: string,
    target: DashboardGroup,
    before: boolean,
  ) => void;
}

interface SavedPanelProps {
  copy: NewTabMessages;
  language: AppLanguage;
  tabs: SavedTab[];
  busy: string | null;
  draggingTab: DashboardTab | null;
  onComplete: (tab: SavedTab) => void;
  onRestore: (tab: SavedTab) => void;
  onOpen: (tab: SavedTab) => void;
  onDelete: (tab: SavedTab) => void;
  onDropSave: (tab: DashboardTab) => void;
  onArchiveStale: (ids: readonly string[]) => void;
  onBulkComplete: (ids: readonly string[], completed: boolean) => void;
  onBulkDelete: (ids: readonly string[]) => void;
  onToast: (message: string) => void;
}

/** Renders the cross-window tab command center. */
export function App(): React.JSX.Element {
  useTheme();
  const { language, messages } = useLanguage();
  const copy = messages.newTab;
  const copyRef = useRef(copy);
  copyRef.current = copy;
  const [snapshot, setSnapshot] = useState<NewTabSnapshot>(INITIAL_SNAPSHOT);
  const activeSavedCount = useMemo(
    () => snapshot.savedTabs.filter((tab) => !tab.completed).length,
    [snapshot.savedTabs],
  );
  const staleSavedIds = useMemo(
    () =>
      snapshot.savedTabs
        .filter((tab) => !tab.completed && isStaleSavedTab(tab))
        .map((tab) => tab.id),
    [snapshot.savedTabs],
  );
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [expandedGroups, setExpandedGroups] = useState<ReadonlySet<string>>(
    new Set(),
  );
  const [toast, setToast] = useState<ToastState | null>(null);
  const [donationOpen, setDonationOpen] = useState(false);
  const [quickLinksOpen, setQuickLinksOpen] = useState(false);
  const [draggingTab, setDraggingTab] = useState<DashboardTab | null>(null);
  const [selectedTabIds, setSelectedTabIds] = useState<ReadonlySet<number>>(
    new Set(),
  );
  const [windowFilter, setWindowFilter] = useState<number | 'all'>('all');
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [renameGroupKey, setRenameGroupKey] = useState<string | null>(null);
  const [sessionsOpen, setSessionsOpen] = useState(false);
  const [recentlyClosedOpen, setRecentlyClosedOpen] = useState(false);
  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const [draggingCardKey, setDraggingCardKey] = useState<string | null>(null);
  const [focusMode, setFocusMode] = useState(() => {
    try {
      return window.localStorage.getItem(FOCUS_MODE_STORAGE_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [clipboardEnabled, setClipboardEnabled] = useState(true);
  const [clipboardRecords, setClipboardRecords] = useState<ClipboardRecord[]>(
    [],
  );
  const [clipboardLoading, setClipboardLoading] = useState(true);
  const loadGeneration = useRef(0);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const loadClipboard = useCallback(async (): Promise<void> => {
    setClipboardLoading(true);
    try {
      const [settings, records] = await Promise.all([
        getSettings(),
        getClipboardHistory(),
      ]);
      setClipboardEnabled(settings.clipboardEnabled);
      setClipboardRecords(records);
    } catch {
      setToast({
        id: Date.now(),
        message: copyRef.current.clipboard.loadError,
        tone: 'error',
      });
    } finally {
      setClipboardLoading(false);
    }
  }, []);

  const load = useCallback(
    async (showLoader = true): Promise<boolean> => {
      const generation = ++loadGeneration.current;
      if (showLoader) {
        setLoading(true);
      }
      try {
        const nextSnapshot = await newTabService.getNewTabSnapshot();
        if (generation === loadGeneration.current) setSnapshot(nextSnapshot);
        return true;
      } catch {
        if (generation === loadGeneration.current) {
          setToast({
            id: Date.now(),
            message: copyRef.current.loadError,
            tone: 'error',
          });
        }
        return false;
      } finally {
        if (generation === loadGeneration.current) setLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    void load();
    void loadClipboard();
  }, [load, loadClipboard]);

  useEffect(() => {
    let active = true;
    shouldShowOnboarding()
      .then((show) => {
        if (active && show) setOnboardingOpen(true);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  const showModalToast = useCallback(
    (message: string, tone: 'success' | 'error' = 'success'): void => {
      setToast({ id: Date.now(), message, tone });
    },
    [],
  );

  const closeOnboarding = useCallback((): void => {
    setOnboardingOpen(false);
    void completeOnboarding();
  }, []);

  // Keep the dashboard fresh while it stays open: reload when the page regains
  // focus or when tabs change in another window, coalescing bursts of events.
  useEffect(() => {
    const REFRESH_DEBOUNCE_MS = 250;
    let timer: number | undefined;
    const scheduleRefresh = (): void => {
      if (document.visibilityState === 'hidden') return;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        void load(false);
      }, REFRESH_DEBOUNCE_MS);
    };
    const handleVisibilityChange = (): void => {
      if (document.visibilityState === 'visible') scheduleRefresh();
    };
    const handleTabEvent = (): void => scheduleRefresh();

    window.addEventListener('focus', scheduleRefresh);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    chrome.tabs.onCreated.addListener(handleTabEvent);
    chrome.tabs.onRemoved.addListener(handleTabEvent);
    chrome.tabs.onUpdated.addListener(handleTabEvent);
    chrome.tabs.onMoved.addListener(handleTabEvent);
    chrome.tabs.onActivated.addListener(handleTabEvent);
    chrome.tabs.onAttached.addListener(handleTabEvent);
    chrome.tabs.onDetached.addListener(handleTabEvent);
    chrome.tabs.onReplaced.addListener(handleTabEvent);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('focus', scheduleRefresh);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      chrome.tabs.onCreated.removeListener(handleTabEvent);
      chrome.tabs.onRemoved.removeListener(handleTabEvent);
      chrome.tabs.onUpdated.removeListener(handleTabEvent);
      chrome.tabs.onMoved.removeListener(handleTabEvent);
      chrome.tabs.onActivated.removeListener(handleTabEvent);
      chrome.tabs.onAttached.removeListener(handleTabEvent);
      chrome.tabs.onDetached.removeListener(handleTabEvent);
      chrome.tabs.onReplaced.removeListener(handleTabEvent);
    };
  }, [load]);

  useEffect(() => {
    const handleSettingsChange = (
      changes: Record<string, chrome.storage.StorageChange>,
      areaName: string,
    ): void => {
      if (areaName !== 'sync') return;
      const settingsChange = changes[STORAGE_KEYS.settings];
      // Include removed settings (newValue undefined) so clipboard/quick links
      // return to defaults instead of keeping a stale in-memory snapshot.
      if (settingsChange !== undefined) {
        const settings = normalizeSettings(settingsChange.newValue);
        setClipboardEnabled(settings.clipboardEnabled);
        setSnapshot((current) => ({
          ...current,
          quickLinks: settings.quickLinks,
        }));
      }
      if (shouldReloadNewTabSnapshot(Object.keys(changes))) {
        void load(false);
      }
    };
    chrome.storage.onChanged.addListener(handleSettingsChange);
    return () => chrome.storage.onChanged.removeListener(handleSettingsChange);
  }, [load]);

  useEffect(() => {
    const handleClipboardChange = (
      changes: Record<string, chrome.storage.StorageChange>,
      areaName: string,
    ): void => {
      if (areaName !== 'local' || !changes[STORAGE_KEYS.clipboardHistory]) {
        return;
      }
      setClipboardRecords(
        normalizeClipboardRecords(
          changes[STORAGE_KEYS.clipboardHistory]?.newValue,
        ),
      );
    };
    chrome.storage.onChanged.addListener(handleClipboardChange);
    return () => chrome.storage.onChanged.removeListener(handleClipboardChange);
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent): void => {
      const target = event.target as HTMLElement | null;
      const inField =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        (target?.isContentEditable ?? false);
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setPaletteOpen((open) => !open);
        return;
      }
      if (event.key === 'Escape') {
        if (!inField && selectedTabIds.size > 0) {
          setSelectedTabIds(new Set());
        }
        return;
      }
      if (
        event.key === '/' &&
        !inField &&
        !paletteOpen &&
        !event.ctrlKey &&
        !event.metaKey &&
        !event.altKey
      ) {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [paletteOpen, selectedTabIds.size]);

  const deleteClipboardRecord = useCallback(
    async (record: ClipboardRecord): Promise<void> => {
      const previous = clipboardRecords;
      setClipboardRecords(previous.filter(({ id }) => id !== record.id));
      try {
        await deleteClipboardHistoryRecord(record.id);
      } catch {
        try {
          setClipboardRecords(await getClipboardHistory());
        } catch {
          setClipboardRecords((current) =>
            restoreClipboardRecordLocally(current, record),
          );
        }
        setToast({
          id: Date.now(),
          message: copy.actionError,
          tone: 'error',
        });
        return;
      }
      try {
        setClipboardRecords(await getClipboardHistory());
      } catch {
        // The local storage listener still receives the authoritative mutation.
      }
      setToast({
        id: Date.now(),
        message: copy.clipboard.deleted,
        tone: 'success',
        action: {
          label: copy.clipboard.undo,
          onAction: () => {
            void (async () => {
              try {
                await restoreClipboardHistoryRecord(record);
                try {
                  setClipboardRecords(await getClipboardHistory());
                } catch {
                  // The local storage listener still receives the restored record.
                }
                setToast({
                  id: Date.now(),
                  message: copy.clipboard.restored,
                  tone: 'success',
                });
              } catch {
                setToast({
                  id: Date.now(),
                  message: copy.actionError,
                  tone: 'error',
                });
              }
            })();
          },
        },
      });
    },
    [clipboardRecords, copy.actionError, copy.clipboard],
  );

  const openClipboardRecord = useCallback(
    async (record: ClipboardRecord): Promise<void> => {
      try {
        await openClipboardHistorySource(record.url);
      } catch {
        setToast({
          id: Date.now(),
          message: copy.actionError,
          tone: 'error',
        });
      }
    },
    [copy.actionError],
  );

  const copyClipboardRecord = useCallback(
    async (record: ClipboardRecord): Promise<void> => {
      try {
        await copyClipboardText(record.text);
        setToast({
          id: Date.now(),
          message: copy.clipboard.copied,
          tone: 'success',
        });
      } catch {
        setToast({
          id: Date.now(),
          message: copy.clipboard.copyFailed,
          tone: 'error',
        });
      }
    },
    [copy.clipboard],
  );

  const copyClipboardRecordWithSource = useCallback(
    async (record: ClipboardRecord): Promise<void> => {
      try {
        await copyClipboardText(
          formatClipboardRecordWithSource(record, language),
        );
        setToast({
          id: Date.now(),
          message: copy.clipboard.sourceCopied,
          tone: 'success',
        });
      } catch {
        setToast({
          id: Date.now(),
          message: copy.clipboard.copyFailed,
          tone: 'error',
        });
      }
    },
    [copy.clipboard, language],
  );

  const saveClipboardNote = useCallback(
    async (recordId: string, note: string): Promise<void> => {
      try {
        setClipboardRecords(await updateClipboardHistoryNote(recordId, note));
        setToast({
          id: Date.now(),
          message: copy.clipboard.noteSaved,
          tone: 'success',
        });
      } catch {
        setToast({
          id: Date.now(),
          message: copy.clipboard.noteError,
          tone: 'error',
        });
        throw new Error('Unable to save clipboard note.');
      }
    },
    [copy.clipboard],
  );

  const exportClipboard = useCallback(
    (format: ClipboardExportFormat): void => {
      try {
        downloadClipboardExport(clipboardRecords, format, language);
        setToast({
          id: Date.now(),
          message: copy.clipboard.exportSuccess,
          tone: 'success',
        });
      } catch {
        setToast({
          id: Date.now(),
          message: copy.clipboard.exportError,
          tone: 'error',
        });
      }
    },
    [clipboardRecords, copy.clipboard, language],
  );

  const toggleClipboardPinRecord = useCallback(
    async (record: ClipboardRecord): Promise<void> => {
      try {
        const next = await toggleClipboardHistoryPin(record.id);
        setClipboardRecords(next);
        const updated = next.find(({ id }) => id === record.id);
        setToast({
          id: Date.now(),
          message: updated?.isPinned
            ? copy.clipboard.pinnedTitle
            : copy.clipboard.unpinRecord(record.pageTitle || record.url),
          tone: 'success',
        });
      } catch {
        setToast({
          id: Date.now(),
          message: copy.clipboard.loadError,
          tone: 'error',
        });
      }
    },
    [copy.clipboard],
  );

  useEffect(() => {
    if (toast === null) {
      return undefined;
    }
    // Actions (like undo) need a longer window to be clickable.
    const timer = window.setTimeout(() => setToast(null), toast.action ? 6000 : 2800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const windowIds = useMemo(
    () =>
      [...new Set(snapshot.tabs.map((tab) => tab.windowId))].sort(
        (left, right) => left - right,
      ),
    [snapshot.tabs],
  );

  // Drop the window filter once its window no longer exists (closed/merged).
  useEffect(() => {
    if (windowFilter !== 'all' && !windowIds.includes(windowFilter)) {
      setWindowFilter('all');
    }
  }, [windowFilter, windowIds]);

  // Prune selected ids that no longer exist so counts and drags stay honest.
  useEffect(() => {
    setSelectedTabIds((current) => {
      if (current.size === 0) return current;
      const live = new Set(snapshot.tabs.map((tab) => tab.id));
      const next = new Set([...current].filter((id) => live.has(id)));
      return next.size === current.size ? current : next;
    });
  }, [snapshot.tabs]);

  const visibleGroups = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return snapshot.groups
      .filter((group) =>
        windowFilter === 'all'
          ? true
          : group.tabs.some((tab) => tab.windowId === windowFilter),
      )
      .filter((group) => {
        if (normalized.length === 0) {
          return true;
        }
        const localizedTitle = getLocalizedGroupTitle(
          group.key,
          group.title,
          language,
        );
        return (
          localizedTitle.toLowerCase().includes(normalized) ||
          group.title.toLowerCase().includes(normalized) ||
          group.domain.toLowerCase().includes(normalized) ||
          group.tabs.some(
            (tab) =>
              tab.title.toLowerCase().includes(normalized) ||
              tab.url.toLowerCase().includes(normalized),
          )
        );
      });
  }, [language, query, snapshot.groups, windowFilter]);

  const matchingTabCount = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (normalized.length === 0) return snapshot.tabs.length;
    return visibleGroups.reduce(
      (total, group) =>
        total +
        group.tabs.filter(
          (tab) =>
            tab.title.toLowerCase().includes(normalized) ||
            tab.url.toLowerCase().includes(normalized),
        ).length,
      0,
    );
  }, [query, snapshot.tabs.length, visibleGroups]);

  const runAction = useCallback(
    async (
      key: string,
      action: () => Promise<string | void>,
      success: string | null,
      failure = copy.actionError,
      toastAction?: { label: string; onAction: () => void },
    ): Promise<boolean> => {
      setBusy(key);
      try {
        const override = await action();
        const refreshed = await load(false);
        if (refreshed && success !== null) {
          setToast({
            id: Date.now(),
            message: typeof override === 'string' ? override : success,
            tone: 'success',
            action: toastAction,
          });
        }
        return true;
      } catch {
        setToast({
          id: Date.now(),
          message: failure,
          tone: 'error',
        });
        return false;
      } finally {
        setBusy(null);
      }
    },
    [copy.actionError, load],
  );

  const undoAction = (
    closed: readonly { url: string; windowId: number }[],
  ): { label: string; onAction: () => void } => ({
    label: copyRef.current.undo,
    onAction: () => {
      void newTabService
        .reopenClosedTabs(closed)
        .then(() => load(false))
        .catch(() => {
          setToast({
            id: Date.now(),
            message: copyRef.current.actionError,
            tone: 'error',
          });
        });
    },
  });

  const handleDropTab = useCallback(
    (tab: DashboardTab, target: DashboardGroup): void => {
      setDraggingTab(null);
      const movingTabs = selectedTabIds.has(tab.id)
        ? snapshot.tabs.filter((candidate) => selectedTabIds.has(candidate.id))
        : [tab];
      const movers = movingTabs.filter(
        (candidate) =>
          !target.tabs.some((member) => member.id === candidate.id),
      );
      if (movers.length === 0) {
        return;
      }
      const targetTitle = getLocalizedGroupTitle(
        target.key,
        target.title,
        language,
      );
      let removedRule = false;
      void runAction(
        `assign-${target.key}-${movers.length}`,
        async () => {
          for (const mover of movers) {
            const result = await newTabService.assignDashboardTabToGroup(
              mover.url,
              target.key,
            );
            if (result.ruleRemoved) removedRule = true;
          }
          await mirrorTabAssignments(movers, targetTitle);
        },
        copyRef.current.tabMovedToGroup(targetTitle),
      ).then((succeeded) => {
        if (!succeeded) return;
        if (removedRule) {
          setToast({
            id: Date.now(),
            message: copyRef.current.ruleRemoved,
            tone: 'success',
          });
          return;
        }
        // Learn from repeated single-tab drags and offer an auto rule once.
        if (movers.length !== 1) return;
        const firstMover = movers[0];
        if (firstMover === undefined) return;
        const sourceKey = getGroupIdentity(firstMover.url)?.key;
        if (sourceKey === undefined || sourceKey === target.key) return;
        void newTabService
          .evaluateDashboardRuleSuggestion(sourceKey, target.key)
          .then(({ suggest }) => {
            if (!suggest) return;
            setToast({
              id: Date.now(),
              message: copyRef.current.ruleSuggested(SUGGEST_RULE_THRESHOLD),
              tone: 'success',
              action: {
                label: copyRef.current.createRule,
                onAction: () => {
                  void newTabService
                    .createDashboardAutoAssignRule(sourceKey, target.key)
                    .then(() => {
                      setToast({
                        id: Date.now(),
                        message: copyRef.current.ruleCreated,
                        tone: 'success',
                      });
                    })
                    .catch(() => {
                      setToast({
                        id: Date.now(),
                        message: copyRef.current.actionError,
                        tone: 'error',
                      });
                    });
                },
              },
            });
          })
          .catch(() => undefined);
      });
      setSelectedTabIds(new Set());
    },
    [language, runAction, selectedTabIds, snapshot.tabs],
  );

  const handleCreateGroupDrop = useCallback(
    (tab: DashboardTab): void => {
      setDraggingTab(null);
      const groupId = crypto.randomUUID();
      const title = copyRef.current.defaultCustomGroupTitle;
      void runAction(
        `create-group-${tab.id}`,
        async () => {
          await newTabService.createCustomGroupWithTab(groupId, title, tab.url);
          await mirrorTabAssignments([tab], title);
        },
        copyRef.current.newGroupCreated(title),
      ).then((succeeded) => {
        if (succeeded) {
          // Jump straight into renaming so the new group gets a real name.
          setRenameGroupKey(`custom:${groupId}`);
        }
      });
    },
    [runAction],
  );

  const handleRenameGroup = useCallback(
    (group: DashboardGroup, title: string): void => {
      const previousTitle = group.title;
      void runAction(
        `rename-${group.key}`,
        async () => {
          await newTabService.renameDashboardCustomGroup(group.key, title);
          await mirrorGroupRename(previousTitle, title);
        },
        copyRef.current.groupRenamed,
      );
    },
    [runAction],
  );

  const handleDisbandGroup = useCallback(
    (group: DashboardGroup): void => {
      void runAction(
        `disband-${group.key}`,
        async () => {
          await newTabService.disbandDashboardCustomGroup(group.key);
          await mirrorUngroup(group.tabs);
        },
        copyRef.current.groupDisbanded,
      );
    },
    [runAction],
  );

  const handleTogglePin = useCallback(
    (group: DashboardGroup): void => {
      const pinned = snapshot.pinnedGroups.includes(group.key);
      const label = getLocalizedGroupTitle(group.key, group.title, language);
      void runAction(
        `pin-${group.key}`,
        async () => {
          await newTabService.toggleDashboardGroupPin(group.key);
        },
        pinned
          ? copyRef.current.unpinGroup(label)
          : copyRef.current.pinGroup(label),
      );
    },
    [language, runAction, snapshot.pinnedGroups],
  );

  const handleExportBookmarks = useCallback(
    (group: DashboardGroup): void => {
      const title = getLocalizedGroupTitle(group.key, group.title, language);
      void runAction(
        `export-${group.key}`,
        async () => {
          const created = await newTabService.exportGroupToBookmarks(
            title,
            group.tabs,
          );
          if (created === 0) {
            throw new Error('No bookmarkable tabs in this group.');
          }
        },
        copyRef.current.groupExportedToBookmarks(group.tabs.length),
      );
    },
    [language, runAction],
  );

  const handleArchiveStale = useCallback(
    (ids: readonly string[]): void => {
      void runAction(
        'archive-stale',
        () => newTabService.setSavedTabsCompleted(ids, true),
        copyRef.current.staleArchived(ids.length),
      );
    },
    [runAction],
  );

  const handleBulkCompleteSaved = useCallback(
    (ids: readonly string[], completed: boolean): void => {
      if (ids.length === 0) return;
      void runAction(
        `saved-bulk-${completed ? 'archive' : 'restore'}-${ids.length}`,
        () => newTabService.setSavedTabsCompleted(ids, completed),
        completed
          ? copyRef.current.savedBulkArchived(ids.length)
          : copyRef.current.savedBulkRestored(ids.length),
      );
    },
    [runAction],
  );

  const handleBulkDeleteSaved = useCallback(
    (ids: readonly string[]): void => {
      if (ids.length === 0) return;
      void runAction(
        `saved-bulk-delete-${ids.length}`,
        () => newTabService.deleteSavedTabs(ids),
        copyRef.current.savedBulkDeleted(ids.length),
      );
    },
    [runAction],
  );

  const handleRemoveDuplicates = useCallback((): void => {
    const closedHolder: {
      url: string;
      windowId: number;
      title: string;
    }[] = [];
    void runAction(
      'duplicates',
      async () => {
        const result = await newTabService.closeExactDuplicates();
        closedHolder.push(...result.closed);
        await bumpTodayStats({ closed: result.count });
        void recordRecentlyClosedEntry({
          kind: 'duplicates',
          label: copyRef.current.removeDuplicates,
          tabs: result.closed,
        }).catch(() => undefined);
      },
      copyRef.current.exactDuplicatesClosed,
      undefined,
      {
        label: copyRef.current.undo,
        onAction: () => {
          void newTabService
            .reopenClosedTabs(closedHolder)
            .then(() => load(false))
            .catch(() => {
              setToast({
                id: Date.now(),
                message: copyRef.current.actionError,
                tone: 'error',
              });
            });
        },
      },
    );
  }, [load, runAction]);

  const handleCardDrop = useCallback(
    (draggedKey: string, target: DashboardGroup, before: boolean): void => {
      setDraggingCardKey(null);
      const from = snapshot.groups.findIndex(
        (group) => group.key === draggedKey,
      );
      const to = snapshot.groups.findIndex((group) => group.key === target.key);
      if (from === -1 || to === -1 || from === to) {
        return;
      }

      // Two pinned cards: reorder the pin sequence itself, the card order
      // never outranks it.
      const draggedPinned = snapshot.pinnedGroups.includes(draggedKey);
      const targetPinned = snapshot.pinnedGroups.includes(target.key);
      if (draggedPinned && targetPinned) {
        const pinned = [...snapshot.pinnedGroups];
        const pinnedFrom = pinned.indexOf(draggedKey);
        pinned.splice(pinnedFrom, 1);
        const pinnedTo = pinned.indexOf(target.key);
        pinned.splice(pinnedTo + (before ? 0 : 1), 0, draggedKey);
        void runAction(
          `pin-order-${draggedKey}`,
          async () => {
            await newTabService.setDashboardPinnedOrder(pinned);
          },
          null,
        );
        return;
      }

      const order = snapshot.groups.map((group) => group.key);
      order.splice(from, 1);
      const insertAt = order.indexOf(target.key) + (before ? 0 : 1);
      order.splice(insertAt, 0, draggedKey);
      void runAction(
        `order-${draggedKey}`,
        async () => {
          await newTabService.setDashboardCardOrder(order);
        },
        null,
      );
    },
    [runAction, snapshot.groups, snapshot.pinnedGroups],
  );

  const handleDropSave = useCallback(
    (tab: DashboardTab): void => {
      setDraggingTab(null);
      const saving = selectedTabIds.has(tab.id)
        ? snapshot.tabs.filter((candidate) => selectedTabIds.has(candidate.id))
        : [tab];
      setSelectedTabIds(new Set());
      void runAction(
        `save-drop-${tab.id}`,
        async () => {
          let added = 0;
          for (const candidate of saving) {
            if (await newTabService.saveTabForLater(candidate)) added += 1;
          }
          if (added > 0) await bumpTodayStats({ saved: added });
          if (added === 0) return copyRef.current.alreadySavedForLater;
          return;
        },
        copyRef.current.savedForLater,
      );
    },
    [runAction, selectedTabIds, snapshot.tabs],
  );

  const handleToggleSelect = useCallback((tab: DashboardTab): void => {
    setSelectedTabIds((current) => {
      const next = new Set(current);
      if (next.has(tab.id)) next.delete(tab.id);
      else next.add(tab.id);
      return next;
    });
  }, []);

  const toggleFocusMode = useCallback((): void => {
    setFocusMode((current) => {
      const next = !current;
      try {
        window.localStorage.setItem(FOCUS_MODE_STORAGE_KEY, next ? '1' : '0');
      } catch {
        // Private mode may block storage; the toggle still works per render.
      }
      return next;
    });
  }, []);

  const paletteActions = useMemo<PaletteAction[]>(
    () => [
      {
        id: 'dedupe',
        title: copy.actionDedupe,
        subtitle: copy.actionDedupeHint,
        keywords: ['duplicate', 'cleanup', '去重', '清理'],
      },
      {
        id: 'archive-stale',
        title: copy.actionArchiveStale,
        subtitle: copy.actionArchiveStaleHint,
        keywords: ['stale', 'archive', '过期', '归档'],
      },
      {
        id: 'freeze-idle',
        title: copy.actionFreezeIdle,
        subtitle: copy.actionFreezeIdleHint,
        keywords: ['freeze', 'memory', 'sleep', '冻结', '内存'],
      },
      {
        id: 'save-session',
        title: copy.actionSaveSession,
        subtitle: copy.actionSaveSessionHint,
        keywords: ['session', 'snapshot', 'save', '会话', '快照'],
      },
      {
        id: 'toggle-focus',
        title: copy.actionToggleFocus,
        subtitle: copy.actionToggleFocusHint,
        keywords: ['focus', 'zen', '专注'],
      },
      {
        id: 'open-recent',
        title: copy.actionOpenRecent,
        subtitle: copy.actionOpenRecentHint,
        keywords: ['recent', 'closed', 'restore', '最近', '恢复'],
      },
      {
        id: 'open-settings',
        title: copy.actionOpenSettings,
        subtitle: copy.actionOpenSettingsHint,
        keywords: ['settings', 'options', 'preferences', '设置'],
      },
    ],
    [copy],
  );

  const handlePaletteAction = useCallback(
    (actionId: string): void => {
      setPaletteOpen(false);
      if (actionId === 'dedupe') {
        handleRemoveDuplicates();
        return;
      }
      if (actionId === 'archive-stale') {
        if (staleSavedIds.length === 0) {
          setToast({
            id: Date.now(),
            message: copyRef.current.noStaleSaved,
            tone: 'success',
          });
          return;
        }
        handleArchiveStale(staleSavedIds);
        return;
      }
      if (actionId === 'freeze-idle') {
        void (async () => {
          setBusy('palette-freeze');
          try {
            const count = await freezeIdleTabs();
            await load(false);
            setToast({
              id: Date.now(),
              message:
                count > 0
                  ? copyRef.current.freezeIdleDone(count)
                  : copyRef.current.freezeIdleNone,
              tone: 'success',
            });
          } catch {
            setToast({
              id: Date.now(),
              message: copyRef.current.actionError,
              tone: 'error',
            });
          } finally {
            setBusy(null);
          }
        })();
        return;
      }
      if (actionId === 'save-session') {
        const fallback = new Intl.DateTimeFormat(language, {
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        }).format(new Date());
        void runAction(
          'palette-save-session',
          async () => {
            await newTabService.saveDashboardSession(
              crypto.randomUUID(),
              fallback,
            );
          },
          copyRef.current.sessionSaved,
        );
        return;
      }
      if (actionId === 'toggle-focus') {
        toggleFocusMode();
        return;
      }
      if (actionId === 'open-recent') {
        setRecentlyClosedOpen(true);
        return;
      }
      if (actionId === 'open-settings') {
        void chrome.runtime.openOptionsPage();
      }
    },
    [
      handleArchiveStale,
      handleRemoveDuplicates,
      language,
      load,
      runAction,
      staleSavedIds,
      toggleFocusMode,
    ],
  );

  const date = useMemo(
    () =>
      new Intl.DateTimeFormat(language, {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      }).format(new Date()),
    [language],
  );
  const trendMax = useMemo(
    () =>
      Math.max(
        1,
        ...snapshot.weeklyStats.map((day) =>
          Math.max(day.closed, day.saved),
        ),
      ),
    [snapshot.weeklyStats],
  );

  return (
    <main className={`command-center${focusMode ? ' focus-mode' : ''}`}>
      <header className="command-header">
        <div className="wordmark" aria-label={copy.appName}>
          <span className="wordmark-glyph">
            <span />
            <span />
            <span />
          </span>
          <span>{copy.appName}</span>
        </div>
        <label className="command-search">
          <Search aria-hidden="true" />
          <input
            ref={searchInputRef}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key !== 'Enter') return;
              const first = visibleGroups[0]?.tabs[0];
              if (first === undefined) return;
              event.preventDefault();
              void runAction(
                `search-focus-${first.id}`,
                () => newTabService.focusDashboardTab(first),
                copy.tabFocused,
              );
            }}
            placeholder={copy.searchOpenTabs}
            aria-label={copy.searchOpenTabs}
          />
          {query.length > 0 ? (
            <button
              type="button"
              title={copy.clearSearch}
              aria-label={copy.clearSearch}
              onClick={() => setQuery('')}
            >
              <X />
            </button>
          ) : null}
        </label>
        <div className="header-meta">
          <span>{date}</span>
          <button
            className={`icon-button${focusMode ? ' active' : ''}`}
            type="button"
            title={copy.focusMode}
            aria-label={copy.focusMode}
            aria-pressed={focusMode}
            onClick={toggleFocusMode}
          >
            <Focus />
          </button>
          <button
            className="icon-button"
            type="button"
            title={copy.openCommandPalette}
            aria-label={copy.openCommandPalette}
            onClick={() => setPaletteOpen(true)}
          >
            <Command />
          </button>
          <button
            className="icon-button"
            type="button"
            title={copy.openSidePanel}
            aria-label={copy.openSidePanel}
            onClick={() => {
              void openTabloomSidePanel().catch(() => {
                setToast({
                  id: Date.now(),
                  message: copy.actionError,
                  tone: 'error',
                });
              });
            }}
          >
            <PanelRight />
          </button>
          <button
            className="icon-button"
            type="button"
            title={copy.recentlyClosedTitle}
            aria-label={copy.recentlyClosedTitle}
            onClick={() => setRecentlyClosedOpen(true)}
          >
            <Clock3 />
          </button>
          <a
            className="icon-button"
            href="https://github.com/cuiyuanS/Tabloom"
            title="GitHub repository"
            aria-label="GitHub repository"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Github />
          </a>
          <button
            className="icon-button"
            type="button"
            title={copy.openSettings}
            aria-label={copy.openSettings}
            onClick={() => void chrome.runtime.openOptionsPage()}
          >
            <Settings2 />
          </button>
          <button
            className="icon-button coffee-button"
            type="button"
            title={copy.supportAuthor}
            aria-label={copy.supportAuthor}
            onClick={() => setDonationOpen(true)}
          >
            <Coffee />
          </button>
          <button
            className="icon-button"
            type="button"
            title={copy.refreshDashboard}
            aria-label={copy.refreshDashboard}
            disabled={loading || busy !== null}
            onClick={() => {
              void load();
            }}
          >
            <RefreshCw className={loading ? 'spin' : ''} />
          </button>
        </div>
      </header>

      <aside className="metrics-rail" aria-label={copy.browserOverview}>
        <div className="metric-primary">
          <span>{copy.openTabs}</span>
          <strong>{loading ? '--' : snapshot.tabs.length}</strong>
        </div>
        <dl className="metric-list">
          <div>
            <dt>{copy.domains}</dt>
            <dd>{snapshot.groups.length}</dd>
          </div>
          <div>
            <dt>{copy.windows}</dt>
            <dd>{new Set(snapshot.tabs.map((tab) => tab.windowId)).size}</dd>
          </div>
          <div>
            <dt>{copy.duplicates}</dt>
            <dd>{snapshot.duplicateCount}</dd>
          </div>
          <div>
            <dt>{copy.saved}</dt>
            <dd>{activeSavedCount}</dd>
          </div>
          <div>
            <dt>{copy.statsToday}</dt>
            <dd>
              {copy.todayClosed(snapshot.todayStats.closed)} ·{' '}
              {copy.todaySaved(snapshot.todayStats.saved)}
            </dd>
          </div>
        </dl>
        {snapshot.weeklyStats.length > 0 ? (
          <div className="rail-trend" aria-label={copy.statsWeek}>
            <div className="rail-trend-head">
              <span>{copy.statsWeek}</span>
              <div className="rail-trend-legend" aria-hidden="true">
                <span>
                  <i className="closed" />
                  {copy.statsTrendClosed}
                </span>
                <span>
                  <i className="saved" />
                  {copy.statsTrendSaved}
                </span>
              </div>
            </div>
            <div className="rail-trend-bars">
              {snapshot.weeklyStats.map((day) => {
                const label = `${day.day}: ${copy.todayClosed(day.closed)}, ${copy.todaySaved(day.saved)}`;
                return (
                  <div
                    className="rail-trend-day"
                    key={day.day}
                    title={label}
                    aria-label={label}
                  >
                    <div className="rail-trend-column" aria-hidden="true">
                      <span
                        className="rail-trend-bar closed"
                        style={{
                          height: `${Math.max(4, Math.round((day.closed / trendMax) * 100))}%`,
                        }}
                      />
                      <span
                        className="rail-trend-bar saved"
                        style={{
                          height: `${Math.max(4, Math.round((day.saved / trendMax) * 100))}%`,
                        }}
                      />
                    </div>
                    <small>{day.day.slice(5).replace('-', '/')}</small>
                  </div>
                );
              })}
            </div>
          </div>
        ) : null}
        <div className="rail-actions">
          {windowIds.length > 1 ? (
            <button
              className="rail-action"
              type="button"
              disabled={busy !== null}
              onClick={() => {
                void runAction(
                  'merge-windows',
                  async () => {
                    await newTabService.mergeAllWindows();
                  },
                  copy.windowsMerged,
                );
              }}
            >
              <Merge /> {copy.mergeWindows}
            </button>
          ) : null}
          <button
            className="rail-action"
            type="button"
            disabled={busy !== null}
            onClick={() => setSessionsOpen(true)}
          >
            <History /> {copy.sessionsTitle}
          </button>
          {snapshot.duplicateCount > 0 ? (
            <button
              className="rail-action accent"
              type="button"
              disabled={busy !== null}
              onClick={handleRemoveDuplicates}
            >
              <CopyMinus /> {copy.removeDuplicates}
            </button>
          ) : null}
          {snapshot.duplicateNewTabCount > 0 ? (
            <button
              className="rail-action coral"
              type="button"
              disabled={busy !== null}
              onClick={() => {
                void runAction(
                  'new-tabs',
                  async () => {
                    await newTabService.closeExtraNewTabs();
                  },
                  copy.extraTabsClosed,
                );
              }}
            >
              <CircleX /> {copy.closeExtraTabs(snapshot.duplicateNewTabCount)}
            </button>
          ) : null}
        </div>
        <p className="rail-note">{copy.acrossWindows}</p>
      </aside>

      <section className="workspace" aria-labelledby="open-tabs-heading">
        <QuickLaunch
          copy={copy}
          links={snapshot.quickLinks}
          onOpen={(link) => void newTabService.openQuickLink(link)}
          onManage={() => setQuickLinksOpen(true)}
        />
        <div className="section-heading">
          <div>
            <span className="eyebrow">{copy.liveWorkspace}</span>
            <h1 id="open-tabs-heading">{copy.openTabsByDomain}</h1>
          </div>
          <div className="heading-tools">
            {windowIds.length > 1 ? (
              <label className="window-filter">
                <select
                  value={windowFilter === 'all' ? 'all' : String(windowFilter)}
                  aria-label={copy.allWindows}
                  onChange={(event) => {
                    const value = event.target.value;
                    setWindowFilter(value === 'all' ? 'all' : Number(value));
                  }}
                >
                  <option value="all">{copy.allWindows}</option>
                  {windowIds.map((id, index) => (
                    <option key={id} value={id}>
                      {copy.windowN(index + 1)}
                    </option>
                  ))}
                </select>
              </label>
            ) : null}
            <span className="result-count">
              {visibleGroups.length} / {snapshot.groups.length}
              {query.trim().length > 0
                ? ` · ${copy.matchingTabsCount(matchingTabCount)}`
                : ''}
            </span>
          </div>
        </div>

        {loading ? (
          <div className="loading-grid" aria-label={copy.loadingOpenTabs}>
            {[0, 1, 2, 3].map((item) => (
              <div className="loading-card" key={item} />
            ))}
          </div>
        ) : visibleGroups.length === 0 ? (
          <div className="empty-state">
            <Globe2 />
            <strong>
              {query.length > 0 ? copy.noMatchingTabs : copy.noWebTabs}
            </strong>
            <span>
              {query.length > 0 ? copy.tryAnotherSearch : copy.nextPageHint}
            </span>
          </div>
        ) : (
          <div className={`domain-grid${draggingTab !== null ? ' is-dragging' : ''}`}>
            {visibleGroups.map((group) => (
              <DomainCard
                copy={copy}
                key={group.key}
                group={group}
                language={language}
                expanded={expandedGroups.has(group.key)}
                busy={busy}
                query={query}
                draggingTab={draggingTab}
                draggingCardKey={draggingCardKey}
                selectedTabIds={selectedTabIds}
                allGroups={visibleGroups}
                pinned={snapshot.pinnedGroups.includes(group.key)}
                renameGroupKey={renameGroupKey}
                onToggle={() => {
                  setExpandedGroups((current) => {
                    const next = new Set(current);
                    if (next.has(group.key)) next.delete(group.key);
                    else next.add(group.key);
                    return next;
                  });
                }}
                onFocus={(tab) => {
                  void runAction(
                    `focus-${tab.id}`,
                    () => newTabService.focusDashboardTab(tab),
                    copy.tabFocused,
                  );
                }}
                onToggleSelect={handleToggleSelect}
                onClose={(tab) => {
                  void bumpTodayStats({ closed: 1 });
                  void runAction(
                    `close-${tab.id}`,
                    async () => {
                      await newTabService.closeDashboardTabs([tab.id]);
                      void recordRecentlyClosedEntry({
                        kind: 'tab',
                        label: tab.title || tab.hostname || tab.url,
                        tabs: [
                          {
                            title: tab.title,
                            url: tab.url,
                            windowId: tab.windowId,
                          },
                        ],
                      }).catch(() => undefined);
                    },
                    copy.tabClosed,
                    undefined,
                    undoAction([{ url: tab.url, windowId: tab.windowId }]),
                  );
                }}
                onSave={(tab) => {
                  void runAction(
                    `save-${tab.id}`,
                    async () => {
                      const added = await newTabService.saveTabForLater(tab);
                      if (added) {
                        await bumpTodayStats({ saved: 1 });
                        return;
                      }
                      return copyRef.current.alreadySavedForLater;
                    },
                    copy.savedForLater,
                  );
                }}
                onCloseGroup={(selected) => {
                  const groupLabel = getLocalizedGroupTitle(
                    selected.key,
                    selected.title,
                    language,
                  );
                  void bumpTodayStats({ closed: selected.tabs.length });
                  void runAction(
                    `group-${selected.key}`,
                    async () => {
                      await newTabService.closeDashboardTabs(
                        selected.tabs.map((tab) => tab.id),
                      );
                      void recordRecentlyClosedEntry({
                        kind: 'group',
                        label: groupLabel,
                        tabs: selected.tabs.map(({ title, url, windowId }) => ({
                          title,
                          url,
                          windowId,
                        })),
                      }).catch(() => undefined);
                    },
                    copy.tabsClosed(selected.tabs.length),
                    undefined,
                    undoAction(
                      selected.tabs.map(({ url, windowId }) => ({
                        url,
                        windowId,
                      })),
                    ),
                  );
                }}
                onDeduplicate={(selected) => {
                  const closedHolder: {
                    url: string;
                    windowId: number;
                    title: string;
                  }[] = [];
                  const groupLabel = getLocalizedGroupTitle(
                    selected.key,
                    selected.title,
                    language,
                  );
                  void runAction(
                    `dedupe-${selected.key}`,
                    async () => {
                      const result = await newTabService.closeGroupDuplicates(
                        selected.tabs,
                      );
                      closedHolder.push(...result.closed);
                      await bumpTodayStats({ closed: result.count });
                      void recordRecentlyClosedEntry({
                        kind: 'duplicates',
                        label: groupLabel,
                        tabs: result.closed,
                      }).catch(() => undefined);
                    },
                    copy.groupDuplicatesClosed(groupLabel),
                    undefined,
                    {
                      label: copyRef.current.undo,
                      onAction: () => {
                        void newTabService
                          .reopenClosedTabs(closedHolder)
                          .then(() => load(false))
                          .catch(() => {
                          setToast({
                            id: Date.now(),
                            message: copyRef.current.actionError,
                            tone: 'error',
                          });
                        });
                      },
                    },
                  );
                }}
                onDragStartTab={(tab) => setDraggingTab(tab)}
                onDragEndTab={() => setDraggingTab(null)}
                onDropTab={handleDropTab}
                onRenameGroup={handleRenameGroup}
                onRenameOpened={() => setRenameGroupKey(null)}
                onDisbandGroup={handleDisbandGroup}
                onTogglePin={handleTogglePin}
                onCreateGroupWithTab={handleCreateGroupDrop}
                onExportBookmarks={handleExportBookmarks}
                onCardDragStart={(selected) => setDraggingCardKey(selected.key)}
                onCardDragEnd={() => setDraggingCardKey(null)}
                onCardDrop={handleCardDrop}
              />
            ))}
            <NewGroupDrop
              copy={copy}
              active={draggingTab !== null}
              onDrop={() => {
                if (draggingTab !== null) handleCreateGroupDrop(draggingTab);
              }}
            />
          </div>
        )}
      </section>

      <div className="dashboard-side">
        {clipboardEnabled ? (
          <ClipboardPanel
            copy={copy.clipboard}
            language={language}
            records={clipboardRecords}
            loading={clipboardLoading}
            onOpen={(record) => void openClipboardRecord(record)}
            onDelete={(record) => void deleteClipboardRecord(record)}
            onCopy={(record) => void copyClipboardRecord(record)}
            onCopyWithSource={(record) =>
              void copyClipboardRecordWithSource(record)
            }
            onTogglePin={(record) => void toggleClipboardPinRecord(record)}
            onSaveNote={saveClipboardNote}
            onExport={exportClipboard}
          />
        ) : null}
        <SavedPanel
          copy={copy}
          language={language}
          tabs={snapshot.savedTabs}
          busy={busy}
          draggingTab={draggingTab}
          onDropSave={handleDropSave}
          onArchiveStale={handleArchiveStale}
          onBulkComplete={handleBulkCompleteSaved}
          onBulkDelete={handleBulkDeleteSaved}
          onToast={showModalToast}
          onComplete={(tab) => {
            void runAction(
              `complete-${tab.id}`,
              () => newTabService.setSavedTabCompleted(tab.id, true),
              copy.movedToArchive,
            );
          }}
          onRestore={(tab) => {
            void bumpTodayStats({ opened: 1 });
            void runAction(
              `restore-${tab.id}`,
              () => newTabService.restoreSavedTab(tab),
              copy.restoredAndOpened,
            );
          }}
          onOpen={(tab) => {
            void bumpTodayStats({ opened: 1 });
            void runAction(
              `open-${tab.id}`,
              () => newTabService.openSavedTab(tab),
              copy.openedInNewTab,
            );
          }}
          onDelete={(tab) => {
            void runAction(
              `delete-${tab.id}`,
              () => newTabService.deleteSavedTab(tab.id),
              copy.savedItemDeleted,
            );
          }}
        />
      </div>

      {busy !== null ? (
        <div className="busy-indicator">
          <LoaderCircle className="spin" /> {copy.working}
        </div>
      ) : null}
      {toast !== null ? (
        <div
          className={`dashboard-toast ${toast.tone}`}
          role={toast.tone === 'error' ? 'alert' : 'status'}
          key={toast.id}
        >
          {toast.tone === 'success' ? <Check /> : <CircleX />}
          {toast.message}
          {toast.action ? (
            <button type="button" onClick={toast.action.onAction}>
              {toast.action.label}
            </button>
          ) : null}
        </div>
      ) : null}
      {recentlyClosedOpen ? (
        <RecentlyClosedModal
          copy={copy}
          language={language}
          onClose={() => setRecentlyClosedOpen(false)}
          onToast={showModalToast}
        />
      ) : null}
      {onboardingOpen ? (
        <OnboardingModal copy={copy} onClose={closeOnboarding} />
      ) : null}
      {donationOpen ? (
        <DonationModal copy={copy} onClose={() => setDonationOpen(false)} />
      ) : null}
      {quickLinksOpen ? (
        <QuickLinksModal
          copy={copy}
          links={snapshot.quickLinks}
          busy={busy !== null}
          onClose={() => setQuickLinksOpen(false)}
          onChange={async (links) => {
            const existing = snapshot.quickLinks;
            const added = links.filter(
              (link) =>
                !existing.some((candidate) => candidate.id === link.id),
            );
            const removed = existing.filter(
              (link) => !links.some((candidate) => candidate.id === link.id),
            );
            const edited = links.some((link) => {
              const previous = existing.find(
                (candidate) => candidate.id === link.id,
              );
              return (
                previous !== undefined &&
                (previous.title !== link.title || previous.url !== link.url)
              );
            });
            const existingOrder = existing
              .filter((link) =>
                links.some((candidate) => candidate.id === link.id),
              )
              .map((link) => link.id)
              .join('\u0000');
            const nextOrder = links
              .filter((link) =>
                existing.some((candidate) => candidate.id === link.id),
              )
              .map((link) => link.id)
              .join('\u0000');
            const reordered = existingOrder !== nextOrder;
            if (
              added.length === 0 &&
              removed.length === 0 &&
              !edited &&
              !reordered
            ) {
              return true;
            }
            return runAction(
              'quick-links',
              async () => {
                for (const link of added) {
                  await newTabService.addQuickLink(link);
                }
                for (const link of removed) {
                  await newTabService.deleteQuickLink(link.id);
                }
                if (edited || reordered) {
                  await updateExtensionSettings({
                    quickLinks: links.map((link) => ({ ...link })),
                  });
                }
              },
              copy.quickLinksSaved,
            );
          }}
        />
      ) : null}
      {sessionsOpen ? (
        <SessionsModal
          copy={copy}
          language={language}
          busy={busy !== null}
          onClose={() => setSessionsOpen(false)}
          onSessionsChanged={() => void load(false)}
          onToast={(message: string) =>
            setToast({ id: Date.now(), message, tone: 'success' })
          }
        />
      ) : null}
      {paletteOpen ? (
        <CommandPalette
          copy={copy}
          tabs={snapshot.tabs}
          savedTabs={snapshot.savedTabs}
          quickLinks={snapshot.quickLinks}
          actions={paletteActions}
          onClose={() => setPaletteOpen(false)}
          onAction={handlePaletteAction}
          onOpenTab={(tab) => {
            setPaletteOpen(false);
            void runAction(
              `palette-focus-${tab.id}`,
              () => newTabService.focusDashboardTab(tab),
              copy.tabFocused,
            );
          }}
          onOpenSaved={(tab) => {
            setPaletteOpen(false);
            void runAction(
              `palette-open-${tab.id}`,
              async () => {
                await newTabService.openSavedTab(tab);
                await bumpTodayStats({ opened: 1 });
              },
              copy.openedInNewTab,
            );
          }}
          onOpenLink={(link) => {
            setPaletteOpen(false);
            void newTabService.openQuickLink(link);
          }}
        />
      ) : null}
    </main>
  );
}

interface QuickLaunchProps {
  copy: NewTabMessages;
  links: readonly QuickLink[];
  onOpen: (link: QuickLink) => void;
  onManage: () => void;
}

/** Shows the site favicon with the letter monogram as fallback. */
function QuickLinkIcon({ url, title }: { url: string; title: string }): React.JSX.Element {
  const [iconFailed, setIconFailed] = useState(false);
  if (iconFailed) {
    return <span aria-hidden="true">{title.slice(0, 1).toUpperCase()}</span>;
  }
  // The favicon permission exposes chrome-extension://<id>/_favicon/ — the
  // internal chrome://favicon2 page itself cannot be embedded as an image.
  const src = `${chrome.runtime.getURL('_favicon/')}?pageUrl=${encodeURIComponent(url)}&size=32`;
  return (
    <img
      className="quick-link-icon"
      src={src}
      alt=""
      aria-hidden="true"
      onError={() => setIconFailed(true)}
    />
  );
}

function QuickLaunch({
  copy,
  links,
  onOpen,
  onManage,
}: QuickLaunchProps): React.JSX.Element {
  return (
    <div className="quick-launch" aria-label={copy.quickLaunch}>
      <span className="quick-launch-label">{copy.quickLaunch}</span>
      <div className="quick-launch-links">
        {links.map((link, index) => (
          <button
            className={`quick-link accent-${index % 4}`}
            type="button"
            title={link.url}
            key={link.id}
            onClick={() => onOpen(link)}
          >
            <QuickLinkIcon url={link.url} title={link.title} />
            <strong>{link.title}</strong>
          </button>
        ))}
        <button
          className="quick-link-manage"
          type="button"
          title={copy.manageQuickLinks}
          aria-label={copy.manageQuickLinks}
          onClick={onManage}
        >
          <Plus />
        </button>
      </div>
    </div>
  );
}

interface SessionsModalProps {
  copy: NewTabMessages;
  language: AppLanguage;
  busy: boolean;
  onClose: () => void;
  onSessionsChanged: () => void;
  onToast: (message: string) => void;
}

/** Named-session manager: snapshot every window, restore it later. */
function SessionsModal({
  copy,
  language,
  busy,
  onClose,
  onSessionsChanged,
  onToast,
}: SessionsModalProps): React.JSX.Element {
  const [name, setName] = useState('');
  const [sessions, setSessions] = useState<NamedSession[]>([]);
  const backdropRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLElement>(null);
  useModalFocusTrap(backdropRef, dialogRef, onClose);

  useEffect(() => {
    let active = true;
    getNamedSessions()
      .then((loaded) => {
        if (active) setSessions(loaded);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  const refresh = (): void => {
    getNamedSessions()
      .then((loaded) => {
        setSessions(loaded);
        onSessionsChanged();
      })
      .catch(() => undefined);
  };

  const save = async (): Promise<void> => {
    const fallback = new Intl.DateTimeFormat(language, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date());
    await newTabService.saveDashboardSession(
      crypto.randomUUID(),
      name.trim().length > 0 ? name : fallback,
    );
    setName('');
    refresh();
  };

  return (
    <div
      ref={backdropRef}
      className="quick-links-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        ref={dialogRef}
        className="quick-links-dialog sessions-dialog"
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="sessions-title"
      >
        <button
          className="quick-links-close"
          type="button"
          title={copy.clipboard.cancelNote}
          aria-label={copy.clipboard.cancelNote}
          onClick={onClose}
        >
          <X />
        </button>
        <div className="quick-links-heading">
          <span aria-hidden="true">
            <History />
          </span>
          <div>
            <h2 id="sessions-title">{copy.sessionsTitle}</h2>
            <p>{copy.saveCurrentSession}</p>
          </div>
        </div>
        <form
          className="quick-link-form"
          onSubmit={(event) => {
            event.preventDefault();
            if (busy) return;
            void save()
              .then(() => {
                onToast(copy.sessionSaved);
              })
              .catch(() => undefined);
          }}
        >
          <input
            value={name}
            placeholder={copy.sessionNamePlaceholder}
            aria-label={copy.sessionNamePlaceholder}
            onChange={(event) => setName(event.target.value)}
          />
          <button
            type="submit"
            title={copy.saveCurrentSession}
            aria-label={copy.saveCurrentSession}
            disabled={busy}
          >
            <Plus />
          </button>
        </form>
        <div className="quick-link-list">
          {sessions.length === 0 ? (
            <p>{copy.noSessions}</p>
          ) : (
            [...sessions].reverse().map((session) => (
              <div className="quick-link-row session-row" key={session.id}>
                <span className="session-name">{session.name}</span>
                <small className="session-meta">
                  {formatSavedDate(session.savedAt, language)} ·{' '}
                  {session.windows.reduce(
                    (total, entry) => total + entry.tabs.length,
                    0,
                  )}
                </small>
                <button
                  type="button"
                  title={copy.restoreSession(session.name)}
                  aria-label={copy.restoreSession(session.name)}
                  disabled={busy}
                  onClick={() => {
                    void newTabService
                      .restoreDashboardSession(session.id)
                      .then((count) => {
                        onSessionsChanged();
                        onClose();
                        onToast(copy.sessionRestored(count));
                      })
                      .catch(() => onToast(copy.actionError));
                  }}
                >
                  <RotateCcw />
                </button>
                <button
                  type="button"
                  className="danger-quiet"
                  title={copy.deleteSession(session.name)}
                  aria-label={copy.deleteSession(session.name)}
                  disabled={busy}
                  onClick={() => {
                    void newTabService
                      .deleteDashboardSession(session.id)
                      .then(() => {
                        refresh();
                        onToast(copy.sessionDeleted);
                      })
                      .catch(() => onToast(copy.actionError));
                  }}
                >
                  <Trash2 />
                </button>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}

interface QuickLinksModalProps {
  copy: NewTabMessages;
  links: readonly QuickLink[];
  busy: boolean;
  onClose: () => void;
  onChange: (links: readonly QuickLink[]) => Promise<boolean>;
}

function QuickLinksModal({
  copy,
  links,
  busy,
  onClose,
  onChange,
}: QuickLinksModalProps): React.JSX.Element {
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editUrl, setEditUrl] = useState('');
  const [editError, setEditError] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);
  const [importStatus, setImportStatus] = useState<string | null>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLElement>(null);
  useModalFocusTrap(backdropRef, dialogRef, onClose);

  const startEdit = (link: QuickLink): void => {
    setEditingId(link.id);
    setEditTitle(link.title);
    setEditUrl(link.url);
    setEditError(null);
    setError(null);
    setImportStatus(null);
  };

  const cancelEdit = (): void => {
    setEditingId(null);
    setEditError(null);
  };

  const saveEdit = async (): Promise<void> => {
    if (editingId === null) return;
    const candidate = createQuickLink(editingId, editTitle, editUrl);
    if (candidate === null) {
      setEditError(copy.invalidQuickLink);
      return;
    }
    if (
      hasDuplicateQuickLink(
        links.filter((item) => item.id !== editingId),
        candidate.url,
      )
    ) {
      setEditError(copy.duplicateQuickLink);
      return;
    }
    const updated = updateQuickLink(links, editingId, editTitle, editUrl);
    if (updated === null) {
      setEditError(copy.actionError);
      return;
    }
    if (!(await onChange(updated))) return;
    cancelEdit();
  };

  const move = async (id: string, direction: -1 | 1): Promise<void> => {
    setError(null);
    setImportStatus(null);
    const next = moveQuickLink(links, id, direction);
    if (!(await onChange(next))) return;
    cancelEdit();
  };

  const importBookmarks = async (): Promise<void> => {
    setImporting(true);
    setImportStatus(null);
    setError(null);
    try {
      const imported = await getBookmarkBarImportLinks(links);
      if (imported.length === 0) {
        setImportStatus(copy.bookmarksEmpty);
        return;
      }
      if (!(await onChange([...links, ...imported]))) return;
      setImportStatus(copy.bookmarksImported(imported.length));
    } catch {
      setError(copy.actionError);
    } finally {
      setImporting(false);
    }
  };

  const add = async (): Promise<void> => {
    const link = createQuickLink(crypto.randomUUID(), title, url);
    if (link === null) {
      setError(copy.invalidQuickLink);
      return;
    }
    if (hasDuplicateQuickLink(links, link.url)) {
      setError(copy.duplicateQuickLink);
      return;
    }
    if (!(await onChange([...links, link]))) return;
    setTitle('');
    setUrl('');
    setError(null);
  };

  return (
    <div
      ref={backdropRef}
      className="quick-links-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        ref={dialogRef}
        className="quick-links-dialog"
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="quick-links-title"
      >
        <button
          className="quick-links-close"
          type="button"
          title={copy.closeQuickLinks}
          aria-label={copy.closeQuickLinks}
          onClick={onClose}
        >
          <X />
        </button>
        <div className="quick-links-heading">
          <span aria-hidden="true">
            <Link2 />
          </span>
          <div>
            <h2 id="quick-links-title">{copy.quickLinksTitle}</h2>
            <p>{copy.quickLinksDescription}</p>
          </div>
        </div>
        <form
          className="quick-link-form"
          onSubmit={(event) => {
            event.preventDefault();
            void add();
          }}
        >
          <input
            value={title}
            placeholder={copy.quickLinkName}
            aria-label={copy.quickLinkName}
            onChange={(event) => {
              setTitle(event.target.value);
              setError(null);
            }}
          />
          <input
            value={url}
            placeholder={copy.quickLinkUrl}
            aria-label={copy.quickLinkUrl}
            onChange={(event) => {
              setUrl(event.target.value);
              setError(null);
            }}
          />
          <button
            type="submit"
            title={copy.addQuickLink}
            aria-label={copy.addQuickLink}
            disabled={busy}
          >
            <Plus />
          </button>
        </form>
        {error !== null ? <p className="quick-link-error">{error}</p> : null}
        <div className="quick-links-toolbar">
          <button
            className="quick-links-import"
            type="button"
            disabled={busy || importing}
            onClick={() => void importBookmarks()}
          >
            <BookmarkPlus aria-hidden="true" />
            {importing ? copy.working : copy.importBookmarks}
          </button>
          {importStatus !== null ? (
            <p className="quick-link-success" role="status">
              {importStatus}
            </p>
          ) : null}
        </div>
        <div className="quick-link-list">
          {links.length === 0 ? (
            <p>{copy.noQuickLinks}</p>
          ) : (
            links.map((link, index) =>
              editingId === link.id ? (
                <div className="quick-link-row editing" key={link.id}>
                  <form
                    className="quick-link-edit-form"
                    onSubmit={(event) => {
                      event.preventDefault();
                      void saveEdit();
                    }}
                  >
                    <input
                      value={editTitle}
                      placeholder={copy.quickLinkName}
                      aria-label={copy.quickLinkName}
                      onChange={(event) => {
                        setEditTitle(event.target.value);
                        setEditError(null);
                      }}
                    />
                    <input
                      value={editUrl}
                      placeholder={copy.quickLinkUrl}
                      aria-label={copy.quickLinkUrl}
                      onChange={(event) => {
                        setEditUrl(event.target.value);
                        setEditError(null);
                      }}
                    />
                    <div className="quick-link-actions">
                      <button
                        type="submit"
                        title={copy.saveQuickLinkEdit}
                        aria-label={copy.saveQuickLinkEdit}
                        disabled={busy}
                      >
                        <Check />
                      </button>
                      <button
                        type="button"
                        title={copy.cancelQuickLinkEdit}
                        aria-label={copy.cancelQuickLinkEdit}
                        disabled={busy}
                        onClick={cancelEdit}
                      >
                        <X />
                      </button>
                    </div>
                    {editError !== null ? (
                      <p className="quick-link-error">{editError}</p>
                    ) : null}
                  </form>
                </div>
              ) : (
                <div className="quick-link-row" key={link.id}>
                  <div className="quick-link-row-main">
                    <span
                      className={`quick-link-row-icon accent-${index % 4}`}
                      aria-hidden="true"
                    >
                      <QuickLinkIcon url={link.url} title={link.title} />
                    </span>
                    <div className="quick-link-row-copy">
                      <strong>{link.title}</strong>
                      <small>{link.url}</small>
                    </div>
                  </div>
                  <div className="quick-link-actions">
                    <button
                      type="button"
                      title={copy.moveQuickLinkUp(link.title)}
                      aria-label={copy.moveQuickLinkUp(link.title)}
                      disabled={busy || index === 0}
                      onClick={() => void move(link.id, -1)}
                    >
                      <ChevronUp />
                    </button>
                    <button
                      type="button"
                      title={copy.moveQuickLinkDown(link.title)}
                      aria-label={copy.moveQuickLinkDown(link.title)}
                      disabled={busy || index === links.length - 1}
                      onClick={() => void move(link.id, 1)}
                    >
                      <ChevronDown />
                    </button>
                    <button
                      type="button"
                      title={copy.editQuickLink(link.title)}
                      aria-label={copy.editQuickLink(link.title)}
                      disabled={busy}
                      onClick={() => startEdit(link)}
                    >
                      <Pencil />
                    </button>
                    <button
                      className="danger-quiet"
                      type="button"
                      title={copy.removeQuickLink(link.title)}
                      aria-label={copy.removeQuickLink(link.title)}
                      disabled={busy}
                      onClick={() => {
                        cancelEdit();
                        void onChange(
                          links.filter((item) => item.id !== link.id),
                        );
                      }}
                    >
                      <Trash2 />
                    </button>
                  </div>
                </div>
              ),
            )
          )}
        </div>
      </section>
    </div>
  );
}

interface DonationModalProps {
  copy: NewTabMessages;
  onClose: () => void;
}

type DonationMethod = 'wechat' | 'alipay';

const DONATION_QR: Readonly<Record<DonationMethod, string>> = {
  wechat: 'wechat.jpg',
  alipay: 'alipay.jpg',
};

function DonationModal({
  copy,
  onClose,
}: DonationModalProps): React.JSX.Element {
  const [method, setMethod] = useState<DonationMethod>('wechat');
  const backdropRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLElement>(null);
  useModalFocusTrap(backdropRef, dialogRef, onClose);

  const methodLabel = method === 'wechat' ? copy.wechatPay : copy.alipay;

  return (
    <div
      ref={backdropRef}
      className="donation-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        ref={dialogRef}
        className="donation-dialog"
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="donation-title"
        aria-describedby="donation-description"
      >
        <button
          className="donation-close"
          type="button"
          title={copy.closeDonation}
          aria-label={copy.closeDonation}
          onClick={onClose}
        >
          <X />
        </button>

        <div className="donation-heading">
          <span className="coffee-mark" aria-hidden="true">
            <Coffee />
          </span>
          <div>
            <span className="eyebrow">{copy.donationEyebrow}</span>
            <h2 id="donation-title">{copy.donationTitle}</h2>
            <p id="donation-description">{copy.donationDescription}</p>
          </div>
        </div>

        <div
          className="payment-tabs"
          role="tablist"
          aria-label={copy.donationTitle}
        >
          <button
            type="button"
            role="tab"
            aria-selected={method === 'wechat'}
            className={method === 'wechat' ? 'active wechat' : ''}
            onClick={() => setMethod('wechat')}
          >
            <span aria-hidden="true">微</span>
            {copy.wechatPay}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={method === 'alipay'}
            className={method === 'alipay' ? 'active alipay' : ''}
            onClick={() => setMethod('alipay')}
          >
            <span aria-hidden="true">支</span>
            {copy.alipay}
          </button>
        </div>

        <div className={`qr-stage ${method}`} role="tabpanel">
          <DonationQr
            key={method}
            src={DONATION_QR[method]}
            alt={`${methodLabel} QR code`}
            missingLabel={copy.donationQrMissing}
          />
          <strong>{methodLabel}</strong>
          <span>{copy.scanToSupport}</span>
        </div>

        <p className="donation-thanks">{copy.donationThanks}</p>
      </section>
    </div>
  );
}

interface DonationQrProps {
  src: string;
  alt: string;
  missingLabel: string;
}

function DonationQr({
  src,
  alt,
  missingLabel,
}: DonationQrProps): React.JSX.Element {
  const [missing, setMissing] = useState(false);

  if (missing) {
    return (
      <div className="qr-missing" role="status">
        <QrCode />
        <span>{missingLabel}</span>
      </div>
    );
  }

  return (
    <img
      className="donation-qr"
      src={src}
      alt={alt}
      onError={() => setMissing(true)}
    />
  );
}

function isDragEventInside(
  event: React.DragEvent<Element>,
): boolean {
  return (
    event.relatedTarget instanceof Node &&
    event.currentTarget.contains(event.relatedTarget)
  );
}

interface CommandPaletteProps {
  copy: NewTabMessages;
  tabs: readonly DashboardTab[];
  savedTabs: readonly SavedTab[];
  quickLinks: readonly QuickLink[];
  actions: readonly PaletteAction[];
  onClose: () => void;
  onOpenTab: (tab: DashboardTab) => void;
  onOpenSaved: (tab: SavedTab) => void;
  onOpenLink: (link: QuickLink) => void;
  onAction: (actionId: string) => void;
}

/** Ctrl+K modal searching tabs, saved pages, quick links and actions. */
function CommandPalette({
  copy,
  tabs,
  savedTabs,
  quickLinks,
  actions,
  onClose,
  onOpenTab,
  onOpenSaved,
  onOpenLink,
  onAction,
}: CommandPaletteProps): React.JSX.Element {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const backdropRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLElement>(null);
  const activeRef = useRef<HTMLButtonElement | null>(null);
  useModalFocusTrap(backdropRef, dialogRef, onClose);

  const results = useMemo(
    () => searchCommandPalette(query, tabs, savedTabs, quickLinks, actions),
    [actions, query, savedTabs, quickLinks, tabs],
  );

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex]);

  const commit = (result: PaletteResult): void => {
    if (result.kind === 'action') {
      onAction(result.id.slice(7));
      return;
    }
    if (result.kind === 'tab') {
      const id = Number(result.id.slice(4));
      const tab = tabs.find((candidate) => candidate.id === id);
      if (tab !== undefined) onOpenTab(tab);
      return;
    }
    if (result.kind === 'saved') {
      const id = result.id.slice(6);
      const tab = savedTabs.find((candidate) => candidate.id === id);
      if (tab !== undefined) onOpenSaved(tab);
      return;
    }
    const id = result.id.slice(5);
    const link = quickLinks.find((candidate) => candidate.id === id);
    if (link !== undefined) onOpenLink(link);
  };

  return (
    <div
      ref={backdropRef}
      className="palette-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        ref={dialogRef}
        className="palette-dialog"
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={copy.openCommandPalette}
      >
        <input
          className="palette-input"
          value={query}
          placeholder={copy.palettePlaceholder}
          aria-label={copy.palettePlaceholder}
          autoFocus
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'ArrowDown') {
              event.preventDefault();
              setActiveIndex((index) =>
                results.length === 0 ? 0 : (index + 1) % results.length,
              );
            } else if (event.key === 'ArrowUp') {
              event.preventDefault();
              setActiveIndex((index) =>
                results.length === 0
                  ? 0
                  : (index - 1 + results.length) % results.length,
              );
            } else if (event.key === 'Enter') {
              event.preventDefault();
              const result = results[activeIndex];
              if (result !== undefined) commit(result);
            }
          }}
        />
        <div className="palette-results">
          {results.length === 0 ? (
            <p className="palette-empty">{copy.paletteEmpty}</p>
          ) : (
            results.map((result, index) => (
              <button
                className={`palette-item${index === activeIndex ? ' active' : ''}`}
                type="button"
                key={result.id}
                ref={index === activeIndex ? activeRef : undefined}
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => commit(result)}
              >
                <span className={`palette-kind ${result.kind}`}>
                  {result.kind === 'action'
                    ? copy.actionKind
                    : result.kind === 'link'
                      ? copy.quickLaunch
                      : result.kind === 'tab'
                        ? copy.openTabs
                        : copy.saved}
                </span>
                <span className="palette-text">
                  <strong>{result.title}</strong>
                  <small>{result.subtitle}</small>
                </span>
              </button>
            ))
          )}
        </div>
      </section>
    </div>
  );
}

interface TabMoveMenuState {
  tab: DashboardTab;
  x: number;
  y: number;
}

interface TabMoveMenuProps {
  copy: NewTabMessages;
  language: AppLanguage;
  groups: readonly DashboardGroup[];
  currentKey: string;
  position: TabMoveMenuState;
  onPick: (tab: DashboardTab, group: DashboardGroup) => void;
  onCreate: (tab: DashboardTab) => void;
  onClose: () => void;
}

/** Fixed-position portal menu so cards with overflow:hidden cannot clip it. */
function TabMoveMenu({
  copy,
  language,
  groups,
  currentKey,
  position,
  onPick,
  onCreate,
  onClose,
}: TabMoveMenuProps): React.JSX.Element {
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handlePointer = (event: MouseEvent): void => {
      if (
        menuRef.current !== null &&
        !menuRef.current.contains(event.target as Node)
      ) {
        onClose();
      }
    };
    const handleKey = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('mousedown', handlePointer);
    window.addEventListener('keydown', handleKey);
    window.addEventListener('resize', onClose);
    return () => {
      window.removeEventListener('mousedown', handlePointer);
      window.removeEventListener('keydown', handleKey);
      window.removeEventListener('resize', onClose);
    };
  }, [onClose]);

  const targets = groups.filter((group) => group.key !== currentKey);
  const estimatedHeight = (targets.length + 1) * 34 + 16;
  const left = Math.min(
    position.x,
    window.innerWidth - 232,
  );
  const top =
    position.y + estimatedHeight > window.innerHeight
      ? Math.max(8, position.y - estimatedHeight - 28)
      : position.y + 4;

  return createPortal(
    <div
      ref={menuRef}
      className="tab-move-menu"
      style={{ left, top }}
      role="menu"
      aria-label={copy.moveTabTo}
    >
      {targets.map((group) => {
        const title = getLocalizedGroupTitle(group.key, group.title, language);
        return (
          <button
            type="button"
            role="menuitem"
            key={group.key}
            title={title}
            onClick={() => onPick(position.tab, group)}
          >
            <span className="move-menu-dot" aria-hidden="true" />
            {title}
          </button>
        );
      })}
      <button
        type="button"
        role="menuitem"
        className="move-menu-create"
        onClick={() => onCreate(position.tab)}
      >
        <Plus /> {copy.defaultCustomGroupTitle}
      </button>
    </div>,
    document.body,
  );
}

function NewGroupDrop({
  copy,
  active,
  onDrop,
}: {
  copy: NewTabMessages;
  active: boolean;
  onDrop: () => void;
}): React.JSX.Element {
  const [isOver, setIsOver] = useState(false);
  return (
    <div
      className={`new-group-drop${active ? ' is-drag-active' : ''}${isOver ? ' drop-target' : ''}`}
      onDragOver={(event) => {
        // Accept all drops so an accidental external drop cannot navigate the
        // dashboard away, but only run the create action for tab drags.
        event.preventDefault();
        event.dataTransfer.dropEffect = 'move';
        setIsOver(true);
      }}
      onDragLeave={(event) => {
        if (isDragEventInside(event)) return;
        setIsOver(false);
      }}
      onDrop={(event) => {
        event.preventDefault();
        setIsOver(false);
        onDrop();
      }}
    >
      <Plus />
      <span>{copy.dropToCreateGroup}</span>
    </div>
  );
}

function DomainCard({
  copy,
  group,
  language,
  expanded,
  busy,
  query,
  draggingTab,
  draggingCardKey,
  selectedTabIds,
  allGroups,
  pinned,
  renameGroupKey,
  onToggle,
  onFocus,
  onToggleSelect,
  onClose,
  onSave,
  onCloseGroup,
  onDeduplicate,
  onDragStartTab,
  onDragEndTab,
  onDropTab,
  onRenameGroup,
  onRenameOpened,
  onDisbandGroup,
  onTogglePin,
  onCreateGroupWithTab,
  onExportBookmarks,
  onCardDragStart,
  onCardDragEnd,
  onCardDrop,
}: DomainCardProps): React.JSX.Element {
  const [isDropTarget, setIsDropTarget] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const [renameDraft, setRenameDraft] = useState('');
  const [moveMenu, setMoveMenu] = useState<TabMoveMenuState | null>(null);
  const renameCommitted = useRef(false);
  const shownTabs = expanded ? group.tabs : group.tabs.slice(0, 8);
  const groupTitle = getLocalizedGroupTitle(group.key, group.title, language);
  const groupDomain = getLocalizedGroupDomain(
    group.key,
    group.domain,
    language,
  );
  const accentIndex =
    [...group.key].reduce(
      (sum, character) => sum + character.charCodeAt(0),
      0,
    ) % 4;
  const isCustom = isCustomGroupKey(group.key);
  const isDragActive = draggingTab !== null;
  const isCardDrag = draggingCardKey !== null;
  const isReorderTarget = isCardDrag && isDropTarget;

  const startRename = (): void => {
    renameCommitted.current = false;
    setRenameDraft(groupTitle);
    setRenaming(true);
  };

  const commitRename = (): void => {
    if (renameCommitted.current) return;
    renameCommitted.current = true;
    setRenaming(false);
    const next = renameDraft.trim();
    if (next.length > 0 && next !== groupTitle) onRenameGroup(group, next);
  };

  // A freshly created group jumps straight into rename mode.
  useEffect(() => {
    if (renameGroupKey !== group.key || renaming) return;
    startRename();
    onRenameOpened(group.key);
  });

  return (
    <article
      className={`domain-card accent-${accentIndex}${isReorderTarget ? ' reorder-target' : ''}${isDragActive && isDropTarget ? ' drop-target' : ''}`}
      onDragOver={(event) => {
        if (isDragActive) {
          event.preventDefault();
          event.dataTransfer.dropEffect = 'move';
          setIsDropTarget(true);
          return;
        }
        if (isCardDrag) {
          event.preventDefault();
          event.dataTransfer.dropEffect = 'move';
          setIsDropTarget(true);
          return;
        }
        // Shield the dashboard: an external link/text drop must not navigate
        // this page away, so cancel it without offering a drop target.
        event.preventDefault();
        event.dataTransfer.dropEffect = 'none';
      }}
      onDragLeave={(event) => {
        if (isDragEventInside(event)) return;
        setIsDropTarget(false);
      }}
      onDrop={(event) => {
        event.preventDefault();
        const wasCardDrag = isCardDrag;
        setIsDropTarget(false);
        if (draggingTab !== null) {
          onDropTab(draggingTab, group);
          return;
        }
        if (wasCardDrag && draggingCardKey !== null) {
          const rect = event.currentTarget.getBoundingClientRect();
          onCardDrop(
            draggingCardKey,
            group,
            event.clientY < rect.top + rect.height / 2,
          );
        }
      }}
    >
      <header
        className="domain-card-header"
        draggable={busy === null && !renaming}
        onDragStart={(event) => {
          event.dataTransfer.setData(
            'application/x-tabloom-card',
            group.key,
          );
          event.dataTransfer.effectAllowed = 'move';
          onCardDragStart(group);
        }}
        onDragEnd={onCardDragEnd}
      >
        <div className="domain-identity">
          <span className="domain-monogram">
            {groupTitle.slice(0, 1).toUpperCase()}
          </span>
          <div>
            {renaming ? (
              <input
                className="domain-rename-input"
                value={renameDraft}
                aria-label={copy.renameGroup(groupTitle)}
                autoFocus
                onChange={(event) => setRenameDraft(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') commitRename();
                  else if (event.key === 'Escape') {
                    // Cancel without committing: the unmount blur would
                    // otherwise run commitRename with the draft value.
                    renameCommitted.current = true;
                    setRenaming(false);
                  }
                }}
                onBlur={commitRename}
              />
            ) : (
              <h2
                onDoubleClick={() => {
                  if (isCustom) startRename();
                }}
              >
                {groupTitle}
              </h2>
            )}
            {isCustom ? null : <p>{groupDomain}</p>}
          </div>
        </div>
        <div className="domain-counts">
          {group.duplicateCount > 0 ? (
            <span className="dupe-badge">
              {copy.duplicateBadge(group.duplicateCount)}
            </span>
          ) : null}
          <span>{group.tabs.length}</span>
          <button
            className={`icon-button${pinned ? ' pinned' : ''}`}
            type="button"
            title={pinned ? copy.unpinGroup(groupTitle) : copy.pinGroup(groupTitle)}
            aria-label={pinned ? copy.unpinGroup(groupTitle) : copy.pinGroup(groupTitle)}
            disabled={busy !== null}
            onClick={() => onTogglePin(group)}
          >
            {pinned ? <Pin /> : <PinOff />}
          </button>
          {group.duplicateCount > 0 ? (
            <button
              className="icon-button"
              type="button"
              title={copy.removeGroupDuplicates(groupTitle)}
              aria-label={copy.removeGroupDuplicates(groupTitle)}
              disabled={busy !== null}
              onClick={() => onDeduplicate(group)}
            >
              <CopyMinus />
            </button>
          ) : null}
          {isCustom ? (
            <button
              className="icon-button"
              type="button"
              title={copy.renameGroup(groupTitle)}
              aria-label={copy.renameGroup(groupTitle)}
              disabled={busy !== null}
              onClick={startRename}
            >
              <Pencil />
            </button>
          ) : null}
          {isCustom ? (
            <button
              className="icon-button"
              type="button"
              title={copy.exportGroupToBookmarks(groupTitle)}
              aria-label={copy.exportGroupToBookmarks(groupTitle)}
              disabled={busy !== null}
              onClick={() => onExportBookmarks(group)}
            >
              <BookmarkPlus />
            </button>
          ) : null}
          {isCustom ? (
            <button
              className="icon-button danger-quiet"
              type="button"
              title={copy.disbandGroup(groupTitle)}
              aria-label={copy.disbandGroup(groupTitle)}
              disabled={busy !== null}
              onClick={() => onDisbandGroup(group)}
            >
              <Ungroup />
            </button>
          ) : null}
          <button
            className="icon-button danger-quiet"
            type="button"
            title={copy.closeAllGroupTabs(groupTitle)}
            aria-label={copy.closeAllGroupTabs(groupTitle)}
            disabled={busy !== null}
            onClick={() => onCloseGroup(group)}
          >
            <Trash2 />
          </button>
        </div>
      </header>
      <div className="tab-list">
        {shownTabs.map((tab) => (
          <div
            className={`tab-row${draggingTab?.id === tab.id ? ' dragging-source' : ''}${selectedTabIds.has(tab.id) ? ' selected' : ''}`}
            key={tab.id}
            draggable={busy === null}
            onDragStart={(event) => {
              event.dataTransfer.setData('text/plain', tab.url);
              event.dataTransfer.setData(
                'application/x-tabloom-tab',
                String(tab.id),
              );
              event.dataTransfer.effectAllowed = 'move';
              // Custom drag preview: a small title chip (with multi-select count).
              const ghost = document.createElement('div');
              ghost.className = 'drag-ghost';
              const label = tab.title || tab.hostname;
              const extra = selectedTabIds.has(tab.id) ? selectedTabIds.size - 1 : 0;
              ghost.textContent = extra > 0 ? `${label} +${extra}` : label;
              document.body.append(ghost);
              event.dataTransfer.setDragImage(ghost, 16, 16);
              window.setTimeout(() => ghost.remove(), 100);
              onDragStartTab(tab);
            }}
            onDragEnd={onDragEndTab}
          >
            <button
              className="tab-main"
              type="button"
              title={tab.url}
              onClick={(event) => {
                if (event.ctrlKey || event.metaKey) {
                  event.preventDefault();
                  onToggleSelect(tab);
                  return;
                }
                onFocus(tab);
              }}
            >
              {tab.faviconUrl.length > 0 ? (
                <img
                  src={tab.faviconUrl}
                  alt=""
                  onError={(event) => {
                    event.currentTarget.style.visibility = 'hidden';
                  }}
                />
              ) : (
                <Globe2 />
              )}
              <span>
                <strong>
                  {splitHighlight(tab.title || tab.hostname, query).map(
                    (segment, index) =>
                      segment.match ? (
                        <mark key={index}>{segment.text}</mark>
                      ) : (
                        <span key={index}>{segment.text}</span>
                      ),
                  )}
                </strong>
                <small>{tab.hostname}</small>
              </span>
              <ArrowUpRight />
            </button>
            <div className="tab-actions">
              <button
                type="button"
                title={copy.moveTabTo}
                aria-label={copy.moveTabTo}
                disabled={busy !== null}
                // Keep the window-level outside-mousedown closer from firing so
                // the button can toggle the menu closed again.
                onMouseDown={(event) => event.stopPropagation()}
                onClick={(event) => {
                  if (moveMenu !== null) {
                    setMoveMenu(null);
                    return;
                  }
                  const rect = event.currentTarget.getBoundingClientRect();
                  setMoveMenu({ tab, x: rect.right - 180, y: rect.bottom });
                }}
              >
                <MoreHorizontal />
              </button>
              <button
                type="button"
                title={copy.saveTabForLater(tab.title)}
                aria-label={copy.saveTabForLater(tab.title)}
                disabled={busy !== null}
                onClick={() => onSave(tab)}
              >
                <Clock3 />
              </button>
              <button
                type="button"
                title={copy.closeTab(tab.title)}
                aria-label={copy.closeTab(tab.title)}
                disabled={busy !== null}
                onClick={() => onClose(tab)}
              >
                <X />
              </button>
            </div>
          </div>
        ))}
      </div>
      {group.tabs.length > 8 ? (
        <button className="expand-button" type="button" onClick={onToggle}>
          {expanded ? <ChevronUp /> : <ChevronDown />}
          {expanded ? copy.showLess : copy.showMore(group.tabs.length - 8)}
        </button>
      ) : null}
      {moveMenu !== null ? (
        <TabMoveMenu
          copy={copy}
          language={language}
          groups={allGroups}
          currentKey={group.key}
          position={moveMenu}
          onPick={(tab, target) => {
            setMoveMenu(null);
            onDropTab(tab, target);
          }}
          onCreate={(tab) => {
            setMoveMenu(null);
            onCreateGroupWithTab(tab);
          }}
          onClose={() => setMoveMenu(null)}
        />
      ) : null}
    </article>
  );
}

function SavedPanel({
  copy,
  language,
  tabs,
  busy,
  draggingTab,
  onComplete,
  onRestore,
  onOpen,
  onDelete,
  onDropSave,
  onArchiveStale,
  onBulkComplete,
  onBulkDelete,
  onToast,
}: SavedPanelProps): React.JSX.Element {
  const [view, setView] = useState<SavedTabView>('queue');
  const [query, setQuery] = useState('');
  const [isDropTarget, setIsDropTarget] = useState(false);
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<ReadonlySet<string>>(
    new Set(),
  );
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const queueCount = tabs.filter((tab) => !tab.completed).length;
  const archiveCount = tabs.length - queueCount;
  const shown = filterSavedTabs(tabs, view === 'archive', query);
  const selectedShown = shown.filter((tab) => selectedIds.has(tab.id));
  const allShownSelected =
    shown.length > 0 && selectedShown.length === shown.length;
  const staleIds = useMemo(
    () =>
      tabs
        .filter((tab) => !tab.completed && isStaleSavedTab(tab))
        .map((tab) => tab.id),
    [tabs],
  );
  const isDragActive = draggingTab !== null;

  useEffect(() => {
    setSelectedIds((current) => {
      const valid = new Set(tabs.map((tab) => tab.id));
      const next = new Set([...current].filter((id) => valid.has(id)));
      return next.size === current.size ? current : next;
    });
  }, [tabs]);

  const exitSelection = (): void => {
    setSelectionMode(false);
    setSelectedIds(new Set());
    setConfirmingDelete(false);
  };

  const changeView = (next: SavedTabView): void => {
    setView(next);
    exitSelection();
  };

  const toggleSelected = (id: string): void => {
    setConfirmingDelete(false);
    setSelectedIds((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAllShown = (): void => {
    setConfirmingDelete(false);
    setSelectedIds((current) => {
      const next = new Set(current);
      for (const tab of shown) {
        if (allShownSelected) next.delete(tab.id);
        else next.add(tab.id);
      }
      return next;
    });
  };

  const completeSelected = (): void => {
    const ids = selectedShown.map((tab) => tab.id);
    if (ids.length === 0) return;
    onBulkComplete(ids, view === 'queue');
    exitSelection();
  };

  const deleteSelected = (): void => {
    const ids = selectedShown.map((tab) => tab.id);
    if (ids.length === 0) return;
    if (!confirmingDelete) {
      setConfirmingDelete(true);
      return;
    }
    onBulkDelete(ids);
    exitSelection();
  };

  const exportMarkdown = (): void => {
    downloadSavedTabsMarkdown(tabs, {
      title: copy.savedForLaterTitle,
      queue: copy.queue,
      archive: copy.archive,
    });
    onToast(copy.savedExported);
  };

  return (
    <aside
      className={`saved-panel${isDragActive && isDropTarget ? ' drop-target' : ''}`}
      aria-labelledby="saved-heading"
      onDragOver={(event) => {
        if (isDragActive) {
          event.preventDefault();
          event.dataTransfer.dropEffect = 'move';
          setIsDropTarget(true);
          return;
        }
        // Same external-drop shield as the domain cards.
        event.preventDefault();
        event.dataTransfer.dropEffect = 'none';
      }}
      onDragLeave={(event) => {
        if (isDragEventInside(event)) return;
        setIsDropTarget(false);
      }}
      onDrop={(event) => {
        event.preventDefault();
        setIsDropTarget(false);
        if (draggingTab === null) return;
        onDropSave(draggingTab);
      }}
    >
      <div className="section-heading compact">
        <div>
          <span className="eyebrow">{copy.readingQueue}</span>
          <h2 id="saved-heading">{copy.savedForLaterTitle}</h2>
        </div>
        <Clock3 />
      </div>
      <div
        className="saved-tabs"
        role="tablist"
        aria-label={copy.savedTabStatus}
      >
        <button
          type="button"
          role="tab"
          aria-selected={view === 'queue'}
          className={view === 'queue' ? 'active' : ''}
          onClick={() => changeView('queue')}
        >
          {copy.queue} <span>{queueCount}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={view === 'archive'}
          className={view === 'archive' ? 'active' : ''}
          onClick={() => changeView('archive')}
        >
          {copy.archive} <span>{archiveCount}</span>
        </button>
      </div>
      <div className="saved-toolbar">
        <label className="saved-search">
          <Search />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={
              view === 'queue' ? copy.searchQueue : copy.searchArchive
            }
            aria-label={view === 'queue' ? copy.searchQueue : copy.searchArchive}
          />
        </label>
        {view === 'queue' && staleIds.length > 0 ? (
          <button
            className="saved-stale-button"
            type="button"
            disabled={busy !== null}
            onClick={() => onArchiveStale(staleIds)}
          >
            {copy.archiveStaleItems(staleIds.length)}
          </button>
        ) : null}
        <div className="saved-tool-buttons">
          <button
            className={`saved-tool-button${selectionMode ? ' active' : ''}`}
            type="button"
            title={selectionMode ? copy.bulkDone : copy.bulkSelect}
            aria-label={selectionMode ? copy.bulkDone : copy.bulkSelect}
            aria-pressed={selectionMode}
            disabled={shown.length === 0}
            onClick={() => {
              if (selectionMode) exitSelection();
              else setSelectionMode(true);
            }}
          >
            <ListChecks />
          </button>
          <button
            className="saved-tool-button"
            type="button"
            title={copy.exportSavedMarkdown}
            aria-label={copy.exportSavedMarkdown}
            disabled={tabs.length === 0}
            onClick={exportMarkdown}
          >
            <Download />
          </button>
        </div>
      </div>
      {selectionMode && shown.length > 0 ? (
        <div className="saved-bulk-bar">
          <div className="saved-bulk-head">
            <button
              className="saved-bulk-link"
              type="button"
              onClick={toggleSelectAllShown}
            >
              {allShownSelected
                ? copy.clearSavedSelection
                : copy.selectAllSaved}
            </button>
            <span className="saved-bulk-count">
              {copy.selectedSavedCount(selectedShown.length)}
            </span>
            {confirmingDelete ? (
              <button
                className="saved-bulk-link"
                type="button"
                onClick={() => setConfirmingDelete(false)}
              >
                {copy.cancel}
              </button>
            ) : (
              <button
                className="saved-bulk-done"
                type="button"
                onClick={exitSelection}
              >
                {copy.bulkDone}
              </button>
            )}
          </div>
          <div className="saved-bulk-actions">
            <button
              className="saved-bulk-action archive"
              type="button"
              disabled={busy !== null || selectedShown.length === 0}
              onClick={completeSelected}
            >
              {view === 'queue' ? copy.archiveSelected : copy.restoreSelected}
            </button>
            <button
              className={`saved-bulk-action danger${confirmingDelete ? ' confirming' : ''}`}
              type="button"
              disabled={busy !== null || selectedShown.length === 0}
              onClick={deleteSelected}
            >
              {confirmingDelete
                ? copy.confirmDeleteSelected(selectedShown.length)
                : copy.deleteSelected}
            </button>
          </div>
        </div>
      ) : null}
      <div className="saved-list">
        {shown.length === 0 ? (
          <div className="saved-empty">
            <Archive />
            <strong>
              {query
                ? copy.noResults
                : view === 'queue'
                  ? copy.queueClear
                  : copy.archiveEmpty}
            </strong>
            <span>{copy.savedSyncHint}</span>
          </div>
        ) : (
          shown.map((tab) => {
            const age = savedAgeDays(tab.savedAt);
            const stale = !tab.completed && age >= SAVED_STALE_THRESHOLD_DAYS;
            const checked = selectedIds.has(tab.id);
            return (
              <div
                className={`saved-row${stale ? ' stale' : ''}${selectionMode ? ' selecting' : ''}${checked ? ' selected' : ''}`}
                key={tab.id}
              >
                {selectionMode ? (
                  <button
                    className={`saved-select${checked ? ' selected' : ''}`}
                    type="button"
                    aria-pressed={checked}
                    title={copy.selectSavedItem(tab.title || tab.url)}
                    aria-label={copy.selectSavedItem(tab.title || tab.url)}
                    disabled={busy !== null}
                    onClick={() => toggleSelected(tab.id)}
                  >
                    {checked ? <Check /> : null}
                  </button>
                ) : null}
                <button
                  className="saved-main"
                  type="button"
                  title={tab.url}
                  onClick={() => {
                    if (selectionMode) {
                      toggleSelected(tab.id);
                      return;
                    }
                    onOpen(tab);
                  }}
                >
                  <span>{tab.title || tab.url}</span>
                  <small>
                    {formatSavedDate(tab.savedAt, language)}
                    {age >= SAVED_AGE_BADGE_DAYS ? (
                      <span
                        className={`saved-age${stale ? ' stale' : ''}`}
                      >
                        {copy.savedAgeShort(age)}
                      </span>
                    ) : null}
                  </small>
                </button>
                <div className="saved-actions">
                  {view === 'queue' ? (
                    <button
                      type="button"
                      title={copy.markComplete(tab.title)}
                      aria-label={copy.markComplete(tab.title)}
                      disabled={busy !== null}
                      onClick={() => onComplete(tab)}
                    >
                      <Check />
                    </button>
                  ) : (
                    <button
                      type="button"
                      title={copy.restoreAndOpen(tab.title)}
                      aria-label={copy.restoreAndOpen(tab.title)}
                      disabled={busy !== null}
                      onClick={() => onRestore(tab)}
                    >
                      <RotateCcw />
                    </button>
                  )}
                  <button
                    type="button"
                    title={copy.openInNewTab(tab.title)}
                    aria-label={copy.openInNewTab(tab.title)}
                    disabled={busy !== null}
                    onClick={() => onOpen(tab)}
                  >
                    <ExternalLink />
                  </button>
                  <button
                    className="danger-quiet"
                    type="button"
                    title={copy.deleteSavedItem(tab.title)}
                    aria-label={copy.deleteSavedItem(tab.title)}
                    disabled={busy !== null}
                    onClick={() => onDelete(tab)}
                  >
                    <Trash2 />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </aside>
  );
}

const dateFormatterCache = new Map<string, Intl.DateTimeFormat>();

function getDateFormatter(language: AppLanguage, options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  const key = `${language}:${JSON.stringify(options)}`;
  let formatter = dateFormatterCache.get(key);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(language, options);
    dateFormatterCache.set(key, formatter);
  }
  return formatter;
}

function formatSavedDate(value: string, language: AppLanguage): string {
  return getDateFormatter(language, {
    month: 'short',
    day: 'numeric',
  }).format(new Date(value));
}
