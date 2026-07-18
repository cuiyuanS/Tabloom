# Persistent Highlights Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Persist the exact-page location of each selected highlight and restore matching colors when the same full URL is opened again.

**Architecture:** Store a compact text-quote anchor with each clipboard record: an XPath to the nearest stable element, the normalized selected text, and prefix/suffix context. The content script will query local clipboard history on page load, resolve only records whose full URL exactly matches `location.href`, convert the quote back to a DOM Range, and reuse the existing highlighter. Records without anchors remain valid and are skipped during restore.

**Tech Stack:** TypeScript, Manifest V3 service worker messaging, Chrome storage, DOM Range/TreeWalker, Vitest.

---

### Task 1: Extend the clipboard record contract

**Files:**

- Modify: `src/types/index.ts`
- Modify: `src/clipboard/clipboardLogic.ts`
- Test: `src/clipboard/clipboardLogic.test.ts`

- [ ] **Step 1: Write the failing test**

Add a record fixture with a `highlightAnchor` containing `xpath`, `exact`, `prefix`, and `suffix`; assert `createClipboardRecord` preserves it and `normalizeClipboardRecords` preserves it for valid legacy-compatible records.

- [ ] **Step 2: Run the focused test to verify it fails**

Run: `npx vitest run src/clipboard/clipboardLogic.test.ts`

Expected: the new assertion fails because the input type and record creation currently discard the anchor.

- [ ] **Step 3: Write the minimal implementation**

Add:

```ts
export interface ClipboardHighlightAnchor {
  xpath: string;
  exact: string;
  prefix: string;
  suffix: string;
}
```

Add `highlightAnchor?: ClipboardHighlightAnchor` to `ClipboardRecordInput` and `ClipboardRecord`. Validate string fields and copy a valid anchor through `createClipboardRecord`; keep the property optional so old records remain readable.

- [ ] **Step 4: Run the focused test to verify it passes**

Run: `npx vitest run src/clipboard/clipboardLogic.test.ts`

Expected: all clipboard logic tests pass.

- [ ] **Step 5: Commit**

Run: `git add src/types/index.ts src/clipboard/clipboardLogic.ts src/clipboard/clipboardLogic.test.ts && git commit -m "feat: store persistent highlight anchors"`

### Task 2: Add deterministic DOM anchor creation and resolution

**Files:**

- Modify: `src/clipboard/contentLogic.ts`
- Test: `src/clipboard/contentLogic.test.ts`

- [ ] **Step 1: Write the failing tests**

Add tests for:

```ts
createHighlightAnchor(range, rootDocument);
```

asserting it emits an XPath and normalized exact text, and:

```ts
resolveHighlightAnchor(anchor, rootDocument);
```

asserting it returns a Range for the same text and returns `null` when the exact quote is absent. Use a small DOM fixture with repeated words so prefix/suffix context chooses the intended occurrence.

- [ ] **Step 2: Run the focused test to verify it fails**

Run: `npx vitest run src/clipboard/contentLogic.test.ts`

Expected: failures because the anchor helpers do not exist.

- [ ] **Step 3: Write the minimal implementation**

Implement:

```ts
export function createHighlightAnchor(
  range: Range,
  document: Document,
): ClipboardHighlightAnchor | null;
export function resolveHighlightAnchor(
  anchor: ClipboardHighlightAnchor,
  document: Document,
): Range | null;
```

Use the nearest non-body element as the XPath target, collect text nodes below it with `TreeWalker`, locate the selected range offsets in the concatenated text, and store up to 80 normalized characters of prefix and suffix. Resolution must use the XPath target first, search exact text within its current text-node stream, prefer candidates matching prefix/suffix, and build a Range spanning the matching text nodes. Ignore `data-tabloom-highlight` nodes while collecting restore candidates to avoid nesting restored marks.

- [ ] **Step 4: Run the focused test to verify it passes**

Run: `npx vitest run src/clipboard/contentLogic.test.ts`

Expected: all content logic tests pass, including repeated-text and missing-text cases.

- [ ] **Step 5: Commit**

Run: `git add src/clipboard/contentLogic.ts src/clipboard/contentLogic.test.ts && git commit -m "feat: resolve highlight anchors in the DOM"`

### Task 3: Persist the anchor when a user chooses a color

**Files:**

- Modify: `src/clipboard/content.ts`
- Test: `src/clipboard/contentLogic.test.ts` if additional pure helper coverage is needed

- [ ] **Step 1: Write the failing test**

Add a focused test for the selection payload builder asserting a selected Range produces a clipboard input containing `highlightAnchor` with the selected text and source URL.

- [ ] **Step 2: Run the focused test to verify it fails**

Run: `npx vitest run src/clipboard/contentLogic.test.ts`

Expected: the payload lacks `highlightAnchor`.

- [ ] **Step 3: Write the minimal implementation**

Before `highlightRange` mutates the DOM in `completeSelection`, create the anchor from the saved `activeRange` and pass it to `addClipboardHistoryRecord`. If anchor creation fails, still copy/highlight/save the record without an anchor so selection use is not blocked.

- [ ] **Step 4: Run the focused tests**

Run: `npx vitest run src/clipboard/contentLogic.test.ts src/clipboard/clipboardLogic.test.ts`

Expected: all tests pass.

- [ ] **Step 5: Commit**

Run: `git add src/clipboard/content.ts src/clipboard/contentLogic.test.ts && git commit -m "feat: persist selected highlight locations"`

### Task 4: Restore exact-URL highlights on page load

**Files:**

- Modify: `src/clipboard/content.ts`
- Modify: `src/clipboard/contentLogic.ts`
- Test: `src/clipboard/contentLogic.test.ts`

- [ ] **Step 1: Write the failing test**

Add a restore-selection test that filters records by exact `url`, resolves their anchors, and applies their stored colors; assert records from another URL are ignored and missing anchors do not throw.

- [ ] **Step 2: Run the focused test to verify it fails**

Run: `npx vitest run src/clipboard/contentLogic.test.ts`

Expected: no restore helper exists and the assertion fails.

- [ ] **Step 3: Write the minimal implementation**

Import `getClipboardHistory` into the content script. After settings resolve and only when `enabled` is true, load history, filter `record.url === location.href` and `record.highlightAnchor !== undefined`, sort oldest-first, cap at 50, resolve each anchor, and call `highlightRange` with the stored translucent color. Schedule restore after the current document is idle and swallow per-record failures. Keep the current selection listener unchanged for new highlights.

- [ ] **Step 4: Run focused and integration-oriented tests**

Run: `npx vitest run src/clipboard/contentLogic.test.ts src/clipboard/clipboardLogic.test.ts`

Expected: all tests pass.

- [ ] **Step 5: Commit**

Run: `git add src/clipboard/content.ts src/clipboard/contentLogic.ts src/clipboard/contentLogic.test.ts && git commit -m "feat: restore highlights on exact page URLs"`

### Task 5: Documentation and full verification

**Files:**

- Modify: `docs/qa.md`
- Modify: `README.md`

- [ ] **Step 1: Document the behavior**

Add Chinese and English notes that highlight locations are stored locally with exact-page URL anchors, old records without anchors are still readable, and dynamic page changes may prevent restoration without affecting clipboard history.

- [ ] **Step 2: Add manual QA cases**

Document these exact cases:

1. On the Baijiahao URL supplied by the user, select a sentence, choose a color, reload the page, and verify the same sentence is colored.
2. Repeat on the supplied CSDN URL.
3. Create two identical phrases at different positions and verify the prefix/suffix anchor restores the selected occurrence.
4. Change the URL query string and verify the highlight does not restore because matching is exact URL only.
5. Delete the clipboard record and verify the highlight is not restored after reopening.

- [ ] **Step 3: Run the complete verification suite**

Run: `npm test -- --run && npm run typecheck && npm run lint && npm run format:check && npm run build && git diff --check`

Expected: all tests pass, lint/typecheck/format/build succeed, and no whitespace errors are reported.

- [ ] **Step 4: Run real-browser validation**

Load the rebuilt `dist` extension in Chrome, open both supplied URLs, create a highlight, reload each page, and inspect that the matching text receives the stored translucent color. Record any page-specific restrictions such as iframe content or virtualized article text.

- [ ] **Step 5: Commit**

Run: `git add README.md docs/qa.md && git commit -m "docs: document persistent page highlights"`
