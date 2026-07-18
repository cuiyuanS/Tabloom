import {
  createClipboardRecord,
  isClipboardRecord,
} from '../clipboard/clipboardLogic';
import {
  CLIPBOARD_NOTE_LIMIT,
  CLIPBOARD_RECORD_ID_LIMIT,
  CLIPBOARD_URL_LIMIT,
} from '../constants';
import {
  addClipboardRecord,
  deleteClipboardRecord,
  getClipboardHistory,
  openClipboardSource,
  restoreClipboardRecord,
  toggleClipboardPin,
  updateClipboardNote,
} from '../services/clipboardService';
import { getPopupState, groupCurrentWindow } from '../services/groupService';
import { getSettings, updateSettings } from '../services/storageService';
import type {
  ClipboardRecordInput,
  ExtensionRequest,
  ExtensionResponse,
} from '../types';
import { getErrorMessage } from '../utils/error';

let clipboardMutationQueue: Promise<void> = Promise.resolve();
let settingsMutationQueue: Promise<void> = Promise.resolve();

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isHttpUrl(value: unknown): value is string {
  if (typeof value !== 'string' || value.length > CLIPBOARD_URL_LIMIT) {
    return false;
  }
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

function isValidRecordId(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    value.trim().length > 0 &&
    value.length <= CLIPBOARD_RECORD_ID_LIMIT
  );
}

function isClipboardRecordInput(value: unknown): value is ClipboardRecordInput {
  if (!isObject(value)) return false;
  if (
    typeof value.text !== 'string' ||
    typeof value.pageTitle !== 'string' ||
    typeof value.url !== 'string' ||
    typeof value.color !== 'string'
  ) {
    return false;
  }
  return (
    createClipboardRecord(
      value as unknown as ClipboardRecordInput,
      0,
      'validation',
    ) !== null
  );
}

function enqueueClipboardMutation<T>(action: () => Promise<T>): Promise<T> {
  const result = clipboardMutationQueue.then(action, action);
  clipboardMutationQueue = result.then(
    () => undefined,
    () => undefined,
  );
  return result;
}

function enqueueSettingsMutation<T>(action: () => Promise<T>): Promise<T> {
  const result = settingsMutationQueue.then(action, action);
  settingsMutationQueue = result.then(
    () => undefined,
    () => undefined,
  );
  return result;
}

/** Validates messages before they cross the extension service boundary. */
export function isExtensionRequest(
  message: unknown,
): message is ExtensionRequest {
  if (!isObject(message) || typeof message.type !== 'string') return false;

  switch (message.type) {
    case 'GROUP_CURRENT_WINDOW':
      return message.settings === undefined || isObject(message.settings);
    case 'GET_POPUP_STATE':
    case 'GET_SETTINGS':
    case 'GET_CLIPBOARD_HISTORY':
      return true;
    case 'UPDATE_SETTINGS':
      return isObject(message.settings);
    case 'ADD_CLIPBOARD_RECORD':
      return isClipboardRecordInput(message.record);
    case 'DELETE_CLIPBOARD_RECORD':
      return isValidRecordId(message.id);
    case 'RESTORE_CLIPBOARD_RECORD':
      return isClipboardRecord(message.record);
    case 'TOGGLE_CLIPBOARD_PIN':
      return isValidRecordId(message.id);
    case 'UPDATE_CLIPBOARD_NOTE':
      return (
        isValidRecordId(message.id) &&
        typeof message.note === 'string' &&
        message.note.trim().length <= CLIPBOARD_NOTE_LIMIT
      );
    case 'OPEN_CLIPBOARD_SOURCE':
      return isHttpUrl(message.url);
    default:
      return false;
  }
}

/** Executes a validated extension request and returns a serializable envelope. */
export async function handleExtensionRequest(
  request: ExtensionRequest,
): Promise<ExtensionResponse<unknown>> {
  try {
    switch (request.type) {
      case 'GROUP_CURRENT_WINDOW':
        return { ok: true, data: await groupCurrentWindow(request.settings) };
      case 'GET_POPUP_STATE':
        await settingsMutationQueue;
        return { ok: true, data: await getPopupState() };
      case 'GET_SETTINGS':
        await settingsMutationQueue;
        return { ok: true, data: await getSettings() };
      case 'UPDATE_SETTINGS':
        return {
          ok: true,
          data: await enqueueSettingsMutation(() =>
            updateSettings(request.settings),
          ),
        };
      case 'ADD_CLIPBOARD_RECORD':
        return {
          ok: true,
          data: await enqueueClipboardMutation(() =>
            addClipboardRecord(request.record),
          ),
        };
      case 'GET_CLIPBOARD_HISTORY':
        await clipboardMutationQueue;
        return { ok: true, data: await getClipboardHistory() };
      case 'DELETE_CLIPBOARD_RECORD':
        await enqueueClipboardMutation(() => deleteClipboardRecord(request.id));
        return { ok: true, data: undefined };
      case 'RESTORE_CLIPBOARD_RECORD':
        await enqueueClipboardMutation(() =>
          restoreClipboardRecord(request.record),
        );
        return { ok: true, data: undefined };
      case 'TOGGLE_CLIPBOARD_PIN':
        return {
          ok: true,
          data: await enqueueClipboardMutation(() =>
            toggleClipboardPin(request.id),
          ),
        };
      case 'UPDATE_CLIPBOARD_NOTE':
        return {
          ok: true,
          data: await enqueueClipboardMutation(() =>
            updateClipboardNote(request.id, request.note),
          ),
        };
      case 'OPEN_CLIPBOARD_SOURCE':
        await openClipboardSource(request.url);
        return { ok: true, data: undefined };
    }
  } catch (error: unknown) {
    return { ok: false, error: getErrorMessage(error) };
  }
}
