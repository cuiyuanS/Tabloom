import { create } from 'zustand';

import type { ClipboardRecord } from '../types';

export type ClipboardView = 'overview' | 'history';

interface ClipboardState {
  records: ClipboardRecord[];
  view: ClipboardView;
  isLoading: boolean;
  pendingUndo: ClipboardRecord | null;
  setRecords: (records: ClipboardRecord[]) => void;
  setView: (view: ClipboardView) => void;
  setLoading: (isLoading: boolean) => void;
  setPendingUndo: (record: ClipboardRecord | null) => void;
}

/** Holds clipboard history state separately from tab grouping state. */
export const useClipboardStore = create<ClipboardState>((set) => ({
  records: [],
  view: 'overview',
  isLoading: false,
  pendingUndo: null,
  setRecords: (records) => set({ records }),
  setView: (view) => set({ view }),
  setLoading: (isLoading) => set({ isLoading }),
  setPendingUndo: (pendingUndo) => set({ pendingUndo }),
}));
