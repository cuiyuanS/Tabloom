import { CLIPBOARD_TEXT_LIMIT } from '../constants';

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
  return language.toLowerCase().startsWith('zh');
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
