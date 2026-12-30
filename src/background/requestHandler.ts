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
  getRestorableClipboardHistory,
  openClipboardSource,
  restoreClipboardRecord,
  toggleClipboardPin,
  updateClipboardNote,
} from '../services/clipboardService';
import {
  addSavedTab,
  getSavedTabs,
  removeSavedTab,
  removeSavedTabs,
  updateSavedTabCompleted,
  updateSavedTabsCompleted,
} from '../services/savedTabService';
import {
  isSupportedSavedTabUrl,
  SAVED_TAB_TITLE_LIMIT,
} from '../newtab/savedTabLogic';
import { getPopupState, groupCurrentWindow } from '../services/groupService';
import { freezeIdleTabsInWindow } from '../services/tabFreezeService';
import {
  addQuickLink,
  deleteQuickLink,
  migrateSettings,
  normalizeSettings,
  updateSettings,
} from '../services/storageService';
import type {
  ClipboardRecordInput,
  ExtensionRequest,
  ExtensionResponse,
  ExtensionSettings,
} from '../types';
import { getErrorMessage } from '../utils/error';

let clipboardMutationQueue: Promise<void> = Promise.resolve();
let settingsMutationQueue: Promise<void> = Promise.resolve();
let savedTabMutationQueue: Promise<void> = Promise.resolve();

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

function isValidRecordIdList(value: unknown): value is string[] {
  if (!Array.isArray(value) || value.length === 0 || value.length > 100) {
    return false;
  }
  const ids = value.filter((item): item is string => isValidRecordId(item));
  return ids.length === value.length && new Set(ids).size === ids.length;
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

/** Runs canonical settings migration on the same queue as user patches. */
export function migrateExtensionSettings(): Promise<ExtensionSettings> {
  return enqueueSettingsMutation(migrateSettings);
}

function enqueueSavedTabMutation<T>(action: () => Promise<T>): Promise<T> {
  const result = savedTabMutationQueue.then(action, action);
  savedTabMutationQueue = result.then(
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
    case 'FREEZE_IDLE_TABS':
    case 'GET_POPUP_STATE':
    case 'GET_SETTINGS':
    case 'GET_CLIPBOARD_HISTORY':
    case 'GET_SAVED_TABS':
      return true;
    case 'GET_RESTORABLE_CLIPBOARD_RECORDS':
      return isHttpUrl(message.url);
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
    case 'ADD_SAVED_TAB':
      return (
        typeof message.title === 'string' &&
        message.title.trim().length > 0 &&
        message.title.trim().length <= SAVED_TAB_TITLE_LIMIT &&
        typeof message.url === 'string' &&
        isSupportedSavedTabUrl(message.url)
      );
    case 'SET_SAVED_TAB_COMPLETED':
      return (
        isValidRecordId(message.id) && typeof message.completed === 'boolean'
      );
    case 'SET_SAVED_TABS_COMPLETED':
      return (
        isValidRecordIdList(message.ids) &&
        typeof message.completed === 'boolean'
      );
    case 'DELETE_SAVED_TAB':
      return isValidRecordId(message.id);
    case 'DELETE_SAVED_TABS':
      return isValidRecordIdList(message.ids);
    case 'ADD_QUICK_LINK': {
      if (!isObject(message.link)) return false;
      const normalized = normalizeSettings({ quickLinks: [message.link] })
        .quickLinks[0];
      return (
        normalized !== undefined &&
        normalized.id === message.link.id &&
        normalized.title === message.link.title &&
        normalized.url === message.link.url
      );
    }
    case 'DELETE_QUICK_LINK':
      return isValidRecordId(message.id);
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
      case 'FREEZE_IDLE_TABS':
        return { ok: true, data: await freezeIdleTabsInWindow() };
      case 'GET_POPUP_STATE':
        return {
          ok: true,
          data: await enqueueSettingsMutation(async () => {
            await migrateSettings();
            return getPopupState();
          }),
        };
      case 'GET_SETTINGS':
        return {
          ok: true,
          data: await enqueueSettingsMutation(migrateSettings),
        };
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
      case 'GET_RESTORABLE_CLIPBOARD_RECORDS':
        await clipboardMutationQueue;
        return {
          ok: true,
          data: await getRestorableClipboardHistory(request.url),
        };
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
      case 'GET_SAVED_TABS':
        await savedTabMutationQueue;
        return { ok: true, data: await getSavedTabs() };
      case 'ADD_SAVED_TAB':
        return {
          ok: true,
          data: await enqueueSavedTabMutation(() =>
            addSavedTab({ title: request.title, url: request.url }),
          ),
        };
      case 'SET_SAVED_TAB_COMPLETED':
        return {
          ok: true,
          data: await enqueueSavedTabMutation(() =>
            updateSavedTabCompleted(request.id, request.completed),
          ),
        };
      case 'SET_SAVED_TABS_COMPLETED':
        return {
          ok: true,
          data: await enqueueSavedTabMutation(() =>
            updateSavedTabsCompleted(request.ids, request.completed),
          ),
        };
      case 'DELETE_SAVED_TAB':
        return {
          ok: true,
          data: await enqueueSavedTabMutation(() => removeSavedTab(request.id)),
        };
      case 'DELETE_SAVED_TABS':
        return {
          ok: true,
          data: await enqueueSavedTabMutation(() =>
            removeSavedTabs(request.ids),
          ),
        };
      case 'ADD_QUICK_LINK':
        return {
          ok: true,
          data: await enqueueSettingsMutation(() => addQuickLink(request.link)),
        };
      case 'DELETE_QUICK_LINK':
        return {
          ok: true,
          data: await enqueueSettingsMutation(() =>
            deleteQuickLink(request.id),
          ),
        };
    }
  } catch (error: unknown) {
    return { ok: false, error: getErrorMessage(error) };
  }
}
