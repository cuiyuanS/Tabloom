import { create } from 'zustand';

import type { PopupSettings, WindowStats } from './types';

export const DEFAULT_POPUP_SETTINGS: PopupSettings = {
  collapseGroups: false,
  autoGroupNewTabs: false,
  autoFreezeTabs: false,
  clipboardEnabled: true,
};

export type PopupNotice =
  | {
      kind: 'success';
      message: string;
      action?: { label: string; onAction: () => void };
    }
  | { kind: 'error'; message: string }
  | null;

interface PopupState {
  stats: WindowStats;
  settings: PopupSettings;
  isLoading: boolean;
  isGrouping: boolean;
  isFreezing: boolean;
  hasLoaded: boolean;
  notice: PopupNotice;
  setStats: (stats: WindowStats) => void;
  setSettings: (settings: PopupSettings) => void;
  patchSetting: <Key extends keyof PopupSettings>(
    key: Key,
    value: PopupSettings[Key],
  ) => void;
  setLoading: (isLoading: boolean) => void;
  setGrouping: (isGrouping: boolean) => void;
  setFreezing: (isFreezing: boolean) => void;
  setHasLoaded: (hasLoaded: boolean) => void;
  setNotice: (notice: PopupNotice) => void;
}

/** Holds transient popup state independently from extension business logic. */
export const usePopupStore = create<PopupState>((set) => ({
  stats: { tabCount: 0, groupCount: 0 },
  settings: DEFAULT_POPUP_SETTINGS,
  isLoading: true,
  isGrouping: false,
  isFreezing: false,
  hasLoaded: false,
  notice: null,
  setStats: (stats) => set({ stats }),
  setSettings: (settings) => set({ settings }),
  patchSetting: (key, value) =>
    set((state) => ({ settings: { ...state.settings, [key]: value } })),
  setLoading: (isLoading) => set({ isLoading }),
  setGrouping: (isGrouping) => set({ isGrouping }),
  setFreezing: (isFreezing) => set({ isFreezing }),
  setHasLoaded: (hasLoaded) => set({ hasLoaded }),
  setNotice: (notice) => set({ notice }),
}));
