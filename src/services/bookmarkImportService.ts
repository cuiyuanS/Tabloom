import type { QuickLink } from '../types';
import {
  createQuickLink,
  hasDuplicateQuickLink,
  normalizeQuickLinkUrl,
} from '../newtab/quickLinkLogic';

export const MAX_BOOKMARK_QUICK_LINKS = 50;

interface BookmarkTreeNodeLike {
  id?: string;
  title?: string;
  url?: string;
  children?: readonly BookmarkTreeNodeLike[];
}

/** Flattens bookmark nodes in display order into deduplicated HTTP(S) links. */
export function flattenBookmarkLinks(
  nodes: readonly BookmarkTreeNodeLike[],
): { title: string; url: string }[] {
  const links: { title: string; url: string }[] = [];
  const seen = new Set<string>();
  const visit = (current: readonly BookmarkTreeNodeLike[]): void => {
    for (const node of current) {
      if (typeof node.url === 'string' && node.url.length > 0) {
        const normalized = normalizeQuickLinkUrl(node.url);
        if (normalized === null || seen.has(normalized)) continue;
        seen.add(normalized);
        const fallbackTitle = new URL(normalized).hostname;
        const title =
          (node.title ?? '').replace(/\s+/g, ' ').trim().slice(0, 80) ||
          fallbackTitle;
        links.push({ title, url: normalized });
      } else if (Array.isArray(node.children)) {
        visit(node.children);
      }
    }
  };
  visit(nodes);
  return links;
}

/** Builds new quick links from bookmark nodes, skipping existing URLs. */
export function buildBookmarkImportLinks(
  nodes: readonly BookmarkTreeNodeLike[],
  existingLinks: readonly QuickLink[],
  maxTotal = MAX_BOOKMARK_QUICK_LINKS,
): QuickLink[] {
  const remaining = Math.max(0, maxTotal - existingLinks.length);
  if (remaining === 0) return [];
  const imported: QuickLink[] = [];
  for (const candidate of flattenBookmarkLinks(nodes)) {
    if (imported.length >= remaining) break;
    if (
      hasDuplicateQuickLink(existingLinks, candidate.url) ||
      hasDuplicateQuickLink(imported, candidate.url)
    ) {
      continue;
    }
    const link = createQuickLink(
      crypto.randomUUID(),
      candidate.title,
      candidate.url,
    );
    if (link !== null) imported.push(link);
  }
  return imported;
}

/** Reads bookmark-bar folders and returns importable quick links. */
export async function getBookmarkBarImportLinks(
  existingLinks: readonly QuickLink[],
): Promise<QuickLink[]> {
  const tree = await chrome.bookmarks.getTree();
  const root = tree[0];
  const bookmarkBar =
    root?.children?.find((node) => node.id === '1') ?? root?.children?.[0];
  return buildBookmarkImportLinks(
    bookmarkBar?.children ?? [],
    existingLinks,
  );
}