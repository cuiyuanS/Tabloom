import { CLIPBOARD_TEXT_LIMIT, HIGHLIGHT_CONTEXT_LIMIT } from '../constants';
import type {
  ClipboardHighlightAnchor,
  ClipboardRecord,
  ClipboardRecordInput,
  HighlightColor,
} from '../types';
import { matchesDomain } from '../utils/domain';

/** Checks whether a page hostname is covered by a paused-domain rule. */
export function isHostnamePaused(
  hostname: string,
  pausedDomains: readonly string[],
): boolean {
  const normalized = hostname.trim().toLowerCase();
  if (normalized.length === 0) return false;
  return pausedDomains.some((domain) => matchesDomain(normalized, domain));
}

interface TextNodeSegment {
  node: Text;
  start: number;
  end: number;
}

export const TEXT_QUOTE_SEARCH_CHAR_LIMIT = 500_000;
export const TEXT_QUOTE_CANDIDATE_LIMIT = 10_000;

export interface TextQuoteOffsets {
  start: number;
  end: number;
}

/** Builds the normalized input payload submitted after a color is chosen. */
export function createClipboardSelectionInput(
  text: string,
  color: HighlightColor,
  pageTitle: string,
  url: string,
  highlightAnchor?: ClipboardHighlightAnchor,
): ClipboardRecordInput {
  return {
    text,
    color,
    pageTitle,
    url,
    ...(highlightAnchor ? { highlightAnchor } : {}),
  };
}

/** Selects anchored records for one exact page URL in restore order. */
export function getRestorableClipboardRecords(
  records: readonly ClipboardRecord[],
  url: string,
  limit = 50,
): ClipboardRecord[] {
  return records
    .filter((record) => record.url === url && record.highlightAnchor)
    .sort((left, right) => left.createdAt - right.createdAt)
    .slice(-limit);
}

export interface SelectionRect {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

export interface PaletteSize {
  width: number;
  height: number;
}

export interface ViewportSize {
  width: number;
  height: number;
}

/** Normalizes a selection for clipboard storage, or returns null when unusable. */
export function normalizeSelectedText(value: string): string | null {
  const normalized = value.trim().replace(/\s+/g, ' ');
  return normalized.length > 0 && normalized.length <= CLIPBOARD_TEXT_LIMIT
    ? normalized
    : null;
}

/** Determines whether an element can contain editable user input. */
export function isEditableElement(
  tagName: string,
  isContentEditable: boolean,
): boolean {
  return (
    isContentEditable ||
    tagName.toLowerCase() === 'input' ||
    tagName.toLowerCase() === 'textarea' ||
    tagName.toLowerCase() === 'select'
  );
}

/** Resolves the content language without failing on an invalidated extension context. */
export function getContentLanguageIsChinese(
  getExtensionLanguage: () => string,
  browserLanguage: string,
): boolean {
  let language = browserLanguage;
  try {
    language = getExtensionLanguage();
  } catch {
    // Existing tabs keep stale content scripts after an extension reload.
  }
  if (language === 'system') language = browserLanguage;
  return language.toLowerCase().startsWith('zh');
}

/** Finds a text quote, using prefix and suffix to disambiguate repeated text. */
export function findTextQuoteOffsets(
  text: string,
  exact: string,
  prefix: string,
  suffix: string,
): TextQuoteOffsets | null {
  if (
    exact.length === 0 ||
    text.length > TEXT_QUOTE_SEARCH_CHAR_LIMIT ||
    exact.length > text.length
  ) {
    return null;
  }
  let fromIndex = 0;
  let firstMatch: TextQuoteOffsets | null = null;
  let matchCount = 0;
  let contextualMatch: TextQuoteOffsets | null = null;
  let contextualMatchCount = 0;
  const hasContext = prefix.length > 0 || suffix.length > 0;
  while (fromIndex <= text.length) {
    const start = text.indexOf(exact, fromIndex);
    if (start < 0) break;
    const match = { start, end: start + exact.length };
    firstMatch ??= match;
    matchCount += 1;
    if (matchCount > TEXT_QUOTE_CANDIDATE_LIMIT) return null;
    const prefixStart = start - prefix.length;
    if (
      hasContext &&
      (prefix.length === 0 ||
        (prefixStart >= 0 && text.startsWith(prefix, prefixStart))) &&
      (suffix.length === 0 || text.startsWith(suffix, match.end))
    ) {
      contextualMatch ??= match;
      contextualMatchCount += 1;
      if (contextualMatchCount > 1) return null;
    }
    fromIndex = start + 1;
  }
  if (contextualMatchCount === 1) return contextualMatch;
  return matchCount === 1 ? firstMatch : null;
}

/** Checks that a saved Range still belongs to the live page DOM. */
export function rangeIsConnected(
  range: Pick<
    Range,
    'startContainer' | 'endContainer' | 'commonAncestorContainer'
  >,
): boolean {
  return (
    range.startContainer.isConnected &&
    range.endContainer.isConnected &&
    range.commonAncestorContainer.isConnected
  );
}

function getEditableAncestor(node: Node): Element | null {
  const element =
    node.nodeType === 1 ? (node as Element) : (node.parentElement ?? null);
  return (
    element?.closest(
      'input, textarea, select, [contenteditable]:not([contenteditable="false"]), [contenteditable="true"]',
    ) ?? null
  );
}

/** Rejects selections that start, end, or are wholly rooted in editable UI. */
export function rangeTouchesEditable(
  range: Pick<
    Range,
    'startContainer' | 'endContainer' | 'commonAncestorContainer'
  >,
): boolean {
  return [
    range.startContainer,
    range.endContainer,
    range.commonAncestorContainer,
  ].some((node) => {
    const editable = getEditableAncestor(node);
    return editable
      ? isEditableElement(
          editable.tagName,
          'isContentEditable' in editable &&
            editable.isContentEditable === true,
        )
      : false;
  });
}

function collectTextSegments(root: Element): TextNodeSegment[] | null {
  const segments: TextNodeSegment[] = [];
  const walker = root.ownerDocument.createTreeWalker(
    root,
    NodeFilter.SHOW_TEXT,
  );
  let offset = 0;
  let node = walker.nextNode();
  while (node) {
    const textNode = node as Text;
    const end = offset + textNode.data.length;
    if (end > TEXT_QUOTE_SEARCH_CHAR_LIMIT) return null;
    segments.push({ node: textNode, start: offset, end });
    offset = end;
    node = walker.nextNode();
  }
  return segments;
}

function getElementXPath(element: Element): string {
  const parts: string[] = [];
  let current: Element | null = element;
  while (current) {
    let index = 1;
    let sibling = current.previousElementSibling;
    while (sibling) {
      if (sibling.tagName === current.tagName) index += 1;
      sibling = sibling.previousElementSibling;
    }
    parts.unshift(`${current.tagName.toLowerCase()}[${index}]`);
    if (current.tagName.toLowerCase() === 'html') break;
    current = current.parentElement;
  }
  return `/${parts.join('/')}`;
}

function createRangeFromOffsets(
  document: Document,
  segments: readonly TextNodeSegment[],
  offsets: TextQuoteOffsets,
): Range | null {
  const startSegment = segments.find(
    (segment) => offsets.start >= segment.start && offsets.start < segment.end,
  );
  const endSegment = segments.find(
    (segment) => offsets.end > segment.start && offsets.end <= segment.end,
  );
  if (!startSegment || !endSegment) return null;
  const range = document.createRange();
  range.setStart(startSegment.node, offsets.start - startSegment.start);
  range.setEnd(endSegment.node, offsets.end - endSegment.start);
  return range;
}

/** Creates a resilient XPath and text-quote anchor for a selected range. */
export function createHighlightAnchor(
  range: Range,
  document: Document,
): ClipboardHighlightAnchor | null {
  const exact = range.toString();
  if (!exact || exact.length > CLIPBOARD_TEXT_LIMIT) return null;
  const container =
    range.commonAncestorContainer.nodeType === Node.ELEMENT_NODE
      ? (range.commonAncestorContainer as Element)
      : range.commonAncestorContainer.parentElement;
  if (
    !container ||
    !container.isConnected ||
    container.ownerDocument !== document ||
    container.getRootNode() !== document
  ) {
    return null;
  }
  const segments = collectTextSegments(container);
  if (!segments) return null;
  const fullText = segments.map(({ node }) => node.data).join('');
  const beforeSelection = document.createRange();
  beforeSelection.selectNodeContents(container);
  try {
    beforeSelection.setEnd(range.startContainer, range.startOffset);
  } catch {
    return null;
  }
  const start = beforeSelection.toString().length;
  const end = start + exact.length;
  if (fullText.slice(start, end) !== exact) return null;
  return {
    xpath: getElementXPath(container),
    exact,
    prefix: fullText.slice(Math.max(0, start - HIGHLIGHT_CONTEXT_LIMIT), start),
    suffix: fullText.slice(end, end + HIGHLIGHT_CONTEXT_LIMIT),
  };
}

/** Resolves a stored anchor back into a live DOM Range. */
export function resolveHighlightAnchor(
  anchor: ClipboardHighlightAnchor,
  document: Document,
): Range | null {
  let result: Node | null;
  try {
    result = document.evaluate(
      anchor.xpath,
      document,
      null,
      XPathResult.FIRST_ORDERED_NODE_TYPE,
      null,
    ).singleNodeValue;
  } catch {
    return null;
  }
  if (!(result instanceof Element)) return null;
  const segments = collectTextSegments(result);
  if (!segments) return null;
  const fullText = segments.map(({ node }) => node.data).join('');
  const offsets = findTextQuoteOffsets(
    fullText,
    anchor.exact,
    anchor.prefix,
    anchor.suffix,
  );
  return offsets ? createRangeFromOffsets(document, segments, offsets) : null;
}

/** Clamps a palette beside the selection and flips it above when needed. */
export function clampPalettePosition(
  selection: SelectionRect,
  palette: PaletteSize,
  viewport: ViewportSize,
  gap = 10,
  margin = 8,
): { left: number; top: number } {
  const centeredLeft =
    (selection.left + selection.right) / 2 - palette.width / 2;
  const left = Math.min(
    Math.max(margin, centeredLeft),
    Math.max(margin, viewport.width - palette.width - margin),
  );
  const below = selection.bottom + gap;
  const above = selection.top - palette.height - gap;
  const top =
    below + palette.height <= viewport.height - margin
      ? below
      : Math.max(margin, above);
  return { left: Math.round(left), top: Math.round(top) };
}
