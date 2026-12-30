import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { STORAGE_KEYS } from '../constants';
import type {
  ClipboardRecordInput,
  ExtensionRequest,
  ExtensionSettings,
} from '../types';
import { handleExtensionRequest, isExtensionRequest } from './requestHandler';

const SOURCE_URL = 'https://example.com/article';

function recordInput(text: string): ClipboardRecordInput {
  return {
    text,
    color: 'yellow',
    pageTitle: 'Example',
    url: SOURCE_URL,
  };
}

describe('extension clipboard request handler', () => {
  const storage: Record<string, unknown> = {};

  beforeEach(() => {
    for (const key of Object.keys(storage)) delete storage[key];
    vi.stubGlobal('chrome', {
      storage: {
        local: {
          get: vi.fn(() => ({ ...storage })),
          set: vi.fn(async (values: Record<string, unknown>) => {
            await Promise.resolve();
            Object.assign(storage, values);
          }),
        },
        sync: {
          get: vi.fn(() => ({ ...storage })),
          set: vi.fn(async (values: Record<string, unknown>) => {
            await Promise.resolve();
            Object.assign(storage, values);
          }),
          remove: vi.fn(async (keys: string[]) => {
            await Promise.resolve();
            for (const key of keys) delete storage[key];
          }),
        },
      },
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('rejects malformed clipboard requests before routing', () => {
    expect(
      isExtensionRequest({
        type: 'ADD_CLIPBOARD_RECORD',
        record: { ...recordInput('text'), color: 'orange' },
      }),
    ).toBe(false);
    expect(
      isExtensionRequest({
        type: 'ADD_SAVED_TAB',
        title: 'Unsafe',
        url: 'javascript:alert(1)',
      }),
    ).toBe(false);
    expect(
      isExtensionRequest({
        type: 'ADD_QUICK_LINK',
        link: { id: 'unsafe', title: 'Unsafe', url: 'javascript:alert(1)' },
      }),
    ).toBe(false);
    expect(
      isExtensionRequest({
        type: 'UPDATE_CLIPBOARD_NOTE',
        id: 'record-1',
        note: 'a'.repeat(2001),
      }),
    ).toBe(false);
    expect(
      isExtensionRequest({
        type: 'ADD_CLIPBOARD_RECORD',
        record: recordInput('a'.repeat(5001)),
      }),
    ).toBe(false);
    expect(
      isExtensionRequest({
        type: 'OPEN_CLIPBOARD_SOURCE',
        url: 'chrome://settings',
      }),
    ).toBe(false);
    expect(
      isExtensionRequest({
        type: 'GET_RESTORABLE_CLIPBOARD_RECORDS',
        url: 'javascript:alert(1)',
      }),
    ).toBe(false);
    expect(
      isExtensionRequest({
        type: 'DELETE_CLIPBOARD_RECORD',
        id: 'a'.repeat(129),
      }),
    ).toBe(false);
    expect(
      isExtensionRequest({
        type: 'OPEN_CLIPBOARD_SOURCE',
        url: `https://example.com/${'a'.repeat(4096)}`,
      }),
    ).toBe(false);
    expect(
      isExtensionRequest({
        type: 'ADD_CLIPBOARD_RECORD',
        record: { ...recordInput('text'), text: 12 },
      }),
    ).toBe(false);
    expect(
      isExtensionRequest({
        type: 'SET_SAVED_TABS_COMPLETED',
        ids: [],
        completed: true,
      }),
    ).toBe(false);
    expect(
      isExtensionRequest({
        type: 'DELETE_SAVED_TABS',
        ids: ['same', 'same'],
      }),
    ).toBe(false);
    expect(
      isExtensionRequest({
        type: 'DELETE_SAVED_TABS',
        ids: ['a'.repeat(129)],
      }),
    ).toBe(false);
    expect(
      isExtensionRequest({
        type: 'DELETE_SAVED_TABS',
        ids: ['first', 'second'],
      }),
    ).toBe(true);
  });

  it('serializes concurrent record writes without losing history', async () => {
    const requests: ExtensionRequest[] = [
      { type: 'ADD_CLIPBOARD_RECORD', record: recordInput('First') },
      { type: 'ADD_CLIPBOARD_RECORD', record: recordInput('Second') },
    ];

    const responses = await Promise.all(requests.map(handleExtensionRequest));
    const historyResponse = await handleExtensionRequest({
      type: 'GET_CLIPBOARD_HISTORY',
    });

    expect(responses.every((response) => response.ok)).toBe(true);
    expect(historyResponse.ok).toBe(true);
    if (historyResponse.ok) {
      expect(historyResponse.data).toHaveLength(2);
    }
    expect((storage[STORAGE_KEYS.clipboardHistory] as unknown[]).length).toBe(
      2,
    );
  });

  it('serializes concurrent settings patches without losing either change', async () => {
    const responses = await Promise.all([
      handleExtensionRequest({
        type: 'UPDATE_SETTINGS',
        settings: { clipboardEnabled: false },
      }),
      handleExtensionRequest({
        type: 'UPDATE_SETTINGS',
        settings: { autoFreezeTabs: true },
      }),
    ]);
    const settingsResponse = await handleExtensionRequest({
      type: 'GET_SETTINGS',
    });

    expect(responses.every((response) => response.ok)).toBe(true);
    expect(settingsResponse.ok).toBe(true);
    if (settingsResponse.ok) {
      expect(settingsResponse.data).toMatchObject({
        clipboardEnabled: false,
        autoFreezeTabs: true,
      });
    }
  });

  it('serializes explicit migration with a concurrent settings update', async () => {
    const responses = await Promise.all([
      handleExtensionRequest({ type: 'GET_SETTINGS' }),
      handleExtensionRequest({
        type: 'UPDATE_SETTINGS',
        settings: { clipboardEnabled: false },
      }),
    ]);
    const settingsResponse = await handleExtensionRequest({
      type: 'GET_SETTINGS',
    });

    expect(responses.every((response) => response.ok)).toBe(true);
    expect(settingsResponse.ok).toBe(true);
    if (settingsResponse.ok) {
      expect(settingsResponse.data).toMatchObject({ clipboardEnabled: false });
    }
  });

  it('serializes concurrent saved-tab writes without losing either item', async () => {
    const responses = await Promise.all([
      handleExtensionRequest({
        type: 'ADD_SAVED_TAB',
        title: 'First',
        url: 'https://example.com/first',
      }),
      handleExtensionRequest({
        type: 'ADD_SAVED_TAB',
        title: 'Second',
        url: 'https://example.com/second',
      }),
    ]);
    const savedResponse = await handleExtensionRequest({
      type: 'GET_SAVED_TABS',
    });

    expect(responses.every((response) => response.ok)).toBe(true);
    expect(savedResponse.ok).toBe(true);
    if (savedResponse.ok) {
      expect(savedResponse.data).toHaveLength(2);
    }
  });

  it('serializes quick-link additions from concurrent new-tab pages', async () => {
    const responses = await Promise.all([
      handleExtensionRequest({
        type: 'ADD_QUICK_LINK',
        link: {
          id: 'docs',
          title: 'Docs',
          url: 'https://docs.example.com/',
        },
      }),
      handleExtensionRequest({
        type: 'ADD_QUICK_LINK',
        link: {
          id: 'mail',
          title: 'Mail',
          url: 'https://mail.example.com/',
        },
      }),
    ]);
    const settingsResponse = await handleExtensionRequest({
      type: 'GET_SETTINGS',
    });

    expect(responses.every((response) => response.ok)).toBe(true);
    expect(settingsResponse.ok).toBe(true);
    if (settingsResponse.ok) {
      const settings = settingsResponse.data as ExtensionSettings;
      expect(settings.quickLinks.map(({ id }) => id)).toEqual(
        expect.arrayContaining(['docs', 'mail']),
      );
    }
  });
});
