import { ArrowRight, Inbox, Layers3, Settings2 } from 'lucide-react';

import { BrandMark } from '../components/BrandMark';
import { LanguageSwitcher } from '../components/LanguageSwitcher';
import { SettingToggle } from '../components/SettingToggle';
import { Spinner } from '../components/Spinner';
import { StatItem } from '../components/StatItem';
import { Toast } from '../components/Toast';
import { usePopupController } from '../hooks/usePopupController';
import { useTheme } from '../hooks/useTheme';
import { useLanguage } from '../hooks/useLanguage';

/** Main popup interface for organizing the active Chrome window. */
export function App() {
  useTheme();
  const { language, messages, setLanguage } = useLanguage();
  const copy = messages.popup;
  const {
    stats,
    settings,
    hasLoaded,
    isLoading,
    isGrouping,
    notice,
    groupTabs,
    updateSetting,
  } = usePopupController(copy);
  const hasTabs = stats.tabCount > 0;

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
          <LanguageSwitcher
            label={messages.languageControl}
            language={language}
            onChange={(value) => void setLanguage(value)}
          />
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
          <button
            className={isGrouping ? 'group-button is-working' : 'group-button'}
            type="button"
            disabled={!hasLoaded || isLoading || isGrouping}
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
        )}
      </section>

      <section className="settings-section" aria-labelledby="settings-title">
        <h2 id="settings-title">{copy.preferences}</h2>
        <div className="settings-list">
          <SettingToggle
            label={copy.rememberColors}
            description={copy.rememberColorsDescription}
            checked={settings.rememberColors}
            disabled={!hasLoaded || isGrouping}
            onChange={(checked) =>
              void updateSetting('rememberColors', checked)
            }
          />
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

      <footer className="app-footer">
        <span>{copy.appName}</span>
        <span>v0.1.1</span>
      </footer>

      {notice ? <Toast kind={notice.kind}>{notice.message}</Toast> : null}
    </main>
  );
}
