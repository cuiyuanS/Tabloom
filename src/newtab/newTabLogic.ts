import { getDomain } from 'tldts';

import {
  CUSTOM_GROUP_KEY_PREFIX,
  EMPTY_CUSTOM_GROUP_LAYOUT,
  STORAGE_KEYS,
} from '../constants';
import type { CustomGroupLayout } from '../types';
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

/** Returns whether a dashboard group key refers to a user-created group. */
export function isCustomGroupKey(key: string): boolean {
  return key.startsWith(CUSTOM_GROUP_KEY_PREFIX);
}

/** Resolves a stored domain group key into a displayable group identity. */
export function getGroupIdentityForKey(key: string): GroupIdentity {
  return {
    key,
    domain: key,
    title: DISPLAY_NAMES[key] ?? domainToLabel(key),
  };
}

/** Groups browser tabs by eTLD+1, honoring persisted drag-and-drop overrides. */
export function groupDashboardTabs(
  tabs: readonly DashboardTab[],
  layout: CustomGroupLayout = EMPTY_CUSTOM_GROUP_LAYOUT,
): DashboardGroup[] {
  const grouped = new Map<string, DashboardGroup>();
  for (const tab of tabs) {
    const identity = resolveTabGroup(tab.url, layout);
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

  const pinnedOrder = new Map(
    (layout.pinned ?? []).map((key, index) => [key, index]),
  );
  const cardOrderMap = new Map(
    (layout.cardOrder ?? []).map((key, index) => [key, index]),
  );
  const UNRANKED = Number.MAX_SAFE_INTEGER;
  const pinRank = (group: DashboardGroup): number =>
    pinnedOrder.get(group.key) ?? UNRANKED;
  const orderRank = (group: DashboardGroup): number =>
    cardOrderMap.get(group.key) ?? UNRANKED;

  return [...grouped.values()]
    .map((group) => ({
      ...group,
      duplicateCount: countDuplicateTabs(group.tabs),
    }))
    .sort((left, right) => {
      const leftRank = pinRank(left);
      const rightRank = pinRank(right);
      if (leftRank !== rightRank) return leftRank - rightRank;
      const leftOrder = orderRank(left);
      const rightOrder = orderRank(right);
      if (leftOrder !== rightOrder) return leftOrder - rightOrder;
      return (
        right.tabs.length - left.tabs.length ||
        left.title.localeCompare(right.title)
      );
    });
}

/** Resolves a tab URL into its effective group identity, overrides applied. */
function resolveTabGroup(
  url: string,
  layout: CustomGroupLayout,
): GroupIdentity | null {
  const identity = getGroupIdentity(url);
  if (identity === null) {
    return null;
  }

  const targetKey =
    layout.assignments[url] ?? identityRules(layout, identity.key);
  if (targetKey === undefined || targetKey === identity.key) {
    return identity;
  }

  if (isCustomGroupKey(targetKey)) {
    const customGroup = layout.groups.find(
      (group) => `${CUSTOM_GROUP_KEY_PREFIX}${group.id}` === targetKey,
    );
    if (customGroup === undefined) {
      return identity;
    }
    return {
      key: targetKey,
      domain: customGroup.title,
      title: customGroup.title,
    };
  }

  return getGroupIdentityForKey(targetKey);
}

/** Returns the auto rule for a natural domain key, validated for freshness. */
function identityRules(
  layout: CustomGroupLayout,
  naturalKey: string,
): string | undefined {
  const target = layout.rules?.[naturalKey];
  if (target === undefined || target === naturalKey) {
    return undefined;
  }
  if (isCustomGroupKey(target)) {
    const exists = layout.groups.some(
      (group) => `${CUSTOM_GROUP_KEY_PREFIX}${group.id}` === target,
    );
    if (!exists) return undefined;
  }
  return target;
}

/**
 * Splits text into segments for search highlighting: each element is either
 * matched text or plain text, in order. Empty queries return one plain chunk.
 */
export function splitHighlight(
  text: string,
  query: string,
): { text: string; match: boolean }[] {
  const normalized = query.trim().toLowerCase();
  if (normalized.length === 0 || !text.toLowerCase().includes(normalized)) {
    return [{ text, match: false }];
  }
  const segments: { text: string; match: boolean }[] = [];
  let cursor = 0;
  let index = text.toLowerCase().indexOf(normalized);
  while (index >= 0) {
    if (index > cursor) {
      segments.push({ text: text.slice(cursor, index), match: false });
    }
    segments.push({ text: text.slice(index, index + normalized.length), match: true });
    cursor = index + normalized.length;
    index = text.toLowerCase().indexOf(normalized, cursor);
  }
  if (cursor < text.length) {
    segments.push({ text: text.slice(cursor), match: false });
  }
  return segments;
}

const TRACKING_PARAMS = new Set([
  'gclid',
  'dclid',
  'fbclid',
  'msclkid',
  'gbraid',
  'wbraid',
  'yclid',
  'mc_cid',
  'mc_eid',
  'igshid',
  '_hsenc',
  '_hsmi',
  'mkt_tok',
  'rb_clickid',
  's_cid',
  'wickedid',
  'vero_id',
]);

/**
 * Returns a duplicate-detection key for an HTTP(S) URL. Normalizes away
 * tracking parameters, `www.`, trailing slashes and HTTP/HTTPS differences,
 * while keeping the hash so anchor links and hash-routed pages stay distinct.
 */
export function getDuplicateUrlKey(url: string): string {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return url;
    }
    const hostname = parsed.hostname.toLowerCase().replace(/^www\./, '');
    const port = parsed.port.length > 0 ? `:${parsed.port}` : '';
    const pathname = parsed.pathname.replace(/\/+$/, '') || '/';
    const params = [...parsed.searchParams.entries()]
      .filter(([name]) => {
        const lower = name.toLowerCase();
        return !lower.startsWith('utm_') && !TRACKING_PARAMS.has(lower);
      })
      .sort(([leftName, leftValue], [rightName, rightValue]) =>
        leftName === rightName
          ? leftValue.localeCompare(rightValue)
          : leftName.localeCompare(rightName),
      );
    const search = new URLSearchParams(params).toString();
    return `${hostname}${port}${pathname}${search ? `?${search}` : ''}${parsed.hash}`;
  } catch {
    return url;
  }
}

/** Counts redundant tabs after ignoring common URL differences. */
export function countDuplicateTabs(tabs: readonly DashboardTab[]): number {
  return [...countDuplicateKeys(tabs).values()].reduce(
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
      key === STORAGE_KEYS.customGroups ||
      key === LEGACY_SAVED_TAB_STORAGE_KEY ||
      isSavedTabStorageKey(key),
  );
}

function countDuplicateKeys(
  tabs: readonly DashboardTab[],
): Map<string, number> {
  const counts = new Map<string, number>();
  for (const tab of tabs) {
    const key = getDuplicateUrlKey(tab.url);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return counts;
}

function domainToLabel(domain: string): string {
  const label = domain.split('.')[0] ?? domain;
  return label.length === 0
    ? domain
    : `${label.charAt(0).toUpperCase()}${label.slice(1)}`;
}
