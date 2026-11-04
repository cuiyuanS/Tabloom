import {
  MAX_SESSION_TABS,
  MAX_SESSIONS,
  SESSION_NAME_LIMIT,
  SESSION_TAB_TITLE_LIMIT,
  STORAGE_KEYS,
} from '../constants';
import type { NamedSession, NamedSessionWindow } from '../types';
import { normalizeError } from '../utils/error';

const MAX_SESSION_ID_LENGTH = 64;
const MAX_URL_LENGTH = 2048;

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isRestorableUrl(value: string): boolean {
  if (value.length === 0 || value.length > MAX_URL_LENGTH) return false;
  try {
    const url = new URL(value);
    return (
      url.protocol === 'http:' ||
      url.protocol === 'https:' ||
      url.protocol === 'file:'
    );
  } catch {
    return false;
  }
}

/** Converts untrusted local-storage data into bounded named sessions. */
export function normalizeNamedSessions(value: unknown): NamedSession[] {
  if (!Array.isArray(value)) return [];
  const sessions = value.flatMap((item) => {
    if (!isObject(item)) return [];
    const id = typeof item.id === 'string' ? item.id.trim() : '';
    const name = typeof item.name === 'string' ? item.name.trim() : '';
    const savedAt = typeof item.savedAt === 'string' ? item.savedAt : '';
    if (
      id.length === 0 ||
      id.length > MAX_SESSION_ID_LENGTH ||
      name.length === 0 ||
      name.length > SESSION_NAME_LIMIT ||
      savedAt.length === 0
    ) {
      return [];
    }
    const windows: NamedSessionWindow[] = Array.isArray(item.windows)
      ? item.windows.flatMap((entry) => {
          if (!isObject(entry) || !Array.isArray(entry.tabs)) return [];
          const tabs = entry.tabs.flatMap((tab) => {
            if (!isObject(tab)) return [];
            const title =
              typeof tab.title === 'string'
                ? tab.title.slice(0, SESSION_TAB_TITLE_LIMIT).trim()
                : '';
            const url = typeof tab.url === 'string' ? tab.url : '';
            return isRestorableUrl(url) ? [{ title, url }] : [];
          });
          return tabs.length > 0 ? [{ tabs }] : [];
        })
      : [];
    return windows.length > 0 ? [{ id, name, savedAt, windows }] : [];
  });
  return sessions.slice(-MAX_SESSIONS);
}

/** Reads all named sessions from local storage, newest last. */
export async function getNamedSessions(): Promise<NamedSession[]> {
  try {
    const stored = await chrome.storage.local.get(STORAGE_KEYS.namedSessions);
    return normalizeNamedSessions(stored[STORAGE_KEYS.namedSessions]);
  } catch (error: unknown) {
    throw normalizeError(error, 'SESSION_READ_FAILED');
  }
}

/** Creates a named snapshot of every restorable open window. */
export async function saveNamedSession(
  id: string,
  name: string,
): Promise<NamedSession> {
  try {
    const tabs = await chrome.tabs.query({});
    const byWindow = new Map<number, { title: string; url: string }[]>();
    for (const tab of tabs) {
      if (
        tab.id === undefined ||
        tab.windowId === undefined ||
        tab.url === undefined
      ) {
        continue;
      }
      if (!isRestorableUrl(tab.url)) continue;
      const bucket = byWindow.get(tab.windowId) ?? [];
      bucket.push({
        title: (tab.title ?? tab.url).slice(0, SESSION_TAB_TITLE_LIMIT),
        url: tab.url,
      });
      byWindow.set(tab.windowId, bucket);
    }
    const windows: NamedSessionWindow[] = [...byWindow.values()]
      .map((bucket) => ({ tabs: bucket.slice(0, MAX_SESSION_TABS) }))
      .filter((entry) => entry.tabs.length > 0);
    if (windows.length === 0) {
      throw new Error('No restorable windows to save.');
    }

    const sessions = await getNamedSessions();
    const session: NamedSession = {
      id: id.slice(0, MAX_SESSION_ID_LENGTH),
      name: name.trim().slice(0, SESSION_NAME_LIMIT),
      savedAt: new Date().toISOString(),
      windows,
    };
    if (session.name.length === 0) {
      throw new Error('Session name is empty.');
    }
    const next = [
      ...sessions.filter((candidate) => candidate.id !== session.id),
      session,
    ].slice(-MAX_SESSIONS);
    await chrome.storage.local.set({ [STORAGE_KEYS.namedSessions]: next });
    return session;
  } catch (error: unknown) {
    throw normalizeError(error, 'SESSION_SAVE_FAILED');
  }
}

/** Deletes one named session by id. */
export async function deleteNamedSession(id: string): Promise<void> {
  try {
    const sessions = await getNamedSessions();
    await chrome.storage.local.set({
      [STORAGE_KEYS.namedSessions]: sessions.filter(
        (session) => session.id !== id,
      ),
    });
  } catch (error: unknown) {
    throw normalizeError(error, 'SESSION_DELETE_FAILED');
  }
}

/** Restores a session: one Chrome window per stored window, in order. */
export async function restoreNamedSession(id: string): Promise<number> {
  try {
    const sessions = await getNamedSessions();
    const session = sessions.find((candidate) => candidate.id === id);
    if (session === undefined) {
      throw new Error('Session no longer exists.');
    }
    let restored = 0;
    for (const [index, window] of session.windows.entries()) {
      const created = await chrome.windows.create({
        url: window.tabs.map((tab) => tab.url),
        focused: index === 0,
      });
      restored += created.tabs?.length ?? window.tabs.length;
    }
    return restored;
  } catch (error: unknown) {
    throw normalizeError(error, 'SESSION_RESTORE_FAILED');
  }
}

export const sessionService = {
  deleteNamedSession,
  getNamedSessions,
  normalizeNamedSessions,
  restoreNamedSession,
  saveNamedSession,
};
