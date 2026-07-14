import type {
  ExtensionRequest,
  ExtensionResponse,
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
