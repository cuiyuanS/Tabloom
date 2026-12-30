import type { DashboardTab, SavedTab } from './types';
import type { QuickLink } from '../types';

export type PaletteResultKind = 'link' | 'tab' | 'saved';

export interface PaletteResult {
  id: string;
  kind: PaletteResultKind;
  title: string;
  subtitle: string;
}

const TAB_LIMIT = 8;
const SAVED_LIMIT = 5;
const LINK_LIMIT = 5;

function scoreField(value: string, query: string): number {
  const normalized = value.toLowerCase();
  if (normalized.startsWith(query)) return 2;
  if (normalized.includes(query)) return 1;
  return 0;
}

function scoreCandidate(fields: readonly string[], query: string): number {
  return Math.max(...fields.map((field) => scoreField(field, query)));
}

/** Searches open tabs, saved pages, and quick links for the palette. */
export function searchCommandPalette(
  query: string,
  tabs: readonly DashboardTab[],
  savedTabs: readonly SavedTab[],
  quickLinks: readonly QuickLink[],
): PaletteResult[] {
  const normalized = query.trim().toLowerCase();
  if (normalized.length === 0) {
    return quickLinks.slice(0, LINK_LIMIT).map((link) => ({
      id: `link:${link.id}`,
      kind: 'link',
      title: link.title,
      subtitle: link.url,
    }));
  }

  const rankedTabs: PaletteResult[] = tabs
    .map((tab, index) => ({
      tab,
      index,
      score: scoreCandidate([tab.title, tab.url, tab.hostname], normalized),
    }))
    .filter((entry) => entry.score > 0)
    .sort((left, right) => right.score - left.score || left.index - right.index)
    .slice(0, TAB_LIMIT)
    .map(({ tab }) => ({
      id: `tab:${tab.id}`,
      kind: 'tab',
      title: tab.title || tab.hostname,
      subtitle: tab.url,
    }));

  const rankedSaved: PaletteResult[] = savedTabs
    .map((tab, index) => ({
      tab,
      index,
      score: scoreCandidate([tab.title, tab.url], normalized),
    }))
    .filter((entry) => entry.score > 0)
    .sort((left, right) => right.score - left.score || left.index - right.index)
    .slice(0, SAVED_LIMIT)
    .map(({ tab }) => ({
      id: `saved:${tab.id}`,
      kind: 'saved',
      title: tab.title || tab.url,
      subtitle: tab.url,
    }));

  const rankedLinks: PaletteResult[] = quickLinks
    .map((link, index) => ({
      link,
      index,
      score: scoreCandidate([link.title, link.url], normalized),
    }))
    .filter((entry) => entry.score > 0)
    .sort((left, right) => right.score - left.score || left.index - right.index)
    .slice(0, LINK_LIMIT)
    .map(({ link }) => ({
      id: `link:${link.id}`,
      kind: 'link',
      title: link.title,
      subtitle: link.url,
    }));

  return [...rankedLinks, ...rankedTabs, ...rankedSaved];
}
