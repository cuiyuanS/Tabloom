import { afterEach, describe, expect, it, vi } from 'vitest';

import { injectClipboardIntoOpenTabs } from './clipboardInjectionService';

describe('clipboard content script injection', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('injects the generated content script into existing web tabs', async () => {
    const query = vi.fn().mockResolvedValue([{ id: 11 }, { id: 22 }]);
    const executeScript = vi.fn().mockResolvedValue([]);
    vi.stubGlobal('chrome', {
      tabs: { query },
      scripting: { executeScript },
    });

    await injectClipboardIntoOpenTabs('assets/clipboard-loader.js');

    expect(query).toHaveBeenCalledWith({
      url: ['http://*/*', 'https://*/*'],
    });
    expect(executeScript).toHaveBeenCalledTimes(2);
    expect(executeScript).toHaveBeenCalledWith({
      target: { tabId: 11 },
      files: ['assets/clipboard-loader.js'],
    });
  });
});
