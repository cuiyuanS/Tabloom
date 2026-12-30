# New Tab Clipboard And Settings Design

## Goal

Expose the local clipboard history directly on Tabloom's new-tab homepage and add a settings icon that opens the existing Options page, where the clipboard switch can be configured.

## Confirmed Behavior

- The homepage shows the full clipboard history in a dedicated right-side panel above the reading queue.
- Records keep Today/Yesterday/date grouping, color rails, source navigation, delete, and undo.
- The panel is hidden when the clipboard switch is disabled; disabling never deletes local history.
- A settings icon in the new-tab header calls `chrome.runtime.openOptionsPage()`.
- Options adds the clipboard switch to the existing draft/save workflow.
- New-tab language, theme, and current local history are read from existing extension services; no server or duplicate storage is introduced.

## Architecture

- `newTab/App.tsx` loads local clipboard history through the typed runtime client alongside the existing snapshot.
- A focused `NewTabClipboardPanel` component renders the full list and owns no persistence logic.
- Existing runtime messages and clipboard service functions handle reads, deletes, restores, and source navigation.
- The new-tab layout wraps the clipboard panel and reading queue in a right-side stack without changing the main domain workspace.
- `options/App.tsx` adds a `SettingToggle` bound to the existing `ExtensionSettings` draft and saves `clipboardEnabled` with other settings.

## Human-Friendly Details

- The homepage panel shows a clear local-history label and count, not a generic empty card.
- Empty history uses a compact one-line state; the main tab workspace remains visually dominant.
- Deletion is immediate with the existing Undo toast, and source actions do not trigger card navigation twice.
- The settings icon has a tooltip and keyboard focus state consistent with existing icon buttons.

## Testing

- Add pure tests for homepage history grouping/count mapping where practical.
- Extend options tests or component-facing logic tests for saving `clipboardEnabled`.
- Run typecheck, lint, all unit tests, formatting, and production build.
