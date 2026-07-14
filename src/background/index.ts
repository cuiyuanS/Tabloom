import { getPopupState, groupCurrentWindow } from '../services/groupService';
import { getSettings, updateSettings } from '../services/storageService';
import type { ExtensionRequest, ExtensionResponse } from '../types';
import { getErrorMessage } from '../utils/error';

function isExtensionRequest(message: unknown): message is ExtensionRequest {
  if (typeof message !== 'object' || message === null || !('type' in message)) {
    return false;
  }

  const type = message.type;
  return (
    type === 'GROUP_CURRENT_WINDOW' ||
    type === 'GET_POPUP_STATE' ||
    type === 'GET_SETTINGS' ||
    (type === 'UPDATE_SETTINGS' && 'settings' in message)
  );
}

/** Handles a validated popup request and returns a serializable response envelope. */
export async function handleExtensionRequest(
  request: ExtensionRequest,
): Promise<ExtensionResponse<unknown>> {
  try {
    switch (request.type) {
      case 'GROUP_CURRENT_WINDOW':
        return { ok: true, data: await groupCurrentWindow(request.settings) };
      case 'GET_POPUP_STATE':
        return { ok: true, data: await getPopupState() };
      case 'GET_SETTINGS':
        return { ok: true, data: await getSettings() };
      case 'UPDATE_SETTINGS':
        return { ok: true, data: await updateSettings(request.settings) };
    }
  } catch (error: unknown) {
    return { ok: false, error: getErrorMessage(error) };
  }
}

chrome.runtime.onMessage.addListener(
  (message: unknown, _sender, sendResponse) => {
    if (!isExtensionRequest(message)) {
      return false;
    }

    const respond = async (): Promise<void> => {
      const response = await handleExtensionRequest(message);
      sendResponse(response);
    };
    void respond();
    return true;
  },
);
