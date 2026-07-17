export interface WindowStats {
  tabCount: number;
  groupCount: number;
}

import type { ExtensionSettings } from '../types';

export type PopupSettings = Pick<
  ExtensionSettings,
  | 'rememberColors'
  | 'collapseGroups'
  | 'autoGroupNewTabs'
  | 'autoFreezeTabs'
  | 'clipboardEnabled'
>;
