const WEB_TAB_URLS = ['http://*/*', 'https://*/*'];

/** Rehydrates the selection clipboard in web tabs that were already open. */
export async function injectClipboardIntoOpenTabs(
  contentScriptFile: string,
): Promise<void> {
  const tabs = await chrome.tabs.query({ url: WEB_TAB_URLS });
  await Promise.all(
    tabs.flatMap((tab) => {
      const tabId = tab.id;
      if (tabId === undefined) return [];
      return (async () => {
        try {
          await chrome.scripting.executeScript({
            target: { tabId },
            files: [contentScriptFile],
          });
        } catch (error: unknown) {
          console.warn('Clipboard content script injection skipped:', error);
        }
      })();
    }),
  );
}
