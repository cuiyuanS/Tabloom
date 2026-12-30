import type { QuickLink } from '../types';

/** Normalizes a user-entered quick-link URL to an absolute HTTP(S) URL. */
export function normalizeQuickLinkUrl(value: string): string | null {
  const trimmed = value.trim();
  if (trimmed.length === 0) return null;

  try {
    const url = new URL(
      /^[a-z][a-z\d+.-]*:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`,
    );
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
    return url.href;
  } catch {
    return null;
  }
}

/** Creates a validated quick link using the supplied stable ID. */
export function createQuickLink(
  id: string,
  title: string,
  url: string,
): QuickLink | null {
  const normalizedTitle = title.trim();
  const normalizedUrl = normalizeQuickLinkUrl(url);
  if (
    id.length === 0 ||
    normalizedTitle.length === 0 ||
    normalizedUrl === null
  ) {
    return null;
  }
  return { id, title: normalizedTitle, url: normalizedUrl };
}

/** Returns whether a URL already exists in the quick-launch collection. */
export function hasDuplicateQuickLink(
  links: readonly QuickLink[],
  candidateUrl: string,
): boolean {
  const normalized = normalizeQuickLinkUrl(candidateUrl);
  return normalized !== null && links.some((link) => link.url === normalized);
}
