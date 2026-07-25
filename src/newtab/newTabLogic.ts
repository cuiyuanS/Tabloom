import { getDomain } from 'tldts';

import { STORAGE_KEYS } from '../constants';
import type { DashboardGroup, DashboardTab, SavedTab } from './types';
import {
  isSavedTabStorageKey,
  LEGACY_SAVED_TAB_STORAGE_KEY,
} from './savedTabLogic';

const DISPLAY_NAMES: Readonly<Record<string, string>> = {
  'bilibili.com': 'Bilibili',
  'chatgpt.com': 'ChatGPT',
  'claude.ai': 'Claude',
  'github.com': 'GitHub',
  'google.com': 'Google',
  'notion.so': 'Notion',
  'openai.com': 'OpenAI',
  'weibo.com': 'Weibo',
  'zhihu.com': 'Zhihu',
};

interface GroupIdentity {
  key: string;
  domain: string;
  title: string;
}

/** Returns a stable group identity for a supported browser URL. */
export function getGroupIdentity(url: string): GroupIdentity | null {
  try {
    const parsed = new URL(url);
    if (parsed.protocol === 'file:') {
      return {
        key: 'local-files',
        domain: 'Local files',
        title: 'Local files',
      };
    }

    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }

    if (isLaunchpadUrl(parsed)) {
      return {
        key: '__launchpads__',
        domain: 'Home and inbox pages',
        title: 'Launchpads',
      };
    }

    const hostname = parsed.hostname.toLowerCase();
    if (hostname.length === 0) {
      return null;
    }

    if (
      hostname === 'localhost' ||
      hostname === '127.0.0.1' ||
      hostname === '::1'
    ) {
      const port = parsed.port || (parsed.protocol === 'https:' ? '443' : '80');
      const key = `${hostname}:${port}`;
      return { key, domain: key, title: `${hostname}:${port}` };
    }

    const domain =
      getDomain(hostname, { allowPrivateDomains: true }) ?? hostname;
    return {
      key: domain,
      domain,
      title: DISPLAY_NAMES[domain] ?? domainToLabel(domain),
    };
  } catch {
    return null;
  }
}

/** Identifies frequently revisited home and inbox entry pages. */
export function isLaunchpadUrl(url: URL): boolean {
  const hostname = url.hostname.toLowerCase().replace(/^www\./, '');
  const pathname = url.pathname.replace(/\/$/, '') || '/';

  if (hostname === 'mail.google.com') {
    const normalizedHash = url.hash.replace(/\/$/, '');
    return (
      pathname.startsWith('/mail') &&
      (normalizedHash === '' || normalizedHash === '#inbox')
    );
  }

  return (
    (hostname === 'x.com' && pathname === '/home') ||
    (hostname === 'youtube.com' && pathname === '/') ||
    (hostname === 'linkedin.com' && pathname === '/feed') ||
    (hostname === 'github.com' && pathname === '/')
  );
}

/** Groups browser tabs by eTLD+1 and sorts the busiest groups first. */
export function groupDashboardTabs(
  tabs: readonly DashboardTab[],
): DashboardGroup[] {
  const grouped = new Map<string, DashboardGroup>();
  for (const tab of tabs) {
    const identity = getGroupIdentity(tab.url);
    if (identity === null) {
      continue;
    }

    const existing = grouped.get(identity.key);
    if (existing === undefined) {
      grouped.set(identity.key, {
        ...identity,
        tabs: [tab],
        duplicateCount: 0,
      });
      continue;
    }

    existing.tabs.push(tab);
  }

  return [...grouped.values()]
    .map((group) => ({
      ...group,
      duplicateCount: countDuplicateTabs(group.tabs),
    }))
    .sort(
      (left, right) =>
        right.tabs.length - left.tabs.length ||
        left.title.localeCompare(right.title),
    );
}

/** Counts the number of redundant tabs when URLs must match exactly. */
export function countDuplicateTabs(tabs: readonly DashboardTab[]): number {
  return [...countExactUrls(tabs).values()].reduce(
    (total, count) => total + Math.max(0, count - 1),
    0,
  );
}

/** Filters saved tabs by status and a case-insensitive title or URL query. */
export function filterSavedTabs(
  tabs: readonly SavedTab[],
  completed: boolean,
  query: string,
): SavedTab[] {
  const normalizedQuery = query.trim().toLowerCase();
  return tabs
    .filter((tab) => tab.completed === completed)
    .filter(
      (tab) =>
        normalizedQuery.length === 0 ||
        tab.title.toLowerCase().includes(normalizedQuery) ||
        tab.url.toLowerCase().includes(normalizedQuery),
    )
    .sort((left, right) => right.savedAt.localeCompare(left.savedAt));
}

/** Returns whether synchronized changes affect the dashboard data snapshot. */
export function shouldReloadNewTabSnapshot(
  changedKeys: readonly string[],
): boolean {
  return changedKeys.some(
    (key) =>
      key === STORAGE_KEYS.settings ||
      key === LEGACY_SAVED_TAB_STORAGE_KEY ||
      isSavedTabStorageKey(key),
  );
}

function countExactUrls(tabs: readonly DashboardTab[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const tab of tabs) {
    counts.set(tab.url, (counts.get(tab.url) ?? 0) + 1);
  }
  return counts;
}

function domainToLabel(domain: string): string {
  const label = domain.split('.')[0] ?? domain;
  return label.length === 0
    ? domain
    : `${label.charAt(0).toUpperCase()}${label.slice(1)}`;
}
