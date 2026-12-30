import {
  BookmarkPlus,
  Check,
  CircleX,
  Clock3,
  LayoutDashboard,
  RefreshCw,
  Search,
  Settings2,
  Snowflake,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { BrandMark } from '../components/BrandMark';
import { STORAGE_KEYS } from '../constants';
import { useLanguage } from '../hooks/useLanguage';
import { useTheme } from '../hooks/useTheme';
import { getLocalizedGroupTitle } from '../i18n';
import type { NewTabMessages } from '../i18n';
import { createQuickLink, hasDuplicateQuickLink } from '../newtab/quickLinkLogic';
import {
  isSupportedSavedTabUrl,
  SAVED_TAB_TITLE_LIMIT,
} from '../newtab/savedTabLogic';
import { freezeIdleTabs, getSavedTabs, addSavedTab } from '../popup/runtimeClient';
import type { DashboardGroup, DashboardTab } from '../newtab/types';
import { newTabService } from '../services/newTabService';
import { recordRecentlyClosedEntry } from '../services/recentlyClosedService';
import { bumpTodayStats } from '../services/statsService';
import type { QuickLink } from '../types';
import { filterSidepanelGroups } from './sidepanelLogic';

interface SidepanelToast {
  id: number;
  message: string;
  tone: 'success' | 'error';
}

function TabFavicon({ tab }: { tab: DashboardTab }): React.JSX.Element {
  const [failed, setFailed] = useState(false);
  if (failed || tab.url.length === 0) {
    return (
      <span className="sp-favicon sp-favicon-fallback" aria-hidden="true">
        {(tab.title || tab.hostname).slice(0, 1).toUpperCase()}
      </span>
    );
  }
  const src = `${chrome.runtime.getURL('_favicon/')}?pageUrl=${encodeURIComponent(tab.url)}&size=32`;
  return (
    <img
      className="sp-favicon"
      src={src}
      alt=""
      aria-hidden="true"
      onError={() => setFailed(true)}
    />
  );
}

/** Compact sidebar dashboard for the active window's tabs and quick actions. */
export function SidepanelApp(): React.JSX.Element {
  useTheme();
  const { language, messages } = useLanguage();
  const copy: NewTabMessages = messages.newTab;
  const copyRef = useRef(copy);
  copyRef.current = copy;

  const [groups, setGroups] = useState<DashboardGroup[]>([]);
  const [tabs, setTabs] = useState<DashboardTab[]>([]);
  const [quickLinks, setQuickLinks] = useState<QuickLink[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [busy, setBusy] = useState<string | null>(null);
  const [toast, setToast] = useState<SidepanelToast | null>(null);
  const generationRef = useRef(0);

  const notify = useCallback(
    (message: string, tone: 'success' | 'error' = 'success'): void => {
      setToast({ id: Date.now(), message, tone });
    },
    [],
  );

  useEffect(() => {
    if (toast === null) return;
    const timer = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const load = useCallback(async (showLoader = false): Promise<boolean> => {
    const generation = ++generationRef.current;
    if (showLoader) setLoading(true);
    try {
      const currentWindow = await chrome.windows.getCurrent();
      const snapshot = await newTabService.getNewTabSnapshot();
      if (generation !== generationRef.current) return false;
      const windowId = currentWindow.id;
      const windowTabs =
        windowId === undefined
          ? []
          : snapshot.tabs.filter((tab) => tab.windowId === windowId);
      const tabIds = new Set(windowTabs.map((tab) => tab.id));
      const windowGroups = snapshot.groups
        .map((group) => ({
          ...group,
          tabs: group.tabs.filter((tab) => tabIds.has(tab.id)),
        }))
        .filter((group) => group.tabs.length > 0);
      setTabs(windowTabs);
      setGroups(windowGroups);
      setQuickLinks(snapshot.quickLinks);
      return true;
    } catch {
      if (generation === generationRef.current) {
        notify(copyRef.current.loadError, 'error');
      }
      return false;
    } finally {
      if (generation === generationRef.current) setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    void load(true);
  }, [load]);

  useEffect(() => {
    const REFRESH_DEBOUNCE_MS = 250;
    let timer: number | undefined;
    const scheduleRefresh = (): void => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => void load(false), REFRESH_DEBOUNCE_MS);
    };
    const handleStorageChange = (
      changes: Record<string, chrome.storage.StorageChange>,
      areaName: string,
    ): void => {
      if (
        areaName === 'sync' &&
        (changes[STORAGE_KEYS.settings] !== undefined ||
          changes[STORAGE_KEYS.customGroups] !== undefined)
      ) {
        scheduleRefresh();
      }
    };
    window.addEventListener('focus', scheduleRefresh);
    document.addEventListener('visibilitychange', scheduleRefresh);
    chrome.tabs.onCreated.addListener(scheduleRefresh);
    chrome.tabs.onRemoved.addListener(scheduleRefresh);
    chrome.tabs.onUpdated.addListener(scheduleRefresh);
    chrome.tabs.onMoved.addListener(scheduleRefresh);
    chrome.tabs.onActivated.addListener(scheduleRefresh);
    chrome.tabs.onAttached.addListener(scheduleRefresh);
    chrome.tabs.onDetached.addListener(scheduleRefresh);
    chrome.tabs.onReplaced.addListener(scheduleRefresh);
    chrome.windows.onFocusChanged.addListener(scheduleRefresh);
    chrome.storage.onChanged.addListener(handleStorageChange);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('focus', scheduleRefresh);
      document.removeEventListener('visibilitychange', scheduleRefresh);
      chrome.tabs.onCreated.removeListener(scheduleRefresh);
      chrome.tabs.onRemoved.removeListener(scheduleRefresh);
      chrome.tabs.onUpdated.removeListener(scheduleRefresh);
      chrome.tabs.onMoved.removeListener(scheduleRefresh);
      chrome.tabs.onActivated.removeListener(scheduleRefresh);
      chrome.tabs.onAttached.removeListener(scheduleRefresh);
      chrome.tabs.onDetached.removeListener(scheduleRefresh);
      chrome.tabs.onReplaced.removeListener(scheduleRefresh);
      chrome.windows.onFocusChanged.removeListener(scheduleRefresh);
      chrome.storage.onChanged.removeListener(handleStorageChange);
    };
  }, [load]);

  const runAction = useCallback(
    async (
      key: string,
      action: () => Promise<string | void>,
      success: string,
    ): Promise<void> => {
      setBusy(key);
      try {
        const result = await action();
        await load(false);
        notify(typeof result === 'string' ? result : success);
      } catch {
        notify(copyRef.current.actionError, 'error');
      } finally {
        setBusy(null);
      }
    },
    [load, notify],
  );

  const visibleGroups = useMemo(
    () =>
      filterSidepanelGroups(groups, query, (group) =>
        getLocalizedGroupTitle(group.key, group.title, language),
      ),
    [groups, language, query],
  );

  const activeTab = tabs.find((tab) => tab.active);

  const focusTab = (tab: DashboardTab): void => {
    setBusy(`focus-${tab.id}`);
    void (async () => {
      try {
        await chrome.tabs.update(tab.id, { active: true });
        await chrome.windows.update(tab.windowId, { focused: true });
        notify(copyRef.current.tabFocused);
      } catch {
        notify(copyRef.current.actionError, 'error');
      } finally {
        setBusy(null);
      }
    })();
  };

  const addCurrentPage = (): void => {
    void (async () => {
      setBusy('quick-link');
      try {
        if (activeTab === undefined) {
          notify(copyRef.current.quickLinkUnsupported, 'error');
          return;
        }
        const link = createQuickLink(
          crypto.randomUUID(),
          activeTab.title.trim() || activeTab.hostname || activeTab.url,
          activeTab.url,
        );
        if (link === null) {
          notify(copyRef.current.quickLinkUnsupported, 'error');
          return;
        }
        if (hasDuplicateQuickLink(quickLinks, link.url)) {
          notify(copyRef.current.quickLinkDuplicate);
          return;
        }
        await newTabService.addQuickLink(link);
        await load(false);
        notify(copyRef.current.quickLinkAdded);
      } catch {
        notify(copyRef.current.actionError, 'error');
      } finally {
        setBusy(null);
      }
    })();
  };

  const saveCurrentPageForLater = (): void => {
    void (async () => {
      setBusy('save-current');
      try {
        if (
          activeTab === undefined ||
          !isSupportedSavedTabUrl(activeTab.url)
        ) {
          notify(copyRef.current.savePageUnsupported, 'error');
          return;
        }
        const saved = await getSavedTabs();
        if (saved.some((tab) => tab.url === activeTab.url && !tab.completed)) {
          notify(copyRef.current.alreadySavedForLater);
          return;
        }
        await addSavedTab(
          (activeTab.title.trim() || activeTab.url).slice(
            0,
            SAVED_TAB_TITLE_LIMIT,
          ),
          activeTab.url,
        );
        await bumpTodayStats({ saved: 1 });
        notify(copyRef.current.savedForLater);
      } catch {
        notify(copyRef.current.actionError, 'error');
      } finally {
        setBusy(null);
      }
    })();
  };

  const freezeIdle = (): void => {
    void (async () => {
      setBusy('freeze');
      try {
        const count = await freezeIdleTabs();
        await load(false);
        notify(
          count > 0
            ? copyRef.current.freezeIdleDone(count)
            : copyRef.current.freezeIdleNone,
        );
      } catch {
        notify(copyRef.current.actionError, 'error');
      } finally {
        setBusy(null);
      }
    })();
  };

  return (
    <main className="sp-shell">
      <header className="sp-header">
        <div className="sp-brand">
          <BrandMark />
          <div>
            <h1>{copy.appName}</h1>
            <p>
              {messages.popup.currentWindow} · {tabs.length}
            </p>
          </div>
        </div>
        <div className="sp-header-actions">
          <button
            type="button"
            title={copy.saveCurrentPageForLater}
            aria-label={copy.saveCurrentPageForLater}
            disabled={busy !== null}
            onClick={saveCurrentPageForLater}
          >
            <Clock3 aria-hidden="true" />
          </button>
          <button
            type="button"
            title={copy.addCurrentPageToQuickLinks}
            aria-label={copy.addCurrentPageToQuickLinks}
            disabled={busy !== null}
            onClick={addCurrentPage}
          >
            <BookmarkPlus aria-hidden="true" />
          </button>
          <button
            type="button"
            title={copy.openDashboard}
            aria-label={copy.openDashboard}
            onClick={() => void chrome.tabs.create({})}
          >
            <LayoutDashboard aria-hidden="true" />
          </button>
          <button
            type="button"
            title={copy.openSettings}
            aria-label={copy.openSettings}
            onClick={() => void chrome.runtime.openOptionsPage()}
          >
            <Settings2 aria-hidden="true" />
          </button>
          <button
            type="button"
            title={copy.refreshDashboard}
            aria-label={copy.refreshDashboard}
            disabled={loading || busy !== null}
            onClick={() => void load(true)}
          >
            <RefreshCw className={loading ? 'sp-spin' : ''} aria-hidden="true" />
          </button>
        </div>
      </header>

      <label className="sp-search">
        <Search aria-hidden="true" />
        <input
          type="search"
          value={query}
          placeholder={copy.searchOpenTabs}
          aria-label={copy.searchOpenTabs}
          onChange={(event) => setQuery(event.target.value)}
        />
        {query.length > 0 ? (
          <button
            type="button"
            title={copy.clearSearch}
            aria-label={copy.clearSearch}
            onClick={() => setQuery('')}
          >
            <X aria-hidden="true" />
          </button>
        ) : null}
      </label>

      <div className="sp-toolbar">
        <button
          type="button"
          className="sp-freeze-button"
          disabled={busy !== null}
          onClick={freezeIdle}
        >
          <Snowflake aria-hidden="true" />
          <span>
            {busy === 'freeze' ? copy.working : copy.actionFreezeIdle}
          </span>
        </button>
      </div>

      {quickLinks.length > 0 ? (
        <div className="sp-quick-links" aria-label={copy.quickLaunch}>
          {quickLinks.map((link) => (
            <button
              type="button"
              key={link.id}
              title={link.url}
              onClick={() => void newTabService.openQuickLink(link)}
            >
              {link.title.slice(0, 1).toUpperCase()}
            </button>
          ))}
        </div>
      ) : null}

      <div className="sp-content">
        {loading && groups.length === 0 ? (
          <p className="sp-empty">{copy.loadingOpenTabs}</p>
        ) : tabs.length === 0 ? (
          <p className="sp-empty">{copy.noWebTabs}</p>
        ) : visibleGroups.length === 0 ? (
          <p className="sp-empty">{copy.noMatchingTabs}</p>
        ) : (
          visibleGroups.map((group) => {
            const title = getLocalizedGroupTitle(
              group.key,
              group.title,
              language,
            );
            return (
              <section className="sp-group" key={group.key}>
                <header className="sp-group-header">
                  <strong>{title}</strong>
                  <span>{group.tabs.length}</span>
                </header>
                <ul className="sp-tab-list">
                  {group.tabs.map((tab) => (
                    <li
                      className={`sp-tab${tab.active ? ' active' : ''}`}
                      key={tab.id}
                    >
                      <button
                        type="button"
                        className="sp-tab-main"
                        title={tab.url}
                        disabled={busy !== null}
                        onClick={() => focusTab(tab)}
                      >
                        <TabFavicon tab={tab} />
                        <span className="sp-tab-text">
                          <strong>{tab.title || tab.hostname}</strong>
                          <small>{tab.hostname}</small>
                        </span>
                      </button>
                      <div className="sp-tab-actions">
                        <button
                          type="button"
                          title={copy.saveTabForLater(tab.title || tab.hostname)}
                          aria-label={copy.saveTabForLater(tab.title || tab.hostname)}
                          disabled={busy !== null}
                          onClick={() =>
                            void runAction(
                              `save-${tab.id}`,
                              async () => {
                                const added =
                                  await newTabService.saveTabForLater(tab);
                                if (added) {
                                  await bumpTodayStats({ saved: 1 });
                                  return;
                                }
                                return copyRef.current.alreadySavedForLater;
                              },
                              copyRef.current.savedForLater,
                            )
                          }
                        >
                          <Clock3 aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          title={copy.closeTab(tab.title || tab.hostname)}
                          aria-label={copy.closeTab(tab.title || tab.hostname)}
                          disabled={busy !== null}
                          onClick={() =>
                            void runAction(
                              `close-${tab.id}`,
                              async () => {
                                await newTabService.closeDashboardTabs([
                                  tab.id,
                                ]);
                                await bumpTodayStats({ closed: 1 });
                                void recordRecentlyClosedEntry({
                                  kind: 'tab',
                                  label:
                                    tab.title || tab.hostname || tab.url,
                                  tabs: [
                                    {
                                      title: tab.title,
                                      url: tab.url,
                                      windowId: tab.windowId,
                                    },
                                  ],
                                }).catch(() => undefined);
                              },
                              copyRef.current.tabClosed,
                            )
                          }
                        >
                          <X aria-hidden="true" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })
        )}
      </div>

      {toast !== null ? (
        <div
          className={`sp-toast ${toast.tone}`}
          role={toast.tone === 'error' ? 'alert' : 'status'}
          key={toast.id}
        >
          {toast.tone === 'success' ? (
            <Check aria-hidden="true" />
          ) : (
            <CircleX aria-hidden="true" />
          )}
          <span>{toast.message}</span>
        </div>
      ) : null}
    </main>
  );
}