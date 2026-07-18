import type {
  ClipboardRecord,
  ClipboardRecordInput,
  ExtensionRequest,
  ExtensionResponse,
  ExtensionSettings,
  GroupingSummary,
  PopupState,
} from '../types';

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
