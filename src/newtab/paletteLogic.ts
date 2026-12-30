export type PaletteResultKind = 'link' | 'tab' | 'saved' | 'action';

export interface PaletteResult {
  id: string;
  kind: PaletteResultKind;
  title: string;
  subtitle: string;
}

/** A command-palette action that can be triggered with the `>` prefix. */
export interface PaletteAction {
  id: string;
  title: string;
  subtitle: string;
  keywords?: readonly string[];
}

const TAB_LIMIT = 8;
const SAVED_LIMIT = 5;
const LINK_LIMIT = 5;

function normalize(value: string): string {
  return value.trim().toLowerCase();
}

function scoreField(field: string, query: string): number {
  const normalized = field.trim().toLowerCase();
  if (normalized.length === 0) return 0;
  if (normalized === query) return 100;
  if (normalized.startsWith(query)) return 80;
  const wordBoundary = normalized
    .split(/[\s\-_/.:]+/)
    .some((word) => word.startsWith(query));
  if (wordBoundary) return 65;
  if (normalized.includes(query)) return 45;
  return 0;
}

function scoreCandidate(
  fields: readonly (string | undefined)[],
  query: string,
): number {
  return fields.reduce<number>(
    (best, field) => (field ? Math.max(best, scoreField(field, query)) : best),
    0,
  );
}

function rank<T>(
  items: readonly T[],
  fields: (item: T) => readonly (string | undefined)[],
  query: string,
  limit: number,
): { item: T; score: number; index: number }[] {
  return items
    .map((item, index) => ({
      item,
      index,
      score: scoreCandidate(fields(item), query),
    }))
    .filter((entry) => entry.score > 0)
    .sort((left, right) => right.score - left.score || left.index - right.index)
    .slice(0, limit);
}

/**
 * Searches tabs, saved pages and quick links. Queries starting with `>`
 * search command-palette actions instead.
 */
export function searchCommandPalette(
  rawQuery: string,
  tabs: readonly {
    id: number;
    title: string;
    url: string;
    hostname: string;
  }[],
  savedTabs: readonly { id: string; title: string; url: string }[],
  quickLinks: readonly { id: string; title: string; url: string }[],
  actions: readonly PaletteAction[] = [],
): PaletteResult[] {
  const trimmed = rawQuery.trim();
  if (trimmed.startsWith('>')) {
    const actionQuery = normalize(trimmed.slice(1));
    const scored = actions
      .map((action, index) => ({
        action,
        index,
        score:
          actionQuery.length === 0
            ? 1
            : scoreCandidate(
                [action.title, action.subtitle, ...(action.keywords ?? [])],
                actionQuery,
              ),
      }))
      .filter((entry) => entry.score > 0)
      .sort(
        (left, right) => right.score - left.score || left.index - right.index,
      );
    return scored.map(({ action }) => ({
      id: `action:${action.id}`,
      kind: 'action',
      title: action.title,
      subtitle: action.subtitle,
    }));
  }

  const query = normalize(trimmed);
  if (query.length === 0) {
    return quickLinks.slice(0, LINK_LIMIT).map((link) => ({
      id: `link:${link.id}`,
      kind: 'link',
      title: link.title,
      subtitle: link.url,
    }));
  }

  const links = rank(
    quickLinks,
    (link) => [link.title, link.url],
    query,
    LINK_LIMIT,
  ).map(({ item: link }) => ({
    id: `link:${link.id}`,
    kind: 'link' as const,
    title: link.title,
    subtitle: link.url,
  }));

  const rankedTabs = rank(
    tabs,
    (tab) => [tab.title, tab.hostname, tab.url],
    query,
    TAB_LIMIT,
  ).map(({ item: tab }) => ({
    id: `tab:${tab.id}`,
    kind: 'tab' as const,
    title: tab.title,
    subtitle: tab.url,
  }));

  const saved = rank(
    savedTabs,
    (tab) => [tab.title, tab.url],
    query,
    SAVED_LIMIT,
  ).map(({ item: tab }) => ({
    id: `saved:${tab.id}`,
    kind: 'saved' as const,
    title: tab.title,
    subtitle: tab.url,
  }));

  return [...links, ...rankedTabs, ...saved];
}