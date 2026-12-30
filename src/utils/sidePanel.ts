/**
 * Opens Tabloom in Chrome's native side panel for the current window.
 * Must be invoked from a user gesture (button click) on Chrome 116+.
 */
export async function openTabloomSidePanel(): Promise<void> {
  const sidePanel = chrome.sidePanel;
  if (!sidePanel?.open) {
    throw new Error('Side panel API is unavailable.');
  }
  const currentWindow = await chrome.windows.getCurrent();
  if (currentWindow.id === undefined) {
    throw new Error('No active Chrome window was found.');
  }
  await sidePanel.open({ windowId: currentWindow.id });
}