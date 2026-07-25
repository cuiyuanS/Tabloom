import type { ExtensionSettings } from '../types';

export interface WindowStats {
  tabCount: number;
  groupCount: number;
}

export type PopupSettings = Pick<
  ExtensionSettings,
  'collapseGroups' | 'autoGroupNewTabs' | 'autoFreezeTabs' | 'clipboardEnabled'
>;
