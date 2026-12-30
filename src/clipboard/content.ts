import {
  DEFAULT_SETTINGS,
  HIGHLIGHT_PALETTE,
  LANGUAGE_STORAGE_KEY,
  STORAGE_KEYS,
} from '../constants';
import type { HighlightColor } from '../types';
import { getMessages, toChromeLocale } from '../i18n';
import type { LanguagePreference } from '../i18n';
import { ensureStaticMessages } from '../i18n/staticCatalogs';
import {
  resolveContentLanguageSnapshot,
  resolveEffectiveLanguage,
  resolveLanguageStorageValue,
} from '../i18n/languageLogic';
import {
  addClipboardHistoryRecord,
  getRestorableClipboardHistory,
} from '../popup/runtimeClient';
import {
  clampPalettePosition,
  createClipboardSelectionInput,
  createHighlightAnchor,
  isHostnamePaused,
  normalizeSelectedText,
  rangeIsConnected,
  rangeTouchesEditable,
  resolveHighlightAnchor,
} from './contentLogic';

const ROOT_ID = 'tabloom-selection-clipboard';
const OWNER_TOKEN = 'tabloom-selection-clipboard-v1';
const LIFECYCLE_KEY = '__tabloomClipboardLifecycle__';
const LIFECYCLE_VERSION = 1;
const PALETTE_WIDTH = 286;
const PALETTE_HEIGHT = 78;
const RESTORE_RETRY_DELAYS = [0, 600, 1800, 4000] as const;
const URL_CHECK_INTERVAL_MS = 500;

interface ClipboardLifecycle {
  version: number;
  dispose: () => void;
  isContextValid: () => boolean;
}

let enabled = false;
let clipboardEnabledPreference = true;
let clipboardPausedDomains: string[] = [];
let contentLanguage: LanguagePreference = 'system';
let languageRevision = 0;
let host: HTMLDivElement | null = null;
let panel: HTMLDivElement | null = null;
let activeRange: Range | null = null;
let activeText = '';
let closeTimer: number | undefined;
let restoreGeneration = 0;
let restoreTimers: number[] = [];
let restoreQueue: Promise<void> = Promise.resolve();
let historyRevision = 0;
let currentPageUrl = location.href;
let urlCheckTimer: number | undefined;
let disposed = false;

const PALETTE_STYLE = `
  :host { all: initial; position: fixed; inset: 0; z-index: 2147483647; pointer-events: none; }
  .palette, .notice { box-sizing: border-box; position: fixed; pointer-events: auto; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }
  .palette { display: flex; flex-direction: column; align-items: stretch; gap: 8px; width: ${PALETTE_WIDTH}px; min-height: ${PALETTE_HEIGHT}px; padding: 10px 12px; border: 1px solid rgba(255,255,255,.2); border-radius: 9px; background: #20272b; box-shadow: 0 12px 30px rgba(20, 28, 32, .28); animation: in 140ms ease-out both; }
  .palette-label { color: rgba(245,247,247,.82); font-size: 11px; line-height: 1.25; letter-spacing: .01em; }
  .palette-colors { display: flex; align-items: center; gap: 8px; }
  .palette button { width: 27px; height: 27px; padding: 0; border: 2px solid rgba(255,255,255,.52); border-radius: 6px; cursor: pointer; box-shadow: inset 0 0 0 1px rgba(0,0,0,.12); transition: transform 120ms ease, border-color 120ms ease; }
  .palette button:hover, .palette button:focus-visible { border-color: #fff; transform: translateY(-1px); outline: none; }
  .palette button:focus-visible { box-shadow: 0 0 0 3px rgba(123, 224, 207, .55); }
  .palette button:disabled { cursor: default; opacity: .6; }
  .result, .notice { max-width: min(320px, calc(100vw - 24px)); padding: 10px 13px; border: 1px solid rgba(255,255,255,.18); border-radius: 8px; color: #f5f7f7; background: #20272b; box-shadow: 0 12px 30px rgba(20, 28, 32, .28); font-size: 12px; line-height: 1.4; }
  .result { pointer-events: none; }
  .notice { pointer-events: none; }
  @keyframes in { from { opacity: 0; transform: translateY(3px) scale(.97); } }
  @media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation: none !important; transition: none !important; } }
`;

function getBrowserLocale(): string | undefined {
  try {
    return chrome.i18n.getUILanguage();
  } catch {
    return navigator.language;
  }
}

function getSelectionMessages() {
  const language = resolveEffectiveLanguage(contentLanguage, getBrowserLocale());
  ensureStaticMessages(language);
  return getMessages(language).selectionClipboard;
}

function isIncognitoContext(): boolean {
  try {
    return chrome.extension?.inIncognitoContext === true;
  } catch {
    return false;
  }
}

function readPausedDomains(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) =>
    typeof item === 'string' && item.trim().length > 0
      ? [item.trim().toLowerCase()]
      : [],
  );
}

function resolveEffectiveEnabled(): boolean {
  return (
    clipboardEnabledPreference &&
    !isIncognitoContext() &&
    !isHostnamePaused(location.hostname, clipboardPausedDomains)
  );
}

function removeHost(): void {
  if (host?.isConnected) host.remove();
  host = null;
  panel = null;
  activeRange = null;
  activeText = '';
}

function removeStaleHosts(): void {
  for (const staleHost of document.querySelectorAll(
    `[id="${ROOT_ID}"][data-tabloom-owner="${OWNER_TOKEN}"]`,
  )) {
    if (staleHost !== host) staleHost.remove();
  }
}

function scheduleClose(delay = 1800): void {
  window.clearTimeout(closeTimer);
  closeTimer = window.setTimeout(removeHost, delay);
}

function createHost(): { root: ShadowRoot; panel: HTMLDivElement } {
  removeHost();
  removeStaleHosts();
  const nextHost = document.createElement('div');
  nextHost.id = ROOT_ID;
  nextHost.dataset.tabloomOwner = OWNER_TOKEN;
  nextHost.dataset.tabloomLanguage = toChromeLocale(
    resolveEffectiveLanguage(contentLanguage, getBrowserLocale()),
  );
  const root = nextHost.attachShadow({ mode: 'closed' });
  const style = document.createElement('style');
  style.textContent = PALETTE_STYLE;
  const nextPanel = document.createElement('div');
  nextPanel.className = 'palette';
  root.append(style, nextPanel);
  document.documentElement.append(nextHost);
  host = nextHost;
  panel = nextPanel;
  return { root, panel: nextPanel };
}

function isInsideHost(event: Event): boolean {
  return event.composedPath().some((node) => node === host);
}

function renderNotice(message: string): void {
  const { panel: nextPanel } = createHost();
  nextPanel.className = 'notice';
  nextPanel.textContent = message;
  nextPanel.style.left = '50%';
  nextPanel.style.bottom = '18px';
  nextPanel.style.transform = 'translateX(-50%)';
  scheduleClose();
}

function renderResult(message: string): void {
  if (!panel) return;
  panel.className = 'result';
  panel.textContent = message;
  panel.style.left = '50%';
  panel.style.top = '50%';
  panel.style.transform = 'translate(-50%, -50%)';
  scheduleClose();
}

function positionPanel(selectionRect: DOMRect): void {
  if (!panel) return;
  const position = clampPalettePosition(
    selectionRect,
    {
      width: panel.getBoundingClientRect().width || PALETTE_WIDTH,
      height: panel.getBoundingClientRect().height || PALETTE_HEIGHT,
    },
    { width: window.innerWidth, height: window.innerHeight },
  );
  panel.style.left = `${position.left}px`;
  panel.style.top = `${position.top}px`;
}

function isSkippableTextNode(node: Text): boolean {
  const parent = node.parentElement;
  return (
    parent === null ||
    parent.closest(
      `script, style, textarea, input, select, [data-tabloom-highlight][data-tabloom-owner="${OWNER_TOKEN}"]`,
    ) !== null
  );
}

function unwrapHighlightMarks(marks: readonly HTMLSpanElement[]): void {
  for (const mark of [...marks].reverse()) {
    const parent = mark.parentNode;
    if (!parent) continue;
    while (mark.firstChild) parent.insertBefore(mark.firstChild, mark);
    mark.remove();
  }
}

function getHighlightMarks(): HTMLSpanElement[] {
  return [
    ...document.querySelectorAll<HTMLSpanElement>(
      `[data-tabloom-highlight][data-tabloom-owner="${OWNER_TOKEN}"]`,
    ),
  ];
}

function rangeTouchesHighlight(range: Range): boolean {
  return getHighlightMarks().some((mark) => {
    try {
      return range.intersectsNode(mark);
    } catch {
      return false;
    }
  });
}

function highlightRange(
  range: Range,
  color: string,
  recordId?: string,
): HTMLSpanElement[] {
  const marks: HTMLSpanElement[] = [];
  try {
    const root = range.commonAncestorContainer;
    const nodes: Text[] = [];
    if (root.nodeType === Node.TEXT_NODE) {
      nodes.push(root as Text);
    } else {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      let node = walker.nextNode();
      while (node) {
        const textNode = node as Text;
        if (!isSkippableTextNode(textNode) && range.intersectsNode(textNode)) {
          nodes.push(textNode);
        }
        node = walker.nextNode();
      }
    }

    for (const node of nodes.reverse()) {
      const start = node === range.startContainer ? range.startOffset : 0;
      const end =
        node === range.endContainer ? range.endOffset : node.data.length;
      if (end <= start) continue;
      const segment = document.createRange();
      segment.setStart(node, start);
      segment.setEnd(node, end);
      const mark = document.createElement('span');
      mark.dataset.tabloomHighlight = color;
      mark.dataset.tabloomOwner = OWNER_TOKEN;
      if (recordId) mark.dataset.tabloomHighlightId = recordId;
      mark.style.backgroundColor = color;
      mark.style.borderRadius = '2px';
      mark.style.setProperty('box-decoration-break', 'clone');
      segment.surroundContents(mark);
      marks.push(mark);
    }
    return marks;
  } catch {
    unwrapHighlightMarks(marks);
    return [];
  }
}

function hasRestoredRecord(recordId: string): boolean {
  return [
    ...document.querySelectorAll<HTMLElement>(
      `[data-tabloom-highlight-id][data-tabloom-owner="${OWNER_TOKEN}"]`,
    ),
  ].some(({ dataset }) => dataset.tabloomHighlightId === recordId);
}

function restoreStateIsCurrent(
  generation: number,
  url: string,
  revision: number,
): boolean {
  return (
    !disposed &&
    enabled &&
    generation === restoreGeneration &&
    revision === historyRevision &&
    url === currentPageUrl &&
    url === location.href
  );
}

async function restoreStoredHighlights(
  generation: number,
  url: string,
  revision: number,
): Promise<void> {
  if (!restoreStateIsCurrent(generation, url, revision)) return;
  try {
    const records = await getRestorableClipboardHistory(url);
    if (!restoreStateIsCurrent(generation, url, revision)) return;
    for (const record of records) {
      if (!restoreStateIsCurrent(generation, url, revision)) return;
      try {
        const anchor = record.highlightAnchor;
        if (!anchor) continue;
        const range = resolveHighlightAnchor(anchor, document);
        const color = HIGHLIGHT_PALETTE.find(
          ({ id }) => id === record.color,
        )?.translucent;
        if (
          range &&
          color &&
          !hasRestoredRecord(record.id) &&
          !rangeTouchesHighlight(range)
        ) {
          highlightRange(range, color, record.id);
        }
      } catch {
        // One stale anchor must not prevent the remaining records restoring.
      }
    }
  } catch {
    // A page can change while history is restoring; skip until the next visit.
  }
}

function cancelRestoreAttempts(): void {
  restoreGeneration += 1;
  for (const timer of restoreTimers) window.clearTimeout(timer);
  restoreTimers = [];
}

function scheduleRestoreAttempts(): void {
  cancelRestoreAttempts();
  const generation = restoreGeneration;
  const url = currentPageUrl;
  const revision = historyRevision;
  restoreTimers = RESTORE_RETRY_DELAYS.map((delay) =>
    window.setTimeout(() => {
      restoreQueue = restoreQueue.then(async () => {
        if (restoreStateIsCurrent(generation, url, revision)) {
          await restoreStoredHighlights(generation, url, revision);
        }
      });
    }, delay),
  );
}

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to the browser's user-activation copy command.
  }

  console.warn(
    'clipboard.writeText unavailable — falling back to deprecated document.execCommand("copy").',
  );

  const textarea = document.createElement('textarea');
  textarea.value = text;
  // Keep the element in the layout (so .select()/execCommand work) but hide it
  // from assistive technology and take it out of the tab order. opacity:0 alone
  // still leaves it in the accessibility tree and focusable by screen readers.
  textarea.setAttribute('aria-hidden', 'true');
  textarea.tabIndex = -1;
  textarea.style.position = 'fixed';
  textarea.style.top = '0';
  textarea.style.left = '0';
  textarea.style.width = '1px';
  textarea.style.height = '1px';
  textarea.style.padding = '0';
  textarea.style.border = 'none';
  textarea.style.outline = 'none';
  textarea.style.boxShadow = 'none';
  textarea.style.background = 'transparent';
  textarea.style.opacity = '0';
  document.body.append(textarea);
  textarea.focus();
  textarea.select();
  let copied = false;
  try {
    copied = document.execCommand('copy');
  } catch {
    copied = false;
  }
  textarea.remove();
  return copied;
}

async function completeSelection(color: HighlightColor): Promise<void> {
  const range = activeRange;
  const text = activeText;
  if (!range || !text) return;
  if (location.href !== currentPageUrl) {
    handlePossibleUrlChange();
    return;
  }
  const colorValue = HIGHLIGHT_PALETTE.find(
    ({ id }) => id === color,
  )?.translucent;
  if (!colorValue) return;
  if (
    !rangeIsConnected(range) ||
    normalizeSelectedText(range.toString()) !== text
  ) {
    renderResult(getSelectionMessages().pageChanged);
    return;
  }
  const highlightAnchor = createHighlightAnchor(range, document);
  const copyPromise = copyText(text);
  const marks = highlightRange(range, colorValue);
  const savePromise = addClipboardHistoryRecord(
    createClipboardSelectionInput(
      text,
      color,
      document.title,
      location.href,
      highlightAnchor ?? undefined,
    ),
  );
  const [copyResult, saveResult] = await Promise.allSettled([
    copyPromise,
    savePromise,
  ]);
  const copied = copyResult.status === 'fulfilled' && copyResult.value;
  let saved = false;
  if (saveResult.status === 'fulfilled') {
    saved = true;
    for (const mark of marks) {
      mark.dataset.tabloomHighlightId = saveResult.value.id;
    }
  } else {
    unwrapHighlightMarks(marks);
  }
  const highlighted = saved && marks.length > 0;

  const m = getSelectionMessages();
  const message =
    highlighted && copied && saved
      ? m.highlightedCopiedSaved
      : copied && saved
        ? m.copiedSavedNoHighlight
        : copied
          ? m.copiedSaveFailed
          : highlighted && saved
            ? m.highlightedSavedCopyFailed
            : m.incomplete;
  renderResult(message);
}

function showPalette(range: Range, text: string, rect: DOMRect): void {
  const { panel: nextPanel } = createHost();
  activeRange = range.cloneRange();
  activeText = text;
  nextPanel.setAttribute('role', 'toolbar');
  const m = getSelectionMessages();
  nextPanel.setAttribute('aria-label', m.chooseColor);

  const label = document.createElement('span');
  label.className = 'palette-label';
  label.textContent = m.title;
  const colors = document.createElement('div');
  colors.className = 'palette-colors';
  nextPanel.append(label, colors);

  for (const paletteColor of HIGHLIGHT_PALETTE) {
    const button = document.createElement('button');
    button.type = 'button';
    button.title = paletteColor.id;
    button.setAttribute(
      'aria-label',
      `${m.colorNames[paletteColor.id] ?? paletteColor.id} highlight`,
    );
    button.style.backgroundColor = paletteColor.value;
    button.addEventListener('click', () => {
      for (const child of nextPanel.querySelectorAll('button'))
        child.disabled = true;
      void completeSelection(paletteColor.id);
    });
    colors.append(button);
  }

  positionPanel(rect);
  nextPanel.querySelector<HTMLButtonElement>('button')?.focus();
}

function handleSelection(event: MouseEvent): void {
  handlePossibleUrlChange();
  if (!enabled || event.button !== 0 || isInsideHost(event)) return;
  window.clearTimeout(closeTimer);
  const selection = window.getSelection();
  if (!selection || selection.rangeCount === 0 || selection.isCollapsed) return;
  const text = normalizeSelectedText(selection.toString());
  if (!text) {
    if (selection.toString().trim().length > 0) {
      renderNotice(getSelectionMessages().selectionTooLong);
    }
    return;
  }
  const range = selection.getRangeAt(0).cloneRange();
  if (rangeTouchesEditable(range) || rangeTouchesHighlight(range)) return;
  const rect = range.getBoundingClientRect();
  if (rect.width === 0 && rect.height === 0) return;
  showPalette(range, text, rect);
}

function dismissOnOutside(event: PointerEvent): void {
  if (!isInsideHost(event)) removeHost();
}

function handlePossibleUrlChange(): void {
  const nextUrl = location.href;
  if (nextUrl === currentPageUrl) return;
  currentPageUrl = nextUrl;
  historyRevision += 1;
  cancelRestoreAttempts();
  removeHost();
  unwrapHighlightMarks(getHighlightMarks());
  if (enabled) scheduleRestoreAttempts();
}

function handleSettingChange(
  changes: Record<string, chrome.storage.StorageChange>,
  areaName: string,
): void {
  try {
    if (disposed || !isExtensionContextValid()) return;
    if (
      areaName === 'local' &&
      changes[STORAGE_KEYS.clipboardHistory] !== undefined
    ) {
    historyRevision += 1;
    cancelRestoreAttempts();
    const nextValue: unknown = changes[STORAGE_KEYS.clipboardHistory]
      ?.newValue as unknown;
    const recordIds = new Set(
      Array.isArray(nextValue)
        ? nextValue.flatMap((candidate) => {
            if (
              typeof candidate === 'object' &&
              candidate !== null &&
              typeof (candidate as { id?: unknown }).id === 'string'
            ) {
              return [(candidate as { id: string }).id];
            }
            return [];
          })
        : [],
    );
    const removedMarks = getHighlightMarks().filter((mark) => {
      const id = mark.dataset.tabloomHighlightId;
      return id !== undefined && !recordIds.has(id);
    });
    if (removedMarks.length > 0) {
      unwrapHighlightMarks(removedMarks);
      // A saved clip was pruned (budget/limit), which silently drops its page
      // highlight. Surface a brief notice so the user is not left confused — but
      // never while a color-picker palette is open, because renderNotice()
      // rebuilds the shadow host and would destroy the in-progress selection.
      if (activeRange === null) {
        renderNotice(getSelectionMessages().highlightPruned);
      }
    }
    const restorableIds = Array.isArray(nextValue)
      ? nextValue.flatMap((candidate) => {
          if (typeof candidate !== 'object' || candidate === null) return [];
          const record = candidate as {
            id?: unknown;
            url?: unknown;
            highlightAnchor?: unknown;
          };
          return typeof record.id === 'string' &&
            record.url === location.href &&
            typeof record.highlightAnchor === 'object' &&
            record.highlightAnchor !== null
            ? [record.id]
            : [];
        })
      : [];
    if (
      enabled &&
      restorableIds.some((recordId) => !hasRestoredRecord(recordId))
    ) {
      scheduleRestoreAttempts();
    }
    return;
  }
  if (areaName !== 'sync') return;
  if (changes.settings) {
    const nextSettings = changes.settings.newValue as
      | { clipboardEnabled?: boolean; clipboardPausedDomains?: unknown }
      | undefined;
    const wasEnabled = enabled;
    clipboardEnabledPreference =
      typeof nextSettings?.clipboardEnabled === 'boolean'
        ? nextSettings.clipboardEnabled
        : DEFAULT_SETTINGS.clipboardEnabled;
    clipboardPausedDomains = readPausedDomains(
      nextSettings?.clipboardPausedDomains,
    );
    enabled = resolveEffectiveEnabled();
    if (!enabled) {
      cancelRestoreAttempts();
      removeHost();
      unwrapHighlightMarks(getHighlightMarks());
    } else if (!wasEnabled) {
      scheduleRestoreAttempts();
    }
  }
  if (changes[LANGUAGE_STORAGE_KEY]) {
    const nextLanguage = changes[LANGUAGE_STORAGE_KEY].newValue as unknown;
    languageRevision += 1;
    contentLanguage = resolveLanguageStorageValue(nextLanguage);
  }
  } catch {
    // Extension context may have been invalidated during this handler.
  }
}

function initialize(): void {
  disposed = false;
  // Never observe selections or restore stored highlights in incognito tabs.
  if (isIncognitoContext()) return;
  removeStaleHosts();
  const languageRequestRevision = languageRevision;
  void chrome.storage.sync
    .get(['settings', LANGUAGE_STORAGE_KEY])
    .then((stored) => {
      if (disposed) return;
      const settings = stored.settings as
        | { clipboardEnabled?: boolean; clipboardPausedDomains?: unknown }
        | undefined;
      clipboardEnabledPreference =
        typeof settings?.clipboardEnabled === 'boolean'
          ? settings.clipboardEnabled
          : DEFAULT_SETTINGS.clipboardEnabled;
      clipboardPausedDomains = readPausedDomains(
        settings?.clipboardPausedDomains,
      );
      enabled = resolveEffectiveEnabled();
      cancelRestoreAttempts();
      unwrapHighlightMarks(getHighlightMarks());
      const storedLanguage = stored[LANGUAGE_STORAGE_KEY] as unknown;
      contentLanguage = resolveContentLanguageSnapshot(
        contentLanguage,
        storedLanguage,
        languageRequestRevision,
        languageRevision,
      );
      if (enabled) scheduleRestoreAttempts();
    })
    .catch(() => {
      if (disposed) return;
      clipboardEnabledPreference = false;
      enabled = false;
      cancelRestoreAttempts();
      unwrapHighlightMarks(getHighlightMarks());
    });

  document.addEventListener('pointerup', handleSelection, true);
  document.addEventListener('pointerdown', dismissOnOutside, true);
  document.addEventListener('scroll', removeHost, true);
  window.addEventListener('resize', removeHost);
  document.addEventListener('keydown', dismissOnEscape);
  window.addEventListener('popstate', handlePossibleUrlChange);
  window.addEventListener('hashchange', handlePossibleUrlChange);
  urlCheckTimer = window.setInterval(
    handlePossibleUrlChange,
    URL_CHECK_INTERVAL_MS,
  );
  chrome.storage.onChanged.addListener(handleSettingChange);
}

function dismissOnEscape(event: KeyboardEvent): void {
  if (event.key === 'Escape') removeHost();
}

function isExtensionContextValid(): boolean {
  try {
    return Boolean(chrome.runtime.id && chrome.runtime.getManifest());
  } catch {
    return false;
  }
}

function dispose(): void {
  disposed = true;
  cancelRestoreAttempts();
  window.clearTimeout(closeTimer);
  window.clearInterval(urlCheckTimer);
  removeHost();
  document.removeEventListener('pointerup', handleSelection, true);
  document.removeEventListener('pointerdown', dismissOnOutside, true);
  document.removeEventListener('scroll', removeHost, true);
  window.removeEventListener('resize', removeHost);
  document.removeEventListener('keydown', dismissOnEscape);
  window.removeEventListener('popstate', handlePossibleUrlChange);
  window.removeEventListener('hashchange', handlePossibleUrlChange);
  try {
    chrome.storage.onChanged.removeListener(handleSettingChange);
  } catch {
    // The old extension context can already be invalid during an update.
  }
}

const contentWindow = window as Window & {
  [LIFECYCLE_KEY]?: ClipboardLifecycle;
};
const previousLifecycle = contentWindow[LIFECYCLE_KEY];
const alreadyInitialized =
  previousLifecycle?.version === LIFECYCLE_VERSION &&
  previousLifecycle.isContextValid();
if (!alreadyInitialized) {
  previousLifecycle?.dispose();
  initialize();
  contentWindow[LIFECYCLE_KEY] = {
    version: LIFECYCLE_VERSION,
    dispose,
    isContextValid: isExtensionContextValid,
  };
}
