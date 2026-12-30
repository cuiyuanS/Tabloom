import {
  AlertCircle,
  ClipboardList,
  DatabaseBackup,
  Check,
  Download,
  ExternalLink,
  EyeOff,
  Keyboard,
  LoaderCircle,
  PauseCircle,
  Plus,
  RotateCcw,
  Snowflake,
  SunMoon,
  ShieldOff,
  Sparkles,
  Tags,
  Trash2,
  Upload,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { LanguageSwitcher } from '../components/LanguageSwitcher';
import { useLanguage } from '../hooks/useLanguage';
import { useTheme } from '../hooks/useTheme';
import type { LanguagePreference, OptionsMessages } from '../i18n';
import {
  AUTO_FREEZE_DELAY_OPTIONS,
  DEFAULT_SETTINGS,
  STORAGE_KEYS,
} from '../constants';
import { updateExtensionSettings } from '../popup/runtimeClient';
import {
  applyBackup,
  exportBackup,
  parseBackupFile,
  type TabloomBackup,
} from '../services/backupService';
import { getSettings, normalizeSettings } from '../services/storageService';
import { markOnboardingPending } from '../services/onboardingService';
import type {
  AccentTheme,
  CustomRule,
  ExtensionSettings,
  ThemeMode,
} from '../types';
import {
  hasDuplicateDomain,
  normalizeCustomRule,
  normalizeDomainInput,
} from './ruleLogic';
import {
  OPTIONS_SETTING_KEYS,
  createSettingsPatch,
  mergeSettingsPreservingDirtyFields,
} from './settingsDraftLogic';
import { buildShortcutRows } from './shortcutLogic';

type DomainListKey =
  | 'ignoredDomains'
  | 'blockedDomains'
  | 'autoFreezeIgnoredDomains'
  | 'clipboardPausedDomains';
type Notice = 'saved' | 'error' | null;
const MAX_SAVE_RETRIES = 2;

/** Renders the synchronized domain rule management page. */
export function App(): React.JSX.Element {
  useTheme();
  const { preference, messages, setLanguage } = useLanguage();
  const copy = messages.options;
  const [savedSettings, setSavedSettings] = useState<ExtensionSettings | null>(
    null,
  );
  const [draft, setDraftState] = useState<ExtensionSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<Notice>(null);
  const [retryAttempt, setRetryAttempt] = useState(0);
  const [backupStatus, setBackupStatus] = useState<'imported' | 'error' | null>(
    null,
  );
  const [pendingBackup, setPendingBackup] = useState<{
    backup: TabloomBackup;
    fileName: string;
  } | null>(null);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [resetBusy, setResetBusy] = useState(false);
  const backupFileRef = useRef<HTMLInputElement>(null);
  const savedSettingsRef = useRef<ExtensionSettings | null>(null);
  const draftRef = useRef<ExtensionSettings | null>(null);
  const saveInFlight = useRef(false);
  // Signature of the draft whose save last failed. Used to restart the retry
  // budget once the user edits the draft again, so a run of failures can never
  // permanently deadlock autosave (there is no manual save button).
  const lastFailedSignatureRef = useRef<string | null>(null);
  const setDraft = useCallback<
    React.Dispatch<React.SetStateAction<ExtensionSettings | null>>
  >((nextDraft) => {
    setDraftState((current) => {
      const next =
        typeof nextDraft === 'function' ? nextDraft(current) : nextDraft;
      draftRef.current = next;
      return next;
    });
  }, []);

  useEffect(() => {
    let active = true;
    const load = async (): Promise<void> => {
      try {
        const settings = await getSettings();
        if (!active) return;
        savedSettingsRef.current = settings;
        draftRef.current = settings;
        setSavedSettings(settings);
        setDraft(settings);
      } catch {
        if (active) setNotice('error');
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [setDraft]);

  useEffect(() => {
    draftRef.current = draft;
  }, [draft]);

  useEffect(() => {
    const handleSettingsChange = (
      changes: Record<string, chrome.storage.StorageChange>,
      areaName: string,
    ): void => {
      const settingsChange = changes[STORAGE_KEYS.settings];
      // Also react when the settings item is removed (sync clear / another
      // device), so the form resets to defaults instead of keeping stale draft.
      if (areaName !== 'sync' || settingsChange === undefined) return;
      const external = normalizeSettings(settingsChange.newValue);
      const base = savedSettingsRef.current;
      const current = draftRef.current;
      if (base === null || current === null) return;
      const nextDraft = mergeSettingsPreservingDirtyFields(
        base,
        current,
        external,
      );
      savedSettingsRef.current = external;
      draftRef.current = nextDraft;
      setSavedSettings(external);
      setDraft(nextDraft);
    };
    chrome.storage.onChanged.addListener(handleSettingsChange);
    return () => chrome.storage.onChanged.removeListener(handleSettingsChange);
  }, [setDraft]);

  const dirty = useMemo(
    () =>
      draft !== null &&
      savedSettings !== null &&
      serializeRules(draft) !== serializeRules(savedSettings),
    [draft, savedSettings],
  );

  useEffect(() => {
    if (dirty) setNotice(null);
  }, [dirty]);

  const draftDirty = dirty;
  const dirtyRef = useRef(draftDirty);
  dirtyRef.current = draftDirty;

  const save = useCallback(async (): Promise<void> => {
    const requestDraft = draftRef.current;
    const savedNow = savedSettingsRef.current;
    if (
      requestDraft === null ||
      savedNow === null ||
      !dirtyRef.current ||
      saveInFlight.current
    ) {
      return;
    }
    const patch = createSettingsPatch(savedNow, requestDraft);
    if (Object.keys(patch).length === 0) return;
    saveInFlight.current = true;
    setNotice(null);
    try {
      const settings = await updateExtensionSettings(patch);
      const current = draftRef.current ?? requestDraft;
      const nextDraft = mergeSettingsPreservingDirtyFields(
        requestDraft,
        current,
        settings,
      );
      savedSettingsRef.current = settings;
      draftRef.current = nextDraft;
      setSavedSettings(settings);
      setDraft(nextDraft);
      lastFailedSignatureRef.current = null;
      setRetryAttempt(0);
      setNotice('saved');
    } catch {
      setNotice('error');
      lastFailedSignatureRef.current = serializeRules(requestDraft);
      setRetryAttempt((attempt) =>
        attempt < MAX_SAVE_RETRIES ? attempt + 1 : attempt,
      );
    } finally {
      saveInFlight.current = false;
    }
  }, [setDraft]);

  useEffect(() => {
    if (!dirty) return undefined;
    if (retryAttempt >= MAX_SAVE_RETRIES) {
      // Automatic retries for the previously failed payload are exhausted. If
      // the user has since edited the draft (its signature no longer matches the
      // payload that failed), restart the retry budget so a transient failure
      // cannot permanently strand later edits with no way to recover.
      if (
        draft !== null &&
        serializeRules(draft) !== lastFailedSignatureRef.current
      ) {
        setRetryAttempt(0);
      }
      return undefined;
    }
    const delay = retryAttempt === 0 ? 250 : 500 * 2 ** (retryAttempt - 1);
    const timer = window.setTimeout(() => void save(), delay);
    return () => window.clearTimeout(timer);
  }, [dirty, retryAttempt, save, draft]);

  if (loading) {
    return (
      <main className="options-loading" aria-label={copy.loading}>
        <LoaderCircle className="spin" />
        <span>{copy.loading}</span>
      </main>
    );
  }

  if (draft === null || savedSettings === null) {
    return (
      <main className="options-loading error" role="alert">
        <AlertCircle />
        <span>{copy.loadError}</span>
      </main>
    );
  }

  const allDomains = [
    ...draft.ignoredDomains,
    ...draft.blockedDomains,
    ...draft.customRules.map((rule) => rule.domain),
  ];

  const handleBackupFile = async (file: File): Promise<void> => {
    try {
      const backup = await parseBackupFile(file);
      setPendingBackup({ backup, fileName: file.name });
      setBackupStatus(null);
    } catch {
      setPendingBackup(null);
      setBackupStatus('error');
    }
  };

  const confirmBackupImport = async (): Promise<void> => {
    if (pendingBackup === null) return;
    try {
      await applyBackup(pendingBackup.backup);
      setPendingBackup(null);
      setResetConfirmOpen(false);
      setBackupStatus('imported');
    } catch {
      setBackupStatus('error');
    }
  };

  const confirmResetDefaults = async (): Promise<void> => {
    if (resetBusy) return;
    setResetBusy(true);
    try {
      const defaults = await updateExtensionSettings({ ...DEFAULT_SETTINGS });
      dirtyRef.current = false;
      lastFailedSignatureRef.current = null;
      setRetryAttempt(0);
      savedSettingsRef.current = defaults;
      draftRef.current = defaults;
      setSavedSettings(defaults);
      setDraft(defaults);
      setResetConfirmOpen(false);
      setPendingBackup(null);
      setBackupStatus(null);
      setNotice('saved');
    } catch {
      setNotice('error');
    } finally {
      setResetBusy(false);
    }
  };

  return (
    <main className="options-shell">
      <header className="options-header">
        <div className="options-brand">
          <span className="options-mark" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          <strong>{messages.newTab.appName}</strong>
        </div>
      </header>

      <div className="options-content">
        <div className="options-intro">
          <div>
            <span className="eyebrow">{copy.eyebrow}</span>
            <h1>{copy.title}</h1>
            <p>{copy.description}</p>
          </div>
          <div className={`save-state ${dirty ? 'dirty' : ''}`}>
            {dirty ? <AlertCircle /> : <Check />}
            {dirty ? copy.unsaved : copy.saved}
          </div>
        </div>

        <AppearanceSection
          settings={draft}
          copy={copy}
          languageControlLabel={messages.languageControl}
          followBrowserLabel={messages.followBrowser}
          languagePreference={preference}
          onLanguageChange={(value) => void setLanguage(value)}
          onThemeModeChange={(themeMode) =>
            setDraft((current) =>
              current === null ? current : { ...current, themeMode },
            )
          }
          onAccentChange={(accentTheme) =>
            setDraft((current) =>
              current === null ? current : { ...current, accentTheme },
            )
          }
        />

        <section className="rule-section clipboard-options-section">
          <div className="rule-heading">
            <span className="section-icon appearance" aria-hidden="true">
              <ClipboardList />
            </span>
            <div>
              <h2>{copy.behaviorTitle}</h2>
              <p>{copy.behaviorDescription}</p>
            </div>
          </div>
          <div className="options-setting-list">
            <OptionsSettingToggle
              label={copy.clipboardTitle}
              description={copy.clipboardDescription}
              checked={draft.clipboardEnabled}
              onChange={(clipboardEnabled) =>
                setDraft((current) =>
                  current === null ? current : { ...current, clipboardEnabled },
                )
              }
            />
            <OptionsSettingToggle
              label={copy.collapseGroups}
              description={copy.collapseGroupsDescription}
              checked={draft.collapseGroups}
              onChange={(collapseGroups) =>
                setDraft((current) =>
                  current === null ? current : { ...current, collapseGroups },
                )
              }
            />
            <OptionsSettingToggle
              label={copy.autoGroupNewTabs}
              description={copy.autoGroupDescription}
              checked={draft.autoGroupNewTabs}
              onChange={(autoGroupNewTabs) =>
                setDraft((current) =>
                  current === null ? current : { ...current, autoGroupNewTabs },
                )
              }
            />
            <OptionsSettingToggle
              label={copy.autoFreezeTabs}
              description={copy.autoFreezeDescription}
              checked={draft.autoFreezeTabs}
              onChange={(autoFreezeTabs) =>
                setDraft((current) =>
                  current === null ? current : { ...current, autoFreezeTabs },
                )
              }
            />
            <div className="options-setting-row">
              <span className="control-label">{copy.freezeDelayLabel}</span>
              <p className="options-setting-hint">
                {copy.freezeDelayDescription}
              </p>
              <div
                className="theme-mode-control freeze-delay-control"
                role="group"
                aria-label={copy.freezeDelayLabel}
              >
                {AUTO_FREEZE_DELAY_OPTIONS.map((minutes) => (
                  <button
                    key={minutes}
                    type="button"
                    className={
                      draft.autoFreezeDelayMinutes === minutes ? 'active' : ''
                    }
                    aria-pressed={draft.autoFreezeDelayMinutes === minutes}
                    onClick={() =>
                      setDraft((current) =>
                        current === null
                          ? current
                          : { ...current, autoFreezeDelayMinutes: minutes },
                      )
                    }
                  >
                    {copy.freezeDelayOption(minutes)}
                  </button>
                ))}
              </div>
            </div>
            <OptionsSettingToggle
              label={copy.mirrorTitle}
              description={copy.mirrorDescription}
              checked={draft.mirrorNativeGroups}
              onChange={(mirrorNativeGroups) =>
                setDraft((current) =>
                  current === null
                    ? current
                    : { ...current, mirrorNativeGroups },
                )
              }
            />
          </div>
        </section>

        <section className="rule-section backup-section">
          <div className="rule-heading">
            <span className="section-icon appearance" aria-hidden="true">
              <DatabaseBackup />
            </span>
            <div>
              <h2>{copy.backupTitle}</h2>
              <p>{copy.backupDescription}</p>
            </div>
          </div>
          <div className="backup-actions">
            <button
              className="backup-button"
              type="button"
              onClick={() => {
                void exportBackup().catch(() => setBackupStatus('error'));
              }}
            >
              <Download /> {copy.exportBackup}
            </button>
            <button
              className="backup-button"
              type="button"
              onClick={() => backupFileRef.current?.click()}
            >
              <Upload /> {copy.importBackup}
            </button>
            <input
              ref={backupFileRef}
              type="file"
              accept="application/json,.json"
              hidden
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file !== undefined) void handleBackupFile(file);
                event.target.value = '';
              }}
            />
            {pendingBackup !== null ? (
              <div
                className="backup-confirm"
                role="alertdialog"
                aria-label={copy.backupConfirmTitle}
              >
                <strong>{copy.backupConfirmTitle}</strong>
                <p>
                  {copy.backupConfirmDescription}
                  <span className="backup-file-name">
                    {pendingBackup.fileName}
                  </span>
                </p>
                <div className="backup-confirm-actions">
                  <button
                    className="backup-button primary"
                    type="button"
                    onClick={() => void confirmBackupImport()}
                  >
                    {copy.confirmImport}
                  </button>
                  <button
                    className="backup-button"
                    type="button"
                    onClick={() => setPendingBackup(null)}
                  >
                    {copy.cancel}
                  </button>
                </div>
              </div>
            ) : null}
            {backupStatus === 'imported' ? (
              <span className="backup-status ok">
                <Check /> {copy.backupImported}
              </span>
            ) : null}
            {backupStatus === 'error' ? (
              <span className="backup-status err">
                <AlertCircle /> {copy.backupImportError}
              </span>
            ) : null}
          </div>
          <div className="backup-reset">
            {resetConfirmOpen ? (
              <div
                className="backup-confirm"
                role="alertdialog"
                aria-label={copy.restoreDefaults}
              >
                <p>{copy.restoreDefaultsConfirm}</p>
                <div className="backup-confirm-actions">
                  <button
                    className="backup-button danger"
                    type="button"
                    disabled={resetBusy}
                    onClick={() => void confirmResetDefaults()}
                  >
                    <RotateCcw /> {copy.confirmReset}
                  </button>
                  <button
                    className="backup-button"
                    type="button"
                    disabled={resetBusy}
                    onClick={() => setResetConfirmOpen(false)}
                  >
                    {copy.cancel}
                  </button>
                </div>
              </div>
            ) : (
              <button
                className="backup-button danger"
                type="button"
                onClick={() => setResetConfirmOpen(true)}
              >
                <RotateCcw /> {copy.restoreDefaults}
              </button>
            )}
          </div>
        </section>

        <ShortcutsSection copy={copy} />

        <DomainRuleSection
          icon={<EyeOff />}
          title={copy.ignoredTitle}
          description={copy.ignoredDescription}
          emptyLabel={copy.emptyIgnored}
          domains={draft.ignoredDomains}
          allDomains={allDomains}
          copy={copy}
          onAdd={(domain) =>
            setDraft((current) =>
              current === null
                ? current
                : {
                    ...current,
                    ignoredDomains: [...current.ignoredDomains, domain],
                  },
            )
          }
          onRemove={(domain) =>
            removeDomain(setDraft, 'ignoredDomains', domain)
          }
        />

        <DomainRuleSection
          icon={<ShieldOff />}
          title={copy.blockedTitle}
          description={copy.blockedDescription}
          emptyLabel={copy.emptyBlocked}
          domains={draft.blockedDomains}
          allDomains={allDomains}
          copy={copy}
          onAdd={(domain) =>
            setDraft((current) =>
              current === null
                ? current
                : {
                    ...current,
                    blockedDomains: [...current.blockedDomains, domain],
                  },
            )
          }
          onRemove={(domain) => {
            removeDomain(setDraft, 'blockedDomains', domain);
          }}
        />

        <DomainRuleSection
          icon={<Snowflake />}
          title={copy.freezeIgnoredTitle}
          description={copy.freezeIgnoredDescription}
          emptyLabel={copy.emptyFreezeIgnored}
          domains={draft.autoFreezeIgnoredDomains}
          allDomains={draft.autoFreezeIgnoredDomains}
          copy={copy}
          onAdd={(domain) =>
            setDraft((current) =>
              current === null
                ? current
                : {
                    ...current,
                    autoFreezeIgnoredDomains: [
                      ...current.autoFreezeIgnoredDomains,
                      domain,
                    ],
                  },
            )
          }
          onRemove={(domain) =>
            removeDomain(setDraft, 'autoFreezeIgnoredDomains', domain)
          }
        />

        <DomainRuleSection
          icon={<PauseCircle />}
          title={copy.clipboardPausedTitle}
          description={copy.clipboardPausedDescription}
          emptyLabel={copy.emptyClipboardPaused}
          domains={draft.clipboardPausedDomains}
          allDomains={draft.clipboardPausedDomains}
          copy={copy}
          onAdd={(domain) =>
            setDraft((current) =>
              current === null
                ? current
                : {
                    ...current,
                    clipboardPausedDomains: [
                      ...current.clipboardPausedDomains,
                      domain,
                    ],
                  },
            )
          }
          onRemove={(domain) =>
            removeDomain(setDraft, 'clipboardPausedDomains', domain)
          }
        />

        <CustomRuleSection
          rules={draft.customRules}
          allDomains={allDomains}
          copy={copy}
          onAdd={(rule) =>
            setDraft((current) =>
              current === null
                ? current
                : { ...current, customRules: [...current.customRules, rule] },
            )
          }
          onRemove={(domain) =>
            setDraft((current) =>
              current === null
                ? current
                : {
                    ...current,
                    customRules: current.customRules.filter(
                      (rule) => rule.domain !== domain,
                    ),
                  },
            )
          }
        />

        <footer className="options-actions">
          <div aria-live="polite">
            {notice === 'saved' ? (
              <span className="notice success">
                <Check /> {copy.saved}
              </span>
            ) : null}
            {notice === 'error' ? (
              <span className="notice error">
                <AlertCircle /> {copy.saveError}
              </span>
            ) : null}
          </div>
        </footer>
      </div>
    </main>
  );
}

const SHORTCUT_DEFINITIONS = [
  { key: 'save-current-tab', labelKey: 'shortcutSaveCurrentTab' },
  { key: 'group-current-window', labelKey: 'shortcutGroupCurrentWindow' },
  { key: 'freeze-idle-tabs', labelKey: 'shortcutFreezeIdleTabs' },
  { key: 'open-dashboard', labelKey: 'shortcutOpenDashboard' },
] as const satisfies readonly {
  key: string;
  labelKey: keyof OptionsMessages;
}[];

function ShortcutsSection({ copy }: { copy: OptionsMessages }): React.JSX.Element {
  const [commands, setCommands] = useState<chrome.commands.Command[]>([]);
  const [replayingOnboarding, setReplayingOnboarding] = useState(false);

  const replayOnboarding = (): void => {
    setReplayingOnboarding(true);
    void markOnboardingPending()
      .then(() => chrome.tabs.create({ active: true }))
      .catch(() => undefined)
      .finally(() => setReplayingOnboarding(false));
  };

  useEffect(() => {
    let active = true;
    const loadCommands = (): void => {
      void chrome.commands.getAll().then(
        (items) => {
          if (active) setCommands(items);
        },
        () => {
          if (active) setCommands([]);
        },
      );
    };
    loadCommands();
    window.addEventListener('focus', loadCommands);
    return () => {
      active = false;
      window.removeEventListener('focus', loadCommands);
    };
  }, []);

  const definitions = SHORTCUT_DEFINITIONS.map(({ key, labelKey }) => ({
    name: key,
    label: copy[labelKey],
  }));
  const rows = buildShortcutRows(commands, definitions, copy.shortcutsNotSet);

  return (
    <section className="rule-section shortcuts-section">
      <div className="rule-heading">
        <span className="section-icon appearance" aria-hidden="true">
          <Keyboard />
        </span>
        <div>
          <h2>{copy.shortcutsTitle}</h2>
          <p>{copy.shortcutsDescription}</p>
        </div>
      </div>
      <div className="shortcut-section-body">
        <ul className="shortcut-list">
          {rows.map((row) => (
            <li key={row.name}>
              <span>{row.label}</span>
              <kbd>{row.shortcut}</kbd>
            </li>
          ))}
        </ul>
        <div className="backup-actions">
          <button
            className="backup-button"
            type="button"
            onClick={() => {
              void chrome.tabs
                .create({ url: 'chrome://extensions/shortcuts' })
                .catch(() => undefined);
            }}
          >
            <ExternalLink /> {copy.shortcutsManage}
          </button>
          <button
            className="backup-button"
            type="button"
            disabled={replayingOnboarding}
            onClick={replayOnboarding}
          >
            <Sparkles /> {copy.replayOnboarding}
          </button>
        </div>
      </div>
    </section>
  );
}

interface AppearanceSectionProps {
  settings: ExtensionSettings;
  copy: OptionsMessages;
  languageControlLabel: string;
  followBrowserLabel: string;
  languagePreference: LanguagePreference;
  onLanguageChange: (value: LanguagePreference) => void;
  onThemeModeChange: (mode: ThemeMode) => void;
  onAccentChange: (accent: AccentTheme) => void;
}

function AppearanceSection({
  settings,
  copy,
  languageControlLabel,
  followBrowserLabel,
  languagePreference,
  onLanguageChange,
  onThemeModeChange,
  onAccentChange,
}: AppearanceSectionProps): React.JSX.Element {
  const modes: readonly { value: ThemeMode; label: string }[] = [
    { value: 'auto', label: copy.themeAuto },
    { value: 'light', label: copy.themeLight },
    { value: 'dark', label: copy.themeDark },
  ];
  const accents: readonly { value: AccentTheme; label: string }[] = [
    { value: 'teal', label: copy.accentTeal },
    { value: 'blue', label: copy.accentBlue },
    { value: 'coral', label: copy.accentCoral },
    { value: 'violet', label: copy.accentViolet },
  ];

  return (
    <section className="rule-section appearance-section">
      <div className="rule-heading">
        <span className="section-icon appearance" aria-hidden="true">
          <SunMoon />
        </span>
        <div>
          <h2>{copy.appearanceTitle}</h2>
          <p>{copy.appearanceDescription}</p>
        </div>
      </div>
      <div className="appearance-editor">
        <div className="appearance-language">
          <span className="control-label">{copy.languageLabel}</span>
          <p>{copy.languageDescription}</p>
          <LanguageSwitcher
            label={languageControlLabel}
            followBrowserLabel={followBrowserLabel}
            preference={languagePreference}
            onChange={onLanguageChange}
          />
        </div>
        <div>
          <span className="control-label">{copy.themeModeLabel}</span>
          <div
            className="theme-mode-control"
            role="group"
            aria-label={copy.themeModeLabel}
          >
            {modes.map((mode) => (
              <button
                type="button"
                className={settings.themeMode === mode.value ? 'active' : ''}
                aria-pressed={settings.themeMode === mode.value}
                key={mode.value}
                onClick={() => onThemeModeChange(mode.value)}
              >
                {mode.label}
              </button>
            ))}
          </div>
        </div>
        <div>
          <span className="control-label">{copy.accentLabel}</span>
          <div
            className="accent-control"
            role="group"
            aria-label={copy.accentLabel}
          >
            {accents.map((accent) => (
              <button
                type="button"
                className={
                  settings.accentTheme === accent.value ? 'active' : ''
                }
                aria-label={accent.label}
                aria-pressed={settings.accentTheme === accent.value}
                data-swatch={accent.value}
                key={accent.value}
                onClick={() => onAccentChange(accent.value)}
              >
                <span aria-hidden="true" />
                {accent.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

interface DomainRuleSectionProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  emptyLabel: string;
  domains: readonly string[];
  allDomains: readonly string[];
  copy: OptionsMessages;
  onAdd: (domain: string) => void;
  onRemove: (domain: string) => void;
}

function DomainRuleSection({
  icon,
  title,
  description,
  emptyLabel,
  domains,
  allDomains,
  copy,
  onAdd,
  onRemove,
}: DomainRuleSectionProps): React.JSX.Element {
  const [input, setInput] = useState('');
  const [error, setError] = useState<string | null>(null);

  const add = (): void => {
    const domain = normalizeDomainInput(input);
    if (domain === null) {
      setError(copy.invalidDomain);
      return;
    }
    if (hasDuplicateDomain(allDomains, domain)) {
      setError(copy.duplicateDomain);
      return;
    }
    onAdd(domain);
    setInput('');
    setError(null);
  };

  return (
    <section className="rule-section">
      <div className="rule-heading">
        <span className="section-icon" aria-hidden="true">
          {icon}
        </span>
        <div>
          <h2>{title}</h2>
          <p>{description}</p>
          <span>{copy.ruleCount(domains.length)}</span>
        </div>
      </div>
      <div className="rule-editor">
        <form
          className="domain-form"
          onSubmit={(event) => {
            event.preventDefault();
            add();
          }}
        >
          <input
            value={input}
            onChange={(event) => {
              setInput(event.target.value);
              setError(null);
            }}
            placeholder={copy.domainPlaceholder}
            aria-label={copy.domainPlaceholder}
            aria-invalid={error !== null}
          />
          <button
            type="submit"
            title={copy.addDomain}
            aria-label={copy.addDomain}
          >
            <Plus />
          </button>
        </form>
        {error !== null ? <p className="field-error">{error}</p> : null}
        <div className="rule-list">
          {domains.length === 0 ? (
            <p className="empty-rule-list">{emptyLabel}</p>
          ) : (
            domains.map((domain) => (
              <div className="domain-row" key={domain}>
                <code>{domain}</code>
                <button
                  type="button"
                  title={copy.removeDomain(domain)}
                  aria-label={copy.removeDomain(domain)}
                  onClick={() => onRemove(domain)}
                >
                  <Trash2 />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
}

interface CustomRuleSectionProps {
  rules: readonly CustomRule[];
  allDomains: readonly string[];
  copy: OptionsMessages;
  onAdd: (rule: CustomRule) => void;
  onRemove: (domain: string) => void;
}

function CustomRuleSection({
  rules,
  allDomains,
  copy,
  onAdd,
  onRemove,
}: CustomRuleSectionProps): React.JSX.Element {
  const [domain, setDomain] = useState('');
  const [groupName, setGroupName] = useState('');
  const [error, setError] = useState<string | null>(null);

  const add = (): void => {
    const rule = normalizeCustomRule(domain, groupName);
    if (rule === null) {
      setError(copy.invalidRule);
      return;
    }
    if (hasDuplicateDomain(allDomains, rule.domain)) {
      setError(copy.duplicateDomain);
      return;
    }
    onAdd(rule);
    setDomain('');
    setGroupName('');
    setError(null);
  };

  return (
    <section className="rule-section">
      <div className="rule-heading">
        <span className="section-icon custom" aria-hidden="true">
          <Tags />
        </span>
        <div>
          <h2>{copy.customTitle}</h2>
          <p>{copy.customDescription}</p>
          <span>{copy.ruleCount(rules.length)}</span>
        </div>
      </div>
      <div className="rule-editor">
        <form
          className="custom-form"
          onSubmit={(event) => {
            event.preventDefault();
            add();
          }}
        >
          <input
            value={domain}
            onChange={(event) => {
              setDomain(event.target.value);
              setError(null);
            }}
            placeholder={copy.domainPlaceholder}
            aria-label={copy.domainPlaceholder}
            aria-invalid={error !== null}
          />
          <input
            value={groupName}
            onChange={(event) => {
              setGroupName(event.target.value);
              setError(null);
            }}
            placeholder={copy.groupNamePlaceholder}
            aria-label={copy.groupNamePlaceholder}
            aria-invalid={error !== null}
          />
          <button type="submit" title={copy.addRule} aria-label={copy.addRule}>
            <Plus />
          </button>
        </form>
        {error !== null ? <p className="field-error">{error}</p> : null}
        <div className="rule-list custom-rules">
          {rules.length === 0 ? (
            <p className="empty-rule-list">{copy.emptyRules}</p>
          ) : (
            rules.map((rule) => (
              <div className="custom-row" key={rule.domain}>
                <code>{rule.domain}</code>
                <span aria-hidden="true">→</span>
                <strong>{rule.groupName}</strong>
                <button
                  type="button"
                  title={copy.removeRule(rule.domain)}
                  aria-label={copy.removeRule(rule.domain)}
                  onClick={() => onRemove(rule.domain)}
                >
                  <Trash2 />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
}

function removeDomain(
  setDraft: React.Dispatch<React.SetStateAction<ExtensionSettings | null>>,
  key: DomainListKey,
  domain: string,
): void {
  setDraft((current) =>
    current === null
      ? current
      : { ...current, [key]: current[key].filter((item) => item !== domain) },
  );
}

function serializeRules(settings: ExtensionSettings): string {
  // A property-name allowlist passed to JSON.stringify is applied at *every*
  // nesting level, so keys like customRules[].domain/groupName (which are not in
  // OPTIONS_SETTING_KEYS) would be stripped, serializing customRules to `[{}]`
  // and hiding rule edits that keep the array length unchanged. Pick the
  // top-level option fields explicitly and serialize their nested content in
  // full so dirty detection reflects real changes.
  return JSON.stringify(
    Object.fromEntries(OPTIONS_SETTING_KEYS.map((key) => [key, settings[key]])),
  );
}

function OptionsSettingToggle({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}): React.JSX.Element {
  return (
    <label className="options-setting-toggle">
      <span>
        <strong>{label}</strong>
        <small>{description}</small>
      </span>
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
      <span className="options-toggle-track" aria-hidden="true">
        <span />
      </span>
    </label>
  );
}
