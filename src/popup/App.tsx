import {
  ArrowRight,
  BookmarkPlus,
  Clock3,
  Inbox,
  Layers3,
  PanelRight,
  Settings2,
  Snowflake,
} from 'lucide-react';

import { BrandMark } from '../components/BrandMark';
import { SettingToggle } from '../components/SettingToggle';
import { Spinner } from '../components/Spinner';
import { StatItem } from '../components/StatItem';
import { Toast } from '../components/Toast';
import { usePopupController } from '../hooks/usePopupController';
import { useTheme } from '../hooks/useTheme';
import { useLanguage } from '../hooks/useLanguage';
import { ClipboardHistory } from './ClipboardHistory';
import {
  getClipboardCountBadgeVisible,
  getVisiblePanelTabs,
} from './clipboardHistoryLogic';

const EXTENSION_VERSION = (() => {
  try {
    return chrome.runtime.getManifest().version;
  } catch {
    return '';
  }
})();

/** Main popup interface for organizing the active Chrome window. */
export function App() {
  useTheme();
  const { language, messages } = useLanguage();
  const copy = messages.popup;
  const newTabCopy = messages.newTab;
  const {
    stats,
    settings,
    hasLoaded,
    isLoading,
    isGrouping,
    isFreezing,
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
    isClipboardLoading,
    deleteClipboardRecord,
    openClipboardRecord,
    copyClipboardRecord,
    copyClipboardRecordWithSource,
    saveClipboardNote,
    exportClipboard,
    toggleClipboardPinRecord,
    panelView,
    setPanelView,
  } = usePopupController(copy, language);
  const hasTabs = stats.tabCount > 0;
  const panelTabs = getVisiblePanelTabs(settings.clipboardEnabled);

  return (
    <main className="app-shell">
      <header className="app-header">
        <div className="brand">
          <BrandMark />
          <div>
            <h1>{copy.appName}</h1>
            <p>{copy.currentWindow}</p>
          </div>
        </div>
        <div className="header-controls">
          <button
            className="settings-button"
            type="button"
            title={newTabCopy.openSidePanel}
            aria-label={newTabCopy.openSidePanel}
            onClick={() => void openSidePanel()}
          >
            <PanelRight />
          </button>
          <button
            className="settings-button"
            type="button"
            title={copy.manageRules}
            aria-label={copy.manageRules}
            onClick={() => void chrome.runtime.openOptionsPage()}
          >
            <Settings2 />
          </button>
          <span
            className="status-dot"
            title={copy.ready}
            aria-label={copy.ready}
          />
        </div>
      </header>

      <section className="stats-band" aria-label={copy.windowStats}>
        <StatItem
          label={copy.tabs}
          value={stats.tabCount}
          loading={isLoading}
        />
        <span className="stats-divider" aria-hidden="true" />
        <StatItem
          label={copy.groups}
          value={stats.groupCount}
          loading={isLoading}
        />
      </section>

      <nav
        className="panel-tabs"
        role="tablist"
        aria-label={copy.clipboard.workspaceTab}
      >
        {panelTabs.map((tab) => {
          const isSelected = panelView === tab;
          const isClipboardTab = tab === 'clipboard';
          return (
            <button
              aria-selected={isSelected}
              className={isSelected ? 'panel-tab is-active' : 'panel-tab'}
              key={tab}
              role="tab"
              type="button"
              onClick={() => setPanelView(tab)}
            >
              <span>
                {isClipboardTab
                  ? copy.clipboard.clipboardTab
                  : copy.clipboard.workspaceTab}
              </span>
              {isClipboardTab &&
              getClipboardCountBadgeVisible(clipboardRecords.length) ? (
                <span
                  className="panel-tab-count"
                  aria-label={copy.clipboard.clipboardCount(
                    clipboardRecords.length,
                  )}
                >
                  {copy.clipboard.clipboardCount(clipboardRecords.length)}
                </span>
              ) : null}
            </button>
          );
        })}
      </nav>

      {settings.clipboardEnabled && panelView === 'clipboard' ? (
        <ClipboardHistory
          copy={copy.clipboard}
          language={language}
          records={clipboardRecords}
          view="history"
          isLoading={isClipboardLoading}
          onViewChange={() => setPanelView('workspace')}
          onOpen={(url) => void openClipboardRecord(url)}
          onDelete={(id) => void deleteClipboardRecord(id)}
          onCopy={(record) => void copyClipboardRecord(record)}
          onCopyWithSource={(record) =>
            void copyClipboardRecordWithSource(record)
          }
          onTogglePin={(record) => void toggleClipboardPinRecord(record.id)}
          onSaveNote={saveClipboardNote}
          onExport={exportClipboard}
        />
      ) : (
        <>
          <section className="action-section" aria-live="polite">
            {!isLoading && !hasTabs ? (
              <div className="empty-state">
                <Inbox className="empty-icon" aria-hidden="true" />
                <div>
                  <strong>{copy.noTabs}</strong>
                  <span>{copy.openPage}</span>
                </div>
              </div>
            ) : (
              <div className="action-buttons">
                <button
                  className={
                    isGrouping ? 'group-button is-working' : 'group-button'
                  }
                  type="button"
                  disabled={!hasLoaded || isLoading || isGrouping || isFreezing}
                  onClick={() => void groupTabs()}
                >
                  {isGrouping ? (
                    <>
                      <Spinner label={copy.groupingTabs} />
                      <span>{copy.organizing}</span>
                    </>
                  ) : (
                    <>
                      <Layers3 className="button-icon" aria-hidden="true" />
                      <span>{copy.groupTabs}</span>
                      <ArrowRight className="button-arrow" aria-hidden="true" />
                    </>
                  )}
                </button>
                <button
                  className={
                    isFreezing ? 'freeze-button is-working' : 'freeze-button'
                  }
                  type="button"
                  disabled={!hasLoaded || isLoading || isGrouping || isFreezing}
                  onClick={() => void freezeIdleTabs()}
                >
                  {isFreezing ? (
                    <>
                      <Spinner label={copy.freezingTabs} />
                      <span>{copy.freezingTabs}</span>
                    </>
                  ) : (
                    <>
                      <Snowflake className="button-icon" aria-hidden="true" />
                      <span>{copy.freezeIdleTabs}</span>
                    </>
                  )}
                </button>
              </div>
            )}
            <button
              className="save-page-button"
              type="button"
              disabled={!hasLoaded || isLoading || isSavingQuickLink}
              onClick={() => void addCurrentPageToQuickLink()}
            >
              {isSavingQuickLink ? (
                <Spinner label={newTabCopy.working} />
              ) : (
                <BookmarkPlus className="button-icon" aria-hidden="true" />
              )}
              <span>
                {isSavingQuickLink
                  ? newTabCopy.working
                  : newTabCopy.addCurrentPageToQuickLinks}
              </span>
            </button>
            <button
              className="save-page-button"
              type="button"
              disabled={!hasLoaded || isLoading || isSavingForLater}
              onClick={() => void saveCurrentPageForLater()}
            >
              {isSavingForLater ? (
                <Spinner label={newTabCopy.working} />
              ) : (
                <Clock3 className="button-icon" aria-hidden="true" />
              )}
              <span>
                {isSavingForLater
                  ? newTabCopy.working
                  : newTabCopy.saveCurrentPageForLater}
              </span>
            </button>
          </section>

          <section
            className="settings-section"
            aria-labelledby="settings-title"
          >
            <h2 id="settings-title">{copy.preferences}</h2>
            <div className="settings-list">
              <SettingToggle
                label={copy.clipboard.enabledLabel}
                description={
                  settings.clipboardEnabled
                    ? copy.clipboard.enabledDescription
                    : copy.clipboard.disabledDescription
                }
                checked={settings.clipboardEnabled}
                disabled={!hasLoaded || isGrouping}
                onChange={(checked) =>
                  void updateSetting('clipboardEnabled', checked)
                }
              />
            </div>
            <div className="settings-list">
              <SettingToggle
                label={copy.collapseGroups}
                description={copy.collapseGroupsDescription}
                checked={settings.collapseGroups}
                disabled={!hasLoaded || isGrouping}
                onChange={(checked) =>
                  void updateSetting('collapseGroups', checked)
                }
              />
              <SettingToggle
                label={copy.autoGroupNewTabs}
                description={copy.autoGroupDescription}
                checked={settings.autoGroupNewTabs}
                disabled={!hasLoaded || isGrouping}
                onChange={(checked) =>
                  void updateSetting('autoGroupNewTabs', checked)
                }
              />
              <SettingToggle
                label={copy.autoFreezeTabs}
                description={copy.autoFreezeDescription}
                checked={settings.autoFreezeTabs}
                disabled={!hasLoaded || isGrouping}
                onChange={(checked) =>
                  void updateSetting('autoFreezeTabs', checked)
                }
              />
            </div>
          </section>
        </>
      )}

      <footer className="app-footer">
        <span>{copy.appName}</span>
        <span>{EXTENSION_VERSION ? `v${EXTENSION_VERSION}` : null}</span>
      </footer>

      {notice ? (
        <Toast
          actionLabel={
            notice.kind === 'success' ? notice.action?.label : undefined
          }
          kind={notice.kind}
          onAction={
            notice.kind === 'success' ? notice.action?.onAction : undefined
          }
        >
          {notice.message}
        </Toast>
      ) : null}
    </main>
  );
}
