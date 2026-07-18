# Clipboard Notes, Source Copy, And Export Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add source-aware copying, private record notes, Markdown/JSON export, and a security-focused regression review to the local clipboard workflow.

**Architecture:** Extend normalized clipboard records with an optional note and update notes only through the service worker's serialized mutation queue. Keep formatting/export logic in a pure clipboard utility module, then connect the same callbacks to popup and new-tab history surfaces. Use browser-native Blob downloads without new permissions or dependencies.

**Tech Stack:** TypeScript, React, Zustand, Manifest V3 messaging, Chrome local storage, Lucide icons, Vitest.

---

### Task 1: Note Data Contract And Serialized Mutation

**Files:**

- Modify: `src/constants/index.ts`
- Modify: `src/types/index.ts`
- Modify: `src/clipboard/clipboardLogic.ts`
- Modify: `src/services/clipboardService.ts`
- Modify: `src/background/requestHandler.ts`
- Modify: `src/popup/runtimeClient.ts`
- Test: `src/clipboard/clipboardLogic.test.ts`
- Test: `src/services/clipboardService.test.ts`
- Test: `src/background/requestHandler.test.ts`

- [ ] **Step 1: Write failing normalization and service tests**

Test that a trimmed note is preserved, whitespace-only notes are removed, notes above `CLIPBOARD_NOTE_LIMIT = 2000` are rejected, and `updateClipboardNote(id, note)` returns the updated newest-first history without changing highlight anchors.

- [ ] **Step 2: Run focused tests and verify failure**

Run: `npx vitest run src/clipboard/clipboardLogic.test.ts src/services/clipboardService.test.ts src/background/requestHandler.test.ts`

Expected: failures because `note`, `CLIPBOARD_NOTE_LIMIT`, and `UPDATE_CLIPBOARD_NOTE` do not exist.

- [ ] **Step 3: Implement the contract and mutation**

Add `note?: string` to `ClipboardRecord`, normalize with `note.trim()`, and reject oversized values. Add request:

```ts
{
  type: 'UPDATE_CLIPBOARD_NOTE';
  id: string;
  note: string;
}
```

Implement `updateClipboardNote` in the service, validate identifiers and note size, route it through `enqueueClipboardMutation`, and expose `updateClipboardHistoryNote` in the runtime client.

- [ ] **Step 4: Run focused tests and typecheck**

Run: `npx vitest run src/clipboard/clipboardLogic.test.ts src/services/clipboardService.test.ts src/background/requestHandler.test.ts && npm run typecheck`

Expected: all focused tests pass and TypeScript succeeds.

- [ ] **Step 5: Commit**

Run: `git add src/constants/index.ts src/types/index.ts src/clipboard/clipboardLogic.ts src/services/clipboardService.ts src/background/requestHandler.ts src/popup/runtimeClient.ts src/clipboard/clipboardLogic.test.ts src/services/clipboardService.test.ts src/background/requestHandler.test.ts && git commit -m "feat: persist clipboard record notes"`

### Task 2: Source Copy And Export Utilities

**Files:**

- Create: `src/clipboard/clipboardActions.ts`
- Create: `src/clipboard/clipboardActions.test.ts`

- [ ] **Step 1: Write failing formatter tests**

Cover `formatClipboardRecordWithSource(record, language)`, `serializeClipboardMarkdown(records, language, exportedAt)`, `serializeClipboardJson(records, exportedAt)`, `sortClipboardRecordsForExport(records)`, and `createClipboardExportFilename(format, date)`. Assert pinned-first ordering, Markdown escaping, optional-note rendering, complete JSON anchors, and stable date filenames.

- [ ] **Step 2: Run tests and verify failure**

Run: `npx vitest run src/clipboard/clipboardActions.test.ts`

Expected: module-load failure because the utility file does not exist.

- [ ] **Step 3: Implement pure utilities**

Use the source-copy shape:

```text
<selection>

Source: <page title or hostname>
<validated URL>
```

Markdown must escape heading/list/control characters and wrap source URLs in angle brackets. JSON output must be `{ version: 1, exportedAt: ISO string, records }` with two-space indentation.

- [ ] **Step 4: Run focused tests**

Run: `npx vitest run src/clipboard/clipboardActions.test.ts`

Expected: all action tests pass.

- [ ] **Step 5: Commit**

Run: `git add src/clipboard/clipboardActions.ts src/clipboard/clipboardActions.test.ts && git commit -m "feat: format clipboard source copies and exports"`

### Task 3: Shared Download Helper And Localized Copy

**Files:**

- Create: `src/clipboard/downloadClipboardExport.ts`
- Modify: `src/i18n/index.ts`
- Modify: `src/hooks/usePopupController.ts`
- Modify: `src/newtab/App.tsx`
- Test: `src/i18n/index.test.ts`

- [ ] **Step 1: Add failing localization assertions**

Assert English and Chinese clipboard messages provide source-copy, note editor, Markdown/JSON export, success, and failure labels.

- [ ] **Step 2: Run i18n tests and verify failure**

Run: `npx vitest run src/i18n/index.test.ts`

Expected: missing message fields.

- [ ] **Step 3: Implement language strings and action callbacks**

Add localized strings, a `downloadClipboardExport(records, format, language)` helper that creates/revokes one Blob URL in `finally`, popup/new-tab callbacks for plain copy, source copy, note update, and export, plus success/error feedback. Note writes update local state from the returned service-worker history.

- [ ] **Step 4: Run i18n tests and typecheck**

Run: `npx vitest run src/i18n/index.test.ts && npm run typecheck`

Expected: i18n tests and TypeScript pass.

- [ ] **Step 5: Commit**

Run: `git add src/clipboard/downloadClipboardExport.ts src/i18n/index.ts src/i18n/index.test.ts src/hooks/usePopupController.ts src/newtab/App.tsx && git commit -m "feat: wire clipboard note and export actions"`

### Task 4: Popup History Interface

**Files:**

- Modify: `src/popup/App.tsx`
- Modify: `src/popup/ClipboardHistory.tsx`
- Modify: `src/popup/popup.css`

- [ ] **Step 1: Extend component contracts**

Add `onCopyWithSource`, `onSaveNote`, and `onExport` props. Keep note editor state local to each history surface and pass every callback through pinned/date groups.

- [ ] **Step 2: Implement compact controls**

Use `Link2` for source copy, `MessageSquareText` for notes, and `Download` for export. The header download button opens a two-item Markdown/JSON menu. The inline note editor uses a textarea, `2000` character limit/counter, Save, Cancel, and Clear.

- [ ] **Step 3: Style stable responsive states**

Prevent card text/actions from overlapping, keep icon buttons at fixed dimensions, render the editor as an unframed extension of the record, and add visible focus states.

- [ ] **Step 4: Verify popup compile and lint**

Run: `npm run typecheck && npm run lint`

Expected: both pass without warnings.

- [ ] **Step 5: Commit**

Run: `git add src/popup/App.tsx src/popup/ClipboardHistory.tsx src/popup/popup.css && git commit -m "feat: add popup clipboard notes and export"`

### Task 5: New-Tab Clipboard Interface

**Files:**

- Modify: `src/newtab/App.tsx`
- Modify: `src/newtab/ClipboardPanel.tsx`
- Modify: `src/newtab/newtab.css`

- [ ] **Step 1: Extend panel callbacks**

Add `onCopyWithSource`, `onSaveNote`, and `onExport` to `ClipboardPanel` and date groups.

- [ ] **Step 2: Implement note and export UI**

Match popup icons and labels. Show saved note text below the selection, toggle an inline editor from the note icon, and add a compact export menu in the panel header.

- [ ] **Step 3: Verify desktop and narrow layouts**

Ensure action buttons do not shrink the text column, long notes wrap, the editor remains inside the side panel, and the export menu stays within the viewport.

- [ ] **Step 4: Run typecheck, lint, and format**

Run: `npm run typecheck && npm run lint && npm run format:check`

Expected: all commands pass.

- [ ] **Step 5: Commit**

Run: `git add src/newtab/App.tsx src/newtab/ClipboardPanel.tsx src/newtab/newtab.css && git commit -m "feat: add homepage clipboard notes and export"`

### Task 6: Security Review, Documentation, And Full Verification

**Files:**

- Modify: `README.md`
- Modify: `docs/qa.md`

- [ ] **Step 1: Audit clipboard boundaries**

Review all clipboard request validators, storage normalizers, URL parsing, React rendering, note size enforcement, Markdown escaping, JSON serialization, Blob URL cleanup, mutation queue use, permissions, and CSP. Fix concrete findings with focused regression tests before continuing.

- [ ] **Step 2: Document new local-only behavior**

Update Chinese/English features and privacy text. Add QA cases for source copy, note create/edit/clear, Markdown export, JSON export, old records, oversized notes, malicious Markdown text, and concurrent pin/note operations.

- [ ] **Step 3: Run the full automated suite**

Run: `npm test -- --run && npm run typecheck && npm run lint && npm run format:check && npm run build && git diff --check`

Expected: all commands succeed with no warnings or whitespace errors.

- [ ] **Step 4: Run real Chrome smoke tests**

Reload `dist`, create a record, copy it with source, save/edit/clear a note, export Markdown and JSON, inspect downloaded content, switch Chinese/English, and confirm persistent page highlighting still restores after note updates.

- [ ] **Step 5: Commit**

Run: `git add README.md docs/qa.md && git commit -m "docs: document clipboard notes and exports"`
