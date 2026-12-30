import type { DashboardGroup } from '../newtab/types';

/** Filters current-window tab groups by title, domain, or tab text. */
export function filterSidepanelGroups(
  groups: readonly DashboardGroup[],
  query: string,
  getTitle?: (group: DashboardGroup) => string,
): DashboardGroup[] {
  const normalized = query.trim().toLowerCase();
  if (normalized.length === 0) return [...groups];
  return groups.flatMap((group) => {
    const title = getTitle ? getTitle(group) : group.title;
    const groupMatches =
      title.toLowerCase().includes(normalized) ||
      group.title.toLowerCase().includes(normalized) ||
      group.domain.toLowerCase().includes(normalized);
    const tabs = groupMatches
      ? group.tabs
      : group.tabs.filter(
          (tab) =>
            tab.title.toLowerCase().includes(normalized) ||
            tab.url.toLowerCase().includes(normalized) ||
            tab.hostname.toLowerCase().includes(normalized),
        );
    return tabs.length === 0 ? [] : [{ ...group, tabs }];
  });
}