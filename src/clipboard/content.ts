import {
  DEFAULT_SETTINGS,
  HIGHLIGHT_PALETTE,
  LANGUAGE_STORAGE_KEY,
} from '../constants';
import type { HighlightColor } from '../types';
import {
  addClipboardHistoryRecord,
  getClipboardHistory,
} from '../popup/runtimeClient';
import {
  clampPalettePosition,
  createClipboardSelectionInput,
  createHighlightAnchor,
  getRestorableClipboardRecords,
  getContentLanguageIsChinese,
  isEditableElement,
  normalizeSelectedText,
  resolveHighlightAnchor,
} from './contentLogic';

const ROOT_ID = 'tabloom-selection-clipboard';
const INITIALIZED_KEY = '__tabloomClipboardInitialized__';
const PALETTE_WIDTH = 286;
const PALETTE_HEIGHT = 78;

let enabled = DEFAULT_SETTINGS.clipboardEnabled;
let contentLanguage = navigator.language;
let host: HTMLDivElement | null = null;
let panel: HTMLDivElement | null = null;
let activeRange: Range | null = null;
let activeText = '';
let closeTimer: number | undefined;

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

function getLanguageIsChinese(): boolean {
  return getContentLanguageIsChinese(() => contentLanguage, navigator.language);
}

function removeHost(): void {
  if (host?.isConnected) host.remove();
  host = null;
  panel = null;
  activeRange = null;
  activeText = '';
}

function scheduleClose(delay = 1800): void {
  window.clearTimeout(closeTimer);
  closeTimer = window.setTimeout(removeHost, delay);
}

function createHost(): { root: ShadowRoot; panel: HTMLDivElement } {
  removeHost();
  const nextHost = document.createElement('div');
  nextHost.id = ROOT_ID;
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

function getEditableAncestor(target: EventTarget | null): Element | null {
  if (!(target instanceof Element)) return null;
  return target.closest(
    'input, textarea, select, [contenteditable]:not([contenteditable="false"]), [contenteditable="true"]',
  );
}

function selectionIsEditable(target: EventTarget | null): boolean {
  const editable = getEditableAncestor(target);
  return editable
    ? isEditableElement(
        editable.tagName,
        editable instanceof HTMLElement && editable.isContentEditable,
      )
    : false;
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
      'script, style, textarea, input, select, [data-tabloom-highlight]',
    ) !== null
  );
}

function highlightRange(range: Range, color: string): boolean {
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
      mark.style.backgroundColor = color;
      mark.style.borderRadius = '2px';
      mark.style.setProperty('box-decoration-break', 'clone');
      segment.surroundContents(mark);
    }
    return nodes.length > 0;
  } catch {
    return false;
  }
}

async function restoreStoredHighlights(): Promise<void> {
  if (!enabled) return;
  try {
    const records = getRestorableClipboardRecords(
      await getClipboardHistory(),
      location.href,
    );
    for (const record of records) {
      try {
        const anchor = record.highlightAnchor;
        if (!anchor) continue;
        const range = resolveHighlightAnchor(anchor, document);
        const color = HIGHLIGHT_PALETTE.find(
          ({ id }) => id === record.color,
        )?.translucent;
        if (range && color) highlightRange(range, color);
      } catch {
        // One stale anchor must not prevent the remaining records restoring.
      }
    }
  } catch {
    // A page can change while history is restoring; skip until the next visit.
  }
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

  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.style.position = 'fixed';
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
  const colorValue = HIGHLIGHT_PALETTE.find(
    ({ id }) => id === color,
  )?.translucent;
  if (!colorValue) return;
  const highlightAnchor = createHighlightAnchor(range, document);
  const highlighted = highlightRange(range, colorValue);
  const copied = await copyText(text);
  let saved = false;
  if (copied) {
    try {
      await addClipboardHistoryRecord(
        createClipboardSelectionInput(
          text,
          color,
          document.title,
          location.href,
          highlightAnchor ?? undefined,
        ),
      );
      saved = true;
    } catch {
      saved = false;
    }
  }

  const chinese = getLanguageIsChinese();
  const message =
    highlighted && copied && saved
      ? chinese
        ? '✓ 已高亮、复制并保存'
        : '✓ Highlighted, copied, and saved'
      : copied && saved
        ? chinese
          ? '✓ 已复制并保存（页面高亮不可用）'
          : '✓ Copied and saved (page highlight unavailable)'
        : copied
          ? chinese
            ? '已复制，但历史保存失败'
            : 'Copied, but history could not be saved'
          : highlighted
            ? chinese
              ? '已高亮，但复制失败'
              : 'Highlighted, but copy failed'
            : chinese
              ? '操作未完成，请重试'
              : 'Could not complete the selection';
  renderResult(message);
}

function showPalette(range: Range, text: string, rect: DOMRect): void {
  const { panel: nextPanel } = createHost();
  activeRange = range.cloneRange();
  activeText = text;
  nextPanel.setAttribute('role', 'toolbar');
  nextPanel.setAttribute(
    'aria-label',
    getLanguageIsChinese() ? '选择高亮颜色' : 'Choose highlight color',
  );

  const label = document.createElement('span');
  label.className = 'palette-label';
  label.textContent = getLanguageIsChinese()
    ? 'Tabloom 划词剪切板：选择颜色以高亮、复制并保存'
    : 'Tabloom Selection Clipboard: choose a color to highlight, copy, and save';
  const colors = document.createElement('div');
  colors.className = 'palette-colors';
  nextPanel.append(label, colors);

  for (const paletteColor of HIGHLIGHT_PALETTE) {
    const button = document.createElement('button');
    button.type = 'button';
    button.title = paletteColor.id;
    button.setAttribute(
      'aria-label',
      getLanguageIsChinese()
        ? `${paletteColor.id}色`
        : `${paletteColor.id} highlight`,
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
  if (!enabled || event.button !== 0 || isInsideHost(event)) return;
  window.clearTimeout(closeTimer);
  const selection = window.getSelection();
  if (!selection || selection.rangeCount === 0 || selection.isCollapsed) return;
  if (selectionIsEditable(event.target)) return;
  const text = normalizeSelectedText(selection.toString());
  if (!text) {
    if (selection.toString().trim().length > 0) {
      renderNotice(
        getLanguageIsChinese()
          ? '选区太长（最多 5000 字）'
          : 'Selection is too long (maximum 5,000 characters)',
      );
    }
    return;
  }
  const range = selection.getRangeAt(0).cloneRange();
  const rect = range.getBoundingClientRect();
  if (rect.width === 0 && rect.height === 0) return;
  showPalette(range, text, rect);
}

function dismissOnOutside(event: PointerEvent): void {
  if (!isInsideHost(event)) removeHost();
}

function handleSettingChange(
  changes: Record<string, chrome.storage.StorageChange>,
  areaName: string,
): void {
  if (areaName !== 'sync') return;
  if (changes.settings) {
    const nextSettings = changes.settings.newValue as
      { clipboardEnabled?: boolean } | undefined;
    enabled =
      typeof nextSettings?.clipboardEnabled === 'boolean'
        ? nextSettings.clipboardEnabled
        : DEFAULT_SETTINGS.clipboardEnabled;
    if (!enabled) removeHost();
  }
  if (changes[LANGUAGE_STORAGE_KEY]) {
    const nextLanguage = changes[LANGUAGE_STORAGE_KEY].newValue as unknown;
    if (nextLanguage === 'en' || nextLanguage === 'zh-CN') {
      contentLanguage = nextLanguage;
    }
  }
}

function initialize(): void {
  void chrome.storage.sync
    .get(['settings', LANGUAGE_STORAGE_KEY])
    .then((stored) => {
      const settings = stored.settings as
        { clipboardEnabled?: boolean } | undefined;
      enabled =
        typeof settings?.clipboardEnabled === 'boolean'
          ? settings.clipboardEnabled
          : DEFAULT_SETTINGS.clipboardEnabled;
      const storedLanguage = stored[LANGUAGE_STORAGE_KEY] as unknown;
      if (storedLanguage === 'en' || storedLanguage === 'zh-CN') {
        contentLanguage = storedLanguage;
      }
      void restoreStoredHighlights();
    })
    .catch(() => {
      enabled = DEFAULT_SETTINGS.clipboardEnabled;
      void restoreStoredHighlights();
    });

  document.addEventListener('pointerup', handleSelection, true);
  document.addEventListener('pointerdown', dismissOnOutside, true);
  document.addEventListener('scroll', removeHost, true);
  window.addEventListener('resize', removeHost);
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') removeHost();
  });
  chrome.storage.onChanged.addListener(handleSettingChange);
}

const contentWindow = window as Window & { [INITIALIZED_KEY]?: boolean };
if (contentWindow[INITIALIZED_KEY] !== true) {
  contentWindow[INITIALIZED_KEY] = true;
  initialize();
}
