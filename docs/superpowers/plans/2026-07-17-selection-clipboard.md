# Selection Clipboard Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a polished local-only selection highlighter and clipboard history to the existing Tabloom Chrome extension.

**Architecture:** A shadow-DOM content script owns page selection, palette, session highlight, and clipboard writes. The existing Manifest V3 service worker validates and serializes history mutations in `chrome.storage.local`; the React popup reads the same service through typed messages and renders recent/full history while the feature setting remains in `chrome.storage.sync`.

**Tech Stack:** Chrome Manifest V3, CRXJS, React 18, TypeScript, Zustand, Lucide React, CSS, Vitest.

---

## File Map

- Create `src/clipboard/clipboardLogic.ts`: record validation, normalization, pruning, and date grouping.
- Create `src/clipboard/clipboardLogic.test.ts`: pure clipboard-domain tests.
- Create `src/clipboard/content.ts`: selection listener, isolated palette, page highlight, clipboard write, and page feedback.
- Create `src/services/clipboardService.ts`: local history persistence and source-tab navigation.
- Create `src/services/clipboardService.test.ts`: Chrome storage and navigation tests.
- Create `src/popup/clipboardStore.ts`: clipboard-specific popup state and view mode.
- Create `src/popup/ClipboardHistory.tsx`: recent/full history rendering and actions.
- Modify `src/types/index.ts`: settings, record, color, and request contracts.
- Modify `src/constants/index.ts`: defaults, keys, palette, limits, and schema version.
- Modify `src/services/storageService.ts`: merge the new setting.
- Modify `src/background/index.ts`: route clipboard messages and serialize mutations.
- Modify `src/popup/runtimeClient.ts`: typed clipboard requests.
- Modify `src/hooks/usePopupController.ts`: clipboard load, switch, delete, undo, and navigation actions.
- Modify `src/popup/store.ts` and `src/popup/types.ts`: include the new switch.
- Modify `src/popup/App.tsx`: embed the switch, recent records, and full-history view.
- Modify `src/components/Toast.tsx`: optional action button for undo.
- Modify `src/popup/popup.css`: compact history, scroll, empty, focus, and responsive styles.
- Modify `src/i18n/index.ts`: English and Simplified Chinese clipboard copy.
- Modify `public/manifest.json`: content script registration and clipboard permission.
- Modify `README.md` and `docs/qa.md`: feature, privacy, permissions, and acceptance cases.

### Task 1: Clipboard Domain Model And Grouping

**Files:**

- Create: `src/clipboard/clipboardLogic.ts`
- Create: `src/clipboard/clipboardLogic.test.ts`
- Modify: `src/types/index.ts`
- Modify: `src/constants/index.ts`

- [ ] **Step 1: Write failing pure-domain tests**

Cover normalization, rejection of text over 5,000 characters, known colors, newest-first pruning to 500 records, malformed stored records, and `today` / `yesterday` / date grouping with a fixed clock.

```ts
it('keeps the newest 500 valid records', () => {
  const records = Array.from({ length: 501 }, (_, index) =>
    record({ id: String(index), createdAt: index }),
  );
  expect(normalizeClipboardRecords(records)).toHaveLength(500);
  expect(normalizeClipboardRecords(records)[0]?.id).toBe('500');
});

it('groups records using local calendar days', () => {
  const now = new Date(2026, 6, 17, 12).getTime();
  expect(
    groupClipboardRecords(records, now).map((group) => group.kind),
  ).toEqual(['today', 'yesterday', 'date']);
});
```

- [ ] **Step 2: Run the focused test and verify failure**

Run: `npx vitest run src/clipboard/clipboardLogic.test.ts`

Expected: FAIL because the module and exported functions do not exist.

- [ ] **Step 3: Add stable types and constants**

Define `HighlightColor`, `ClipboardRecord`, `ClipboardRecordInput`, and `ClipboardDateGroup`. Add `clipboardEnabled: boolean` to `ExtensionSettings`. Add five semantic palette entries, `CLIPBOARD_HISTORY_LIMIT = 500`, `CLIPBOARD_TEXT_LIMIT = 5000`, and `STORAGE_KEYS.clipboardHistory`; bump the storage schema version.

```ts
export type HighlightColor = 'yellow' | 'green' | 'blue' | 'pink' | 'purple';

export interface ClipboardRecord {
  id: string;
  text: string;
  color: HighlightColor;
  pageTitle: string;
  url: string;
  createdAt: number;
}
```

- [ ] **Step 4: Implement pure record logic**

Export `createClipboardRecord`, `isClipboardRecord`, `normalizeClipboardRecords`, and `groupClipboardRecords`. Use `crypto.randomUUID()`, trim selected text and page titles, accept only HTTP(S) URLs, map records to local calendar-day keys, sort newest first, and return immutable arrays.

- [ ] **Step 5: Run domain tests**

Run: `npx vitest run src/clipboard/clipboardLogic.test.ts`

Expected: PASS.

- [ ] **Step 6: Commit the domain model**

Run: `git add src/clipboard/clipboardLogic.ts src/clipboard/clipboardLogic.test.ts src/types/index.ts src/constants/index.ts && git commit -m "feat: add clipboard history domain model"`

### Task 2: Local History Service

**Files:**

- Create: `src/services/clipboardService.ts`
- Create: `src/services/clipboardService.test.ts`

- [ ] **Step 1: Write failing persistence and navigation tests**

Stub `chrome.storage.local`, `chrome.tabs.query`, `chrome.tabs.update`, `chrome.windows.update`, and `chrome.tabs.create`. Verify add/prune, delete, restore without duplication, exact URL focus, and missing URL creation.

```ts
it('focuses an existing exact URL before creating a tab', async () => {
  query.mockResolvedValue([{ id: 8, windowId: 2, url: SOURCE_URL }]);
  await openClipboardSource(SOURCE_URL);
  expect(updateTab).toHaveBeenCalledWith(8, { active: true });
  expect(updateWindow).toHaveBeenCalledWith(2, { focused: true });
  expect(createTab).not.toHaveBeenCalled();
});
```

- [ ] **Step 2: Run the focused test and verify failure**

Run: `npx vitest run src/services/clipboardService.test.ts`

Expected: FAIL because `clipboardService.ts` does not exist.

- [ ] **Step 3: Implement history reads and mutations**

Implement `getClipboardHistory`, `addClipboardRecord`, `deleteClipboardRecord`, and `restoreClipboardRecord`. Every read normalizes corrupt data. Every write stores a newest-first array under `STORAGE_KEYS.clipboardHistory` and wraps Chrome failures with existing `normalizeError` codes.

- [ ] **Step 4: Implement source navigation**

Implement `openClipboardSource(url)` using an exact comparison after `chrome.tabs.query({ url })`. Focus an existing tab and its window when IDs exist; otherwise call `chrome.tabs.create({ url })`.

- [ ] **Step 5: Run service tests**

Run: `npx vitest run src/services/clipboardService.test.ts`

Expected: PASS.

- [ ] **Step 6: Commit the local history service**

Run: `git add src/services/clipboardService.ts src/services/clipboardService.test.ts && git commit -m "feat: add local clipboard history service"`

### Task 3: Background Message Boundary

**Files:**

- Modify: `src/types/index.ts`
- Modify: `src/background/index.ts`
- Modify: `src/popup/runtimeClient.ts`
- Test: `src/services/clipboardService.test.ts`

- [ ] **Step 1: Add failing request-handler tests**

Extract or directly test `handleExtensionRequest` with `ADD_CLIPBOARD_RECORD`, `GET_CLIPBOARD_HISTORY`, `DELETE_CLIPBOARD_RECORD`, `RESTORE_CLIPBOARD_RECORD`, and `OPEN_CLIPBOARD_SOURCE`. Verify invalid IDs, colors, text, and non-HTTP URLs return `{ ok: false }`.

- [ ] **Step 2: Run the focused test and verify failure**

Run: `npx vitest run src/services/clipboardService.test.ts`

Expected: FAIL because the request variants are not routed.

- [ ] **Step 3: Extend typed requests and runtime client**

Add exact discriminated-union members and client functions:

```ts
| { type: 'ADD_CLIPBOARD_RECORD'; record: ClipboardRecordInput }
| { type: 'GET_CLIPBOARD_HISTORY' }
| { type: 'DELETE_CLIPBOARD_RECORD'; id: string }
| { type: 'RESTORE_CLIPBOARD_RECORD'; record: ClipboardRecord }
| { type: 'OPEN_CLIPBOARD_SOURCE'; url: string };
```

- [ ] **Step 4: Route validated requests through one mutation queue**

Extend `isExtensionRequest`, add a `clipboardMutationQueue`, and route add/delete/restore through the queue so concurrent content-script messages cannot lose updates. Reads wait for the current queue before returning.

- [ ] **Step 5: Run service and existing background-adjacent tests**

Run: `npx vitest run src/services/clipboardService.test.ts`

Expected: PASS.

- [ ] **Step 6: Commit the message boundary**

Run: `git add src/types/index.ts src/background/index.ts src/popup/runtimeClient.ts src/services/clipboardService.test.ts && git commit -m "feat: route clipboard extension messages"`

### Task 4: Web Selection Content Script

**Files:**

- Create: `src/clipboard/content.ts`
- Create: `src/clipboard/content.test.ts`
- Modify: `public/manifest.json`

- [ ] **Step 1: Write failing selection eligibility tests**

Export small pure helpers for `isEditableTarget`, `normalizeSelectedText`, and `clampPalettePosition`. Test inputs, textareas, nested contenteditable elements, whitespace-only selections, text length, and viewport edges.

- [ ] **Step 2: Run the focused test and verify failure**

Run: `npx vitest run src/clipboard/content.test.ts`

Expected: FAIL because the content module does not exist.

- [ ] **Step 3: Register the content script**

Add `clipboardWrite` permission and a content script entry matching `http://*/*` and `https://*/*`, loading at `document_idle`.

- [ ] **Step 4: Implement isolated palette lifecycle**

Create one fixed-position host with a shadow root. On valid `mouseup`, clone the active range, render five labeled color buttons, clamp to the viewport, focus the first button, support arrow keys and `Escape`, and dismiss on outside pointer, scroll, or resize. Read the initial switch from storage and subscribe to `chrome.storage.onChanged`.

- [ ] **Step 5: Complete highlight-copy-save flow**

On a color click, apply a safe range highlight for the current document, call `navigator.clipboard.writeText`, send `ADD_CLIPBOARD_RECORD`, show a check state, then dismiss. If wrapping a complex range throws, use `CSS.highlights` when available or continue copy/save with a precise partial-failure notice.

- [ ] **Step 6: Run content tests and build**

Run: `npx vitest run src/clipboard/content.test.ts && npm run build`

Expected: tests PASS and CRXJS emits the content script without manifest errors.

- [ ] **Step 7: Commit the web interaction**

Run: `git add public/manifest.json src/clipboard/content.ts src/clipboard/content.test.ts && git commit -m "feat: add selection highlighter content script"`

### Task 5: Popup State, History, Delete Undo

**Files:**

- Create: `src/popup/clipboardStore.ts`
- Create: `src/popup/ClipboardHistory.tsx`
- Create: `src/popup/clipboardHistoryLogic.test.ts`
- Modify: `src/popup/types.ts`
- Modify: `src/popup/store.ts`
- Modify: `src/hooks/usePopupController.ts`
- Modify: `src/popup/App.tsx`
- Modify: `src/components/Toast.tsx`

- [ ] **Step 1: Write failing popup logic tests**

Test recent-history slicing, full date groups, deletion state, and undo restoration. Keep time-sensitive grouping behind the pure helper from Task 1.

- [ ] **Step 2: Run the focused test and verify failure**

Run: `npx vitest run src/popup/clipboardHistoryLogic.test.ts`

Expected: FAIL because popup clipboard state and selectors do not exist.

- [ ] **Step 3: Extend popup settings and state**

Add `clipboardEnabled` to `PopupSettings` and defaults. Create state for `records`, `clipboardView: 'overview' | 'history'`, `isClipboardLoading`, and `pendingUndo`. Expose focused setters rather than coupling clipboard mutations to tab grouping state.

- [ ] **Step 4: Add controller actions**

Load history when the popup initializes, refresh after mutations, optimistically delete, restore on failure, expose `undoDelete`, and call the source navigation request. Turning the switch off hides history without clearing it; turning it back on refreshes history.

- [ ] **Step 5: Extend Toast with an optional action**

Add `actionLabel?: string` and `onAction?: () => void`. Render a real button after the message and preserve the existing `role` behavior.

- [ ] **Step 6: Build history components**

Render three recent records below the enabled switch. `View all` swaps the popup body to a header with a Lucide back icon, count, scrollable groups, source buttons, delete buttons, and empty/loading states. Stop delete event propagation and retain scroll position when state updates.

- [ ] **Step 7: Run popup tests**

Run: `npx vitest run src/popup/clipboardHistoryLogic.test.ts src/hooks/useTheme.test.ts`

Expected: PASS.

- [ ] **Step 8: Commit the popup workflow**

Run: `git add src/popup/clipboardStore.ts src/popup/ClipboardHistory.tsx src/popup/clipboardHistoryLogic.test.ts src/popup/types.ts src/popup/store.ts src/hooks/usePopupController.ts src/popup/App.tsx src/components/Toast.tsx && git commit -m "feat: add clipboard history popup workflow"`

### Task 6: Visual Polish And Localization

**Files:**

- Modify: `src/popup/popup.css`
- Modify: `src/i18n/index.ts`
- Modify: `src/i18n/index.test.ts`

- [ ] **Step 1: Add failing i18n coverage**

Update the i18n shape test to require every new clipboard string in both languages, including labels for colors, recent history, date groups, empty state, delete, undo, navigation, and error feedback.

- [ ] **Step 2: Run i18n tests and verify failure**

Run: `npx vitest run src/i18n/index.test.ts`

Expected: FAIL until both dictionaries are complete.

- [ ] **Step 3: Add English and Simplified Chinese copy**

Use compact operational labels that fit the 380px popup. Date formatting uses `Intl.DateTimeFormat` with the active app language; no hard-coded locale-specific punctuation appears in components.

- [ ] **Step 4: Polish popup history styles**

Use existing theme variables, 3px color rails, 5-7px radii, fixed icon-button dimensions, line clamping for selected text, clear hover/focus states, and an independently scrolling full-history region. Keep the original popup width and prevent nested cards.

- [ ] **Step 5: Verify formatting and focused tests**

Run: `npm run format && npx vitest run src/i18n/index.test.ts src/popup/clipboardHistoryLogic.test.ts`

Expected: formatter completes and tests PASS.

- [ ] **Step 6: Commit visual and language polish**

Run: `git add src/popup/popup.css src/i18n/index.ts src/i18n/index.test.ts && git commit -m "style: polish clipboard history interface"`

### Task 7: Documentation, Regression Checks, And Manual Build QA

**Files:**

- Modify: `README.md`
- Modify: `docs/qa.md`

- [ ] **Step 1: Document feature and privacy behavior**

Add selection clipboard to the bilingual feature list. State that selected text, source titles, URLs, colors, and timestamps remain in `chrome.storage.local`, while the enable switch uses sync settings. Document the new clipboard permission and HTTP(S) content-script scope.

- [ ] **Step 2: Add manual acceptance cases**

Add cases for enable/disable without reload, five colors, clipboard contents, no highlight restoration after reload, editable-field exclusion, 500-item pruning, date grouping, delete/undo, exact URL focus, missing URL creation, dark/light themes, both languages, keyboard palette navigation, and restricted pages.

- [ ] **Step 3: Run the complete quality suite**

Run: `npm run typecheck && npm run lint && npm test && npm run format:check && npm run build`

Expected: every command exits 0 and the production build contains the registered content script.

- [ ] **Step 4: Inspect the final diff**

Run: `git diff --check && git status --short`

Expected: no whitespace errors; only the planned source, test, manifest, and documentation files are changed.

- [ ] **Step 5: Perform Chrome smoke QA**

Load `dist` through `chrome://extensions`, open an ordinary HTTPS article, select text, choose each color, verify the system clipboard and popup history, toggle the feature off/on, delete and undo, and verify existing/missing source navigation behavior.

- [ ] **Step 6: Commit documentation and QA updates**

Run: `git add README.md docs/qa.md docs/superpowers/plans/2026-07-17-selection-clipboard.md && git commit -m "docs: document selection clipboard workflow"`
