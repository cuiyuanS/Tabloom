import type { DailyStats, QuickLink } from '../types';

export interface DashboardTab {
  id: number;
  windowId: number;
  title: string;
  url: string;
  hostname: string;
  faviconUrl: string;
  active: boolean;
}

export interface DashboardGroup {
  key: string;
  domain: string;
  title: string;
  tabs: DashboardTab[];
  duplicateCount: number;
}

export interface SavedTab {
  id: string;
  title: string;
  url: string;
  savedAt: string;
  completedAt: string | null;
  completed: boolean;
}

export interface NewTabSnapshot {
  tabs: DashboardTab[];
  groups: DashboardGroup[];
  duplicateCount: number;
  duplicateNewTabCount: number;
  savedTabs: SavedTab[];
  quickLinks: QuickLink[];
  /** Group keys pinned to the top of the dashboard, in pin order. */
  pinnedGroups: readonly string[];
  /** Today's dashboard counters for the metrics rail. */
  todayStats: DailyStats;
  /** Oldest-to-newest daily counters for the seven-day rail trend. */
  weeklyStats: DailyStats[];
}

export type SavedTabView = 'queue' | 'archive';
