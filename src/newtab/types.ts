import type { QuickLink } from '../types';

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
}

export type SavedTabView = 'queue' | 'archive';
