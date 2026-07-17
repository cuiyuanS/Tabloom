# Selection Clipboard Design

## Goal

Add a local-first selection clipboard to the existing Tabloom Chrome extension. When enabled, selecting text on a normal web page opens a five-color palette. Choosing a color highlights the current page selection, copies the text to the system clipboard, and saves a local history record. The popup exposes the feature switch, recent history, deletion, and source-page navigation.

The feature uses no server, database, analytics, or external API. All processing and persistence remain inside Chrome.

## Confirmed Product Decisions

- The feature is enabled by default and can be disabled from the popup.
- Page highlights last only for the current document session and are not restored after reload.
- A palette appears after a valid selection; no action occurs until a color is chosen.
- The palette contains classic yellow, green, blue, pink, and purple highlighter colors.
- History is stored locally, limited to 500 records, and prunes the oldest records first.
- The popup embeds the clipboard switch in the existing preferences view.
- History is hidden while the feature is disabled, but existing records are retained.
- The main popup shows the three newest records and a `View all` action.
- The full history replaces the popup body temporarily and provides a back action.
- History groups use `Today`, `Yesterday`, and localized full dates for older records.
- Clicking a history card focuses an already-open tab with the exact URL; otherwise it opens a new tab.
- Each record can be deleted individually without a confirmation dialog.
- A just-deleted record can be restored from the popup toast before the toast expires.
- English and Simplified Chinese are both supported.

## Architecture

### Content Script

The content script runs on normal HTTP and HTTPS pages. It owns only page-level interaction:

- observe mouse selections;
- reject empty, editable, or oversized selections;
- place and dismiss the floating palette;
- wrap the selected DOM range with a session-only highlight;
- write the selected text to the system clipboard;
- send a validated record to the extension service worker;
- react to setting changes without requiring a page reload.

The content script must isolate its UI styles from host pages. The palette uses a dedicated root with a shadow DOM so site CSS cannot restyle the controls and extension CSS cannot leak into the page.

### Extension Service Worker

The existing Manifest V3 service worker remains entirely local. It becomes the single owner of clipboard history mutations and source navigation:

- validate record messages from content scripts;
- serialize concurrent writes from multiple tabs;
- store newest-first history in `chrome.storage.local`;
- enforce the 500-record limit;
- return history to the popup;
- delete a record by ID;
- focus an exact matching URL in an existing tab or create a new tab.

### Popup

The existing React popup keeps its current tab grouping controls and preferences. The clipboard feature adds:

- a `Selection Clipboard` setting row;
- an enabled-only recent-history section with at most three records;
- an empty state when enabled with no records;
- a dedicated full-history view inside the popup;
- grouped history headings and record cards;
- source navigation and delete actions.

The popup follows the current theme tokens, accent palettes, language hook, accessible controls, Lucide icons, and compact 380px layout.

Small interaction details complete the workflow without adding another feature surface: a successful color choice briefly changes the palette into a check confirmation before it dismisses, palette colors are keyboard reachable, deleting a record offers a short-lived undo action, and record updates preserve the user's current scroll position.

## Storage

The feature switch is part of `ExtensionSettings` and uses `chrome.storage.sync`, consistent with existing preferences. Its default value is `true`.

Clipboard history uses a separate `chrome.storage.local` key and never syncs between devices. A record has this shape:

```ts
interface ClipboardRecord {
  id: string;
  text: string;
  color: HighlightColor;
  pageTitle: string;
  url: string;
  createdAt: number;
}
```

`HighlightColor` is a stable semantic identifier, not an arbitrary CSS string. Rendering code maps it to the approved palette. Records are sorted by `createdAt` descending on read. Invalid stored records are ignored. A valid selection is limited to 5,000 characters so 500 records remain safely within local storage capacity.

## Message Contracts

The existing typed extension request union gains messages for:

- adding a clipboard record;
- reading clipboard history;
- deleting a clipboard record;
- opening a clipboard record source.

Content-script messages include source metadata derived from `document.title` and `location.href`. The service worker validates message shape, text length, known color identifiers, and HTTP(S) URLs before storage or navigation.

## Web Interaction

On `mouseup`, the content script reads `window.getSelection()`. It does nothing when the feature is disabled, the selection is collapsed, the normalized text is empty, the selection begins in an input, textarea, or contenteditable region, or the text exceeds 5,000 characters.

For a valid selection, the palette appears close to the selection rectangle and is clamped to the viewport. It closes on an outside pointer action, `Escape`, scroll, resize, or a new invalid selection. Palette buttons are labeled for assistive technology and use stable dimensions so the page does not shift.

Choosing a color preserves the range captured when the palette opened. The extension applies a translucent background highlight for the current document, writes the normalized text to the clipboard, and requests history persistence. Completion or partial failure is shown through a small, temporary page notification. A failure does not leave the palette blocking the page.

The palette supports `Escape` to cancel and arrow keys to move between colors. A brief success state confirms that highlight, copy, and save completed without forcing the reader to interpret a separate notification.

Restricted Chrome pages and the Chrome Web Store cannot host content scripts and therefore do not expose the feature.

## Popup Interaction

When the feature is disabled, the popup shows only the setting row; recent and full history UI is hidden. Disabling does not delete history.

When enabled, the popup shows the three newest records under `Recent copies`. Each card includes truncated selected text, source title or hostname, local time, a color edge, a source action, and a delete action. Clicking the card body performs the source action. Delete stops event propagation so it cannot also navigate.

Deleting removes the card immediately and exposes an `Undo` action in the existing toast surface. Undo restores the original record and chronological position. This replaces a disruptive confirmation dialog while protecting against accidental deletion.

`View all` switches to a full-height history view in the same popup. The view has a back button, total count, independently scrollable date groups, and the same card actions. Group order and record order are newest first. Empty history uses a quiet inline state rather than a decorative card.

## Error Handling

- Clipboard write failure, highlighting failure, and storage failure produce distinct concise feedback.
- Concurrent history writes are serialized in the service worker to prevent lost updates.
- Invalid messages return the existing serializable error envelope.
- Invalid stored records are skipped instead of blocking the full history.
- Popup setting updates remain optimistic and roll back on persistence failure, matching existing behavior.
- Source navigation errors use the popup toast system.

## Permissions And Privacy

The manifest adds content-script matches for `http://*/*` and `https://*/*` and the minimum permission needed for clipboard writing. No host data is transmitted externally. README privacy and permission documentation must state that selected text, page titles, URLs, colors, and timestamps are stored only in `chrome.storage.local`.

## Testing

Automated tests cover:

- history record validation, ordering, deletion, and 500-record pruning;
- concurrent write behavior at the service boundary;
- date grouping for today, yesterday, and older dates;
- popup state mapping and switch persistence;
- message validation and exact-URL navigation behavior;
- selection eligibility and editable-region exclusion where DOM tests are practical.

Manual Chrome QA covers:

- selection and palette placement near viewport edges;
- all five highlight colors;
- system clipboard contents and saved history;
- session-only highlight behavior after reload;
- real-time enable and disable behavior;
- recent and full history in English and Chinese;
- light and dark themes, keyboard focus, and reduced motion;
- deletion without accidental navigation;
- focusing an existing exact-URL tab and opening a missing source;
- restricted pages and editable fields.

Before completion, run type checking, linting, unit tests, formatting checks, and a production extension build.
