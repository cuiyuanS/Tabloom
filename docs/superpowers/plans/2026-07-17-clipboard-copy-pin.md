# Clipboard Copy And Pin Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add one-click recopy and a five-item pinned section to popup and new-tab clipboard history.

**Architecture:** Store `isPinned` with each local record. The service worker serializes pin mutations and enforces the five-item cap; UI components only render actions and call typed runtime helpers.

**Tech Stack:** React, TypeScript, Chrome MV3 messaging/storage, Zustand, Vitest, Lucide React.

---

### Task 1: Record And Service Contracts

- [ ] Add `isPinned` to `ClipboardRecord`, default it during record creation and legacy normalization, and add `MAX_PINNED_CLIPBOARD_RECORDS = 5`.
- [ ] Add `toggleClipboardPin` to the local service; pin the requested record, unpin the oldest pinned record when needed, and preserve newest-first ordering.
- [ ] Add `TOGGLE_CLIPBOARD_PIN` request validation/routing and a typed runtime client helper.
- [ ] Add tests for legacy false defaults, pin/unpin, and automatic eviction of the oldest sixth pin.
- [ ] Run focused tests and typecheck; commit the service contract.

### Task 2: Recopy Action

- [ ] Add a shared extension-page `copyClipboardText` helper using `navigator.clipboard.writeText` and a concise error path.
- [ ] Add popup controller and new-tab callbacks that copy without opening URLs and show localized feedback.
- [ ] Add copy action buttons to both history card renderers with accessible titles and Lucide Copy icons.
- [ ] Add bilingual copy for copy, pin, unpin, pinned heading, and feedback.
- [ ] Run lint, tests, and build; commit the UI action.

### Task 3: Pinned Sections And Verification

- [ ] Render pinned records before date groups in popup and new-tab panels; hide the section when empty.
- [ ] Update deletion/undo flows to preserve `isPinned`.
- [ ] Add manual QA for five-pin eviction, recopy without navigation, dark/light themes, and both history surfaces.
- [ ] Run `npm run typecheck && npm run lint && npm test && npm run format:check && npm run build && git diff --check`.
- [ ] Commit docs and final implementation.
