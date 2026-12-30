import type {
  ClipboardRecord,
  ClipboardRecordInput,
  ExtensionRequest,
  ExtensionResponse,
  ExtensionSettings,
  GroupingSummary,
  PopupState,
  QuickLink,
} from '../types';
import type { SavedTab } from '../newtab/types';

/** Sends a type-safe request to the extension service worker. */
async function sendMessage<T>(request: ExtensionRequest): Promise<T> {
  const response: ExtensionResponse<T> =
    await chrome.runtime.sendMessage(request);

  if (!response || !response.ok) {
    throw new Error(
      response?.error ?? 'The extension did not return a response.',
    );
  }

  return response.data;
}

/** Reads tab and group statistics for the active Chrome window. */
export async function getPopupState(): Promise<PopupState> {
  return sendMessage<PopupState>({ type: 'GET_POPUP_STATE' });
}

/** Requests grouping for the active Chrome window. */
export async function groupCurrentWindow(): Promise<GroupingSummary> {
  return sendMessage<GroupingSummary>({ type: 'GROUP_CURRENT_WINDOW' });
}

/** Discards eligible idle tabs in the active Chrome window immediately. */
export async function freezeIdleTabs(): Promise<number> {
  return sendMessage<number>({ type: 'FREEZE_IDLE_TABS' });
}

/** Reads normalized settings after pending background mutations finish. */
export async function getExtensionSettings(): Promise<ExtensionSettings> {
  return sendMessage<ExtensionSettings>({ type: 'GET_SETTINGS' });
}

/** Serializes a settings patch through the extension service worker. */
export async function updateExtensionSettings(
  settings: Partial<ExtensionSettings>,
): Promise<ExtensionSettings> {
  return sendMessage<ExtensionSettings>({ type: 'UPDATE_SETTINGS', settings });
}

/** Saves one selected text record through the extension service worker. */
export async function addClipboardHistoryRecord(
  record: ClipboardRecordInput,
): Promise<ClipboardRecord> {
  return sendMessage<ClipboardRecord>({ type: 'ADD_CLIPBOARD_RECORD', record });
}

/** Reads local clipboard history in newest-first order. */
export async function getClipboardHistory(): Promise<ClipboardRecord[]> {
  return sendMessage<ClipboardRecord[]>({ type: 'GET_CLIPBOARD_HISTORY' });
}

/** Reads only the bounded records restorable on one exact source URL. */
export async function getRestorableClipboardHistory(
  url: string,
): Promise<ClipboardRecord[]> {
  return sendMessage<ClipboardRecord[]>({
    type: 'GET_RESTORABLE_CLIPBOARD_RECORDS',
    url,
  });
}

/** Deletes one clipboard history record. */
export async function deleteClipboardHistoryRecord(id: string): Promise<void> {
  return sendMessage<void>({ type: 'DELETE_CLIPBOARD_RECORD', id });
}

/** Restores a recently deleted clipboard history record. */
export async function restoreClipboardHistoryRecord(
  record: ClipboardRecord,
): Promise<void> {
  return sendMessage<void>({ type: 'RESTORE_CLIPBOARD_RECORD', record });
}

/** Toggles a clipboard record's pinned state and returns updated history. */
export async function toggleClipboardHistoryPin(
  id: string,
): Promise<ClipboardRecord[]> {
  return sendMessage<ClipboardRecord[]>({ type: 'TOGGLE_CLIPBOARD_PIN', id });
}

/** Updates one clipboard record note and returns normalized history. */
export async function updateClipboardHistoryNote(
  id: string,
  note: string,
): Promise<ClipboardRecord[]> {
  return sendMessage<ClipboardRecord[]>({
    type: 'UPDATE_CLIPBOARD_NOTE',
    id,
    note,
  });
}

/** Focuses or opens the source page for a clipboard record. */
export async function openClipboardHistorySource(url: string): Promise<void> {
  return sendMessage<void>({ type: 'OPEN_CLIPBOARD_SOURCE', url });
}

/** Reads canonical synchronized saved tabs after queued mutations finish. */
export async function getSavedTabs(): Promise<SavedTab[]> {
  return sendMessage<SavedTab[]>({ type: 'GET_SAVED_TABS' });
}

/** Adds one tab to the synchronized saved queue. */
export async function addSavedTab(
  title: string,
  url: string,
): Promise<SavedTab[]> {
  return sendMessage<SavedTab[]>({ type: 'ADD_SAVED_TAB', title, url });
}

/** Moves one saved tab between the queue and archive. */
export async function setSavedTabCompleted(
  id: string,
  completed: boolean,
): Promise<SavedTab[]> {
  return sendMessage<SavedTab[]>({
    type: 'SET_SAVED_TAB_COMPLETED',
    id,
    completed,
  });
}

/** Moves several saved tabs between the queue and archive together. */
export async function setSavedTabsCompleted(
  ids: readonly string[],
  completed: boolean,
): Promise<SavedTab[]> {
  return sendMessage<SavedTab[]>({
    type: 'SET_SAVED_TABS_COMPLETED',
    ids: [...ids],
    completed,
  });
}

/** Deletes one synchronized saved tab. */
export async function deleteSavedTab(id: string): Promise<SavedTab[]> {
  return sendMessage<SavedTab[]>({ type: 'DELETE_SAVED_TAB', id });
}

/** Deletes several synchronized saved tabs together. */
export async function deleteSavedTabs(
  ids: readonly string[],
): Promise<SavedTab[]> {
  return sendMessage<SavedTab[]>({ type: 'DELETE_SAVED_TABS', ids: [...ids] });
}

/** Adds one quick link through the serialized settings mutation queue. */
export async function addQuickLink(
  link: QuickLink,
): Promise<ExtensionSettings> {
  return sendMessage<ExtensionSettings>({ type: 'ADD_QUICK_LINK', link });
}

/** Deletes one quick link through the serialized settings mutation queue. */
export async function deleteQuickLink(id: string): Promise<ExtensionSettings> {
  return sendMessage<ExtensionSettings>({ type: 'DELETE_QUICK_LINK', id });
}
