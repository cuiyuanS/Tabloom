import { useCallback, useEffect, useRef, useState } from 'react';

import { useClipboardStore } from '../popup/clipboardStore';
import { copyClipboardText } from '../clipboard/copyText';
import {
  formatClipboardRecordWithSource,
  type ClipboardExportFormat,
} from '../clipboard/clipboardActions';
import { normalizeClipboardRecords } from '../clipboard/clipboardLogic';
import { downloadClipboardExport } from '../clipboard/downloadClipboardExport';
import { STORAGE_KEYS } from '../constants';
import {
  addQuickLink as addQuickLinkRequest,
  addSavedTab as addSavedTabRequest,
  deleteClipboardHistoryRecord,
  freezeIdleTabs as freezeIdleTabsRequest,
  getClipboardHistory as fetchClipboardHistory,
  getExtensionSettings,
  getPopupState,
  getSavedTabs,
  groupCurrentWindow,
  openClipboardHistorySource,
  restoreClipboardHistoryRecord,
  toggleClipboardHistoryPin,
  updateExtensionSettings,
  updateClipboardHistoryNote,
} from '../popup/runtimeClient';
import { DEFAULT_POPUP_SETTINGS, usePopupStore } from '../popup/store';
import { restoreClipboardRecordLocally } from '../popup/clipboardHistoryLogic';
import { getMessages } from '../i18n';
import type { PopupMessages } from '../i18n';
import type { AppLanguage } from '../i18n';
import { createQuickLink, hasDuplicateQuickLink } from '../newtab/quickLinkLogic';
import {
  isSupportedSavedTabUrl,
  SAVED_TAB_TITLE_LIMIT,
} from '../newtab/savedTabLogic';
import type { PopupSettings } from '../popup/types';
import { bumpTodayStats } from '../services/statsService';
import { openTabloomSidePanel } from '../utils/sidePanel';

const NOTICE_DURATION_MS = 2800;

/** Coordinates popup data, clipboard history, settings, and background requests. */
export function usePopupController(copy: PopupMessages, language: AppLanguage) {
  const stats = usePopupStore((state) => state.stats);
  const settings = usePopupStore((state) => state.settings);
  const isLoading = usePopupStore((state) => state.isLoading);
  const isGrouping = usePopupStore((state) => state.isGrouping);
  const isFreezing = usePopupStore((state) => state.isFreezing);
  const hasLoaded = usePopupStore((state) => state.hasLoaded);
  const notice = usePopupStore((state) => state.notice);
  const setStats = usePopupStore((state) => state.setStats);
  const setSettings = usePopupStore((state) => state.setSettings);
  const patchSetting = usePopupStore((state) => state.patchSetting);
  const setLoading = usePopupStore((state) => state.setLoading);
  const setGrouping = usePopupStore((state) => state.setGrouping);
  const setFreezing = usePopupStore((state) => state.setFreezing);
  const setHasLoaded = usePopupStore((state) => state.setHasLoaded);
  const setNotice = usePopupStore((state) => state.setNotice);
  const clipboardRecords = useClipboardStore((state) => state.records);
  const panelView = useClipboardStore((state) => state.panelView);
  const clipboardView = useClipboardStore((state) => state.view);
  const isClipboardLoading = useClipboardStore((state) => state.isLoading);
  const pendingUndo = useClipboardStore((state) => state.pendingUndo);
  const setClipboardRecords = useClipboardStore((state) => state.setRecords);
  const setPanelView = useClipboardStore((state) => state.setPanelView);
  const setClipboardView = useClipboardStore((state) => state.setView);
  const setClipboardLoading = useClipboardStore((state) => state.setLoading);
  const setPendingUndo = useClipboardStore((state) => state.setPendingUndo);
  const noticeTimer = useRef<number | undefined>(undefined);
  const copyRef = useRef(copy);
  copyRef.current = copy;
  const [isSavingQuickLink, setIsSavingQuickLink] = useState(false);
  const [isSavingForLater, setIsSavingForLater] = useState(false);

  const showNotice = useCallback(
    (
      kind: 'success' | 'error',
      message: string,
      action?: { label: string; onAction: () => void },
    ) => {
      window.clearTimeout(noticeTimer.current);
      setNotice(
        action && kind === 'success'
          ? { kind, message, action }
          : { kind, message },
      );
      noticeTimer.current = window.setTimeout(
        () => setNotice(null),
        NOTICE_DURATION_MS,
      );
    },
    [setNotice],
  );

  const refreshStats = useCallback(async () => {
    try {
      const popupState = await getPopupState();
      setStats({
        tabCount: popupState.tabCount,
        groupCount: popupState.groupCount,
      });
    } catch {
      showNotice('error', copyRef.current.readWindowError);
    }
  }, [setStats, showNotice]);

  const refreshClipboardHistory = useCallback(async () => {
    setClipboardLoading(true);
    try {
      setClipboardRecords(await fetchClipboardHistory());
    } catch {
      showNotice('error', copyRef.current.clipboard.historyLoadError);
    } finally {
      setClipboardLoading(false);
    }
  }, [setClipboardLoading, setClipboardRecords, showNotice]);

  useEffect(() => {
    let active = true;

    async function initialize(): Promise<void> {
      setLoading(true);
      try {
        const popupState = await getPopupState();
        if (!active) return;
        setSettings({ ...DEFAULT_POPUP_SETTINGS, ...popupState.settings });
        setStats({
          tabCount: popupState.tabCount,
          groupCount: popupState.groupCount,
        });
        await refreshClipboardHistory();
      } catch {
        if (active) showNotice('error', copyRef.current.loadError);
      } finally {
        if (active) {
          setLoading(false);
          setHasLoaded(true);
        }
      }
    }

    void initialize();
    return () => {
      active = false;
      window.clearTimeout(noticeTimer.current);
    };
  }, [
    refreshClipboardHistory,
    setHasLoaded,
    setLoading,
    setSettings,
    setStats,
    showNotice,
  ]);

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
  }, [setClipboardRecords]);

  const groupTabs = useCallback(async (): Promise<void> => {
    setGrouping(true);
    try {
      const result = await groupCurrentWindow();
      setStats(result);
      showNotice(
        'success',
        result.groupCount > 0
          ? copyRef.current.grouped(result.groupedTabCount, result.groupCount)
          : copyRef.current.noMatchingTabs,
      );
    } catch {
      showNotice('error', copyRef.current.groupError);
    } finally {
      setGrouping(false);
      await refreshStats();
    }
  }, [refreshStats, setGrouping, setStats, showNotice]);

  const freezeIdleTabs = useCallback(async (): Promise<void> => {
    setFreezing(true);
    try {
      const count = await freezeIdleTabsRequest();
      showNotice(
        'success',
        count > 0
          ? copyRef.current.freezeDone(count)
          : copyRef.current.freezeNone,
      );
    } catch {
      showNotice('error', copyRef.current.freezeError);
    } finally {
      setFreezing(false);
      await refreshStats();
    }
  }, [refreshStats, setFreezing, showNotice]);

  const openSidePanel = useCallback(async (): Promise<void> => {
    try {
      await openTabloomSidePanel();
    } catch {
      showNotice('error', getMessages(language).newTab.actionError);
    }
  }, [language, showNotice]);

  const addCurrentPageToQuickLink = useCallback(async (): Promise<void> => {
    const newTabCopy = getMessages(language).newTab;
    setIsSavingQuickLink(true);
    try {
      const [activeTab] = await chrome.tabs.query({
        active: true,
        currentWindow: true,
      });
      if (!activeTab?.url) {
        showNotice('error', newTabCopy.quickLinkUnsupported);
        return;
      }
      const link = createQuickLink(
        crypto.randomUUID(),
        activeTab.title?.trim() || activeTab.url,
        activeTab.url,
      );
      if (link === null) {
        showNotice('error', newTabCopy.quickLinkUnsupported);
        return;
      }
      const currentSettings = await getExtensionSettings();
      if (hasDuplicateQuickLink(currentSettings.quickLinks, link.url)) {
        showNotice('success', newTabCopy.quickLinkDuplicate);
        return;
      }
      await addQuickLinkRequest(link);
      showNotice('success', newTabCopy.quickLinkAdded);
    } catch {
      showNotice('error', newTabCopy.actionError);
    } finally {
      setIsSavingQuickLink(false);
    }
  }, [language, showNotice]);

  const saveCurrentPageForLater = useCallback(async (): Promise<void> => {
    const newTabCopy = getMessages(language).newTab;
    setIsSavingForLater(true);
    try {
      const [activeTab] = await chrome.tabs.query({
        active: true,
        currentWindow: true,
      });
      const url = activeTab?.url ?? activeTab?.pendingUrl ?? '';
      if (activeTab === undefined || !isSupportedSavedTabUrl(url)) {
        showNotice('error', newTabCopy.savePageUnsupported);
        return;
      }
      const saved = await getSavedTabs();
      if (saved.some((tab) => tab.url === url && !tab.completed)) {
        showNotice('success', newTabCopy.alreadySavedForLater);
        return;
      }
      await addSavedTabRequest(
        (activeTab.title?.trim() || url).slice(0, SAVED_TAB_TITLE_LIMIT),
        url,
      );
      await bumpTodayStats({ saved: 1 });
      showNotice('success', newTabCopy.savedForLater);
    } catch {
      showNotice('error', newTabCopy.actionError);
    } finally {
      setIsSavingForLater(false);
    }
  }, [language, showNotice]);

  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  const updateSetting = useCallback(
    async <Key extends keyof PopupSettings>(
      key: Key,
      value: PopupSettings[Key],
    ): Promise<void> => {
      const currentSettings = settingsRef.current;
      const previous = currentSettings[key];
      patchSetting(key, value);
      try {
        await updateExtensionSettings({ [key]: value });
      } catch {
        patchSetting(key, previous);
        showNotice('error', copyRef.current.saveSettingError);
        return;
      }

      if (key === 'autoGroupNewTabs' && value === true) {
        await groupTabs();
      }
      if (key === 'clipboardEnabled') {
        if (value === false) setPanelView('workspace');
        setClipboardView('overview');
        if (value === true) await refreshClipboardHistory();
      }
    },
    [
      groupTabs,
      patchSetting,
      refreshClipboardHistory,
      setPanelView,
      setClipboardView,
      showNotice,
    ],
  );

  const clipboardRecordsRef = useRef(clipboardRecords);
  clipboardRecordsRef.current = clipboardRecords;

  const deleteClipboardRecord = useCallback(
    async (recordId: string): Promise<void> => {
      const currentRecords = clipboardRecordsRef.current;
      const record = currentRecords.find(({ id }) => id === recordId);
      if (!record) return;
      setClipboardRecords(currentRecords.filter(({ id }) => id !== recordId));
      setPendingUndo(record);
      try {
        await deleteClipboardHistoryRecord(recordId);
        await refreshClipboardHistory();
        showNotice('success', copyRef.current.clipboard.deleted, {
          label: copyRef.current.clipboard.undo,
          onAction: () => {
            void (async () => {
              try {
                await restoreClipboardHistoryRecord(record);
                await refreshClipboardHistory();
                setPendingUndo(null);
                showNotice('success', copyRef.current.clipboard.restored);
              } catch {
                showNotice('error', copyRef.current.clipboard.historyLoadError);
              }
            })();
          },
        });
      } catch {
        try {
          setClipboardRecords(await fetchClipboardHistory());
        } catch {
          setClipboardRecords(
            restoreClipboardRecordLocally(
              useClipboardStore.getState().records,
              record,
            ),
          );
        }
        setPendingUndo(null);
        showNotice('error', copyRef.current.saveSettingError);
      }
    },
    [
      refreshClipboardHistory,
      setClipboardRecords,
      setPendingUndo,
      showNotice,
    ],
  );

  const openClipboardRecord = useCallback(
    async (url: string): Promise<void> => {
      try {
        await openClipboardHistorySource(url);
      } catch {
        showNotice('error', copyRef.current.clipboard.openError);
      }
    },
    [showNotice],
  );

  const copyClipboardRecord = useCallback(
    async (record: (typeof clipboardRecords)[number]): Promise<void> => {
      try {
        await copyClipboardText(record.text);
        showNotice('success', copyRef.current.clipboard.copied);
      } catch {
        showNotice('error', copyRef.current.clipboard.copyFailed);
      }
    },
    [showNotice],
  );

  const copyClipboardRecordWithSource = useCallback(
    async (record: (typeof clipboardRecords)[number]): Promise<void> => {
      try {
        await copyClipboardText(
          formatClipboardRecordWithSource(record, language),
        );
        showNotice('success', copyRef.current.clipboard.sourceCopied);
      } catch {
        showNotice('error', copyRef.current.clipboard.copyFailed);
      }
    },
    [language, showNotice],
  );

  const saveClipboardNote = useCallback(
    async (recordId: string, note: string): Promise<void> => {
      try {
        setClipboardRecords(await updateClipboardHistoryNote(recordId, note));
        showNotice('success', copyRef.current.clipboard.noteSaved);
      } catch {
        showNotice('error', copyRef.current.clipboard.noteError);
        throw new Error('Unable to save clipboard note.');
      }
    },
    [setClipboardRecords, showNotice],
  );

  const exportClipboard = useCallback(
    (format: ClipboardExportFormat): void => {
      try {
        downloadClipboardExport(clipboardRecords, format, language);
        showNotice('success', copyRef.current.clipboard.exportSuccess);
      } catch {
        showNotice('error', copyRef.current.clipboard.exportError);
      }
    },
    [clipboardRecords, language, showNotice],
  );

  const toggleClipboardPinRecord = useCallback(
    async (recordId: string): Promise<void> => {
      try {
        const nextRecords = await toggleClipboardHistoryPin(recordId);
        setClipboardRecords(nextRecords);
        const record = nextRecords.find(({ id }) => id === recordId);
        if (record) {
          showNotice(
            'success',
            record.isPinned
              ? copyRef.current.clipboard.pinnedTitle
              : copyRef.current.clipboard.unpinRecord('selection'),
          );
        }
      } catch {
        showNotice('error', copyRef.current.clipboard.historyLoadError);
      }
    },
    [setClipboardRecords, showNotice],
  );

  return {
    stats,
    settings,
    isLoading,
    isGrouping,
    isFreezing,
    hasLoaded,
    notice,
    groupTabs,
    freezeIdleTabs,
    openSidePanel,
    addCurrentPageToQuickLink,
    isSavingQuickLink,
    saveCurrentPageForLater,
    isSavingForLater,
    updateSetting,
    clipboardRecords,
    panelView,
    clipboardView,
    isClipboardLoading,
    pendingUndo,
    deleteClipboardRecord,
    openClipboardRecord,
    copyClipboardRecord,
    copyClipboardRecordWithSource,
    saveClipboardNote,
    exportClipboard,
    toggleClipboardPinRecord,
    setClipboardView,
    setPanelView,
  };
}
