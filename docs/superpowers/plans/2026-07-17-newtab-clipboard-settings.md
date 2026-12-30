# New Tab Clipboard And Settings Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add full local clipboard history to the new-tab homepage and a direct settings icon with an Options-page clipboard switch.

**Architecture:** Reuse typed clipboard runtime APIs and storage; add a focused new-tab side-panel component. Extend the existing Options draft/save workflow with `clipboardEnabled`, without duplicating persistence or changing content-script behavior.

**Tech Stack:** React 18, TypeScript, Zustand-free local component state, Lucide React, existing CSS and i18n.

---

### Task 1: New-Tab Clipboard Data And Panel

**Files:**

- Create `src/newtab/ClipboardPanel.tsx`
- Modify `src/newtab/App.tsx`
- Modify `src/newtab/newtab.css`
- Modify `src/i18n/index.ts`

- [ ] Add new-tab copy for panel title, count, empty state, delete, undo, open source, and settings.
- [ ] Load `getClipboardHistory()` during new-tab initialization; keep loading and failure local to the clipboard panel so existing tab dashboard loading still works.
- [ ] Render `ClipboardPanel` above `SavedPanel` in a new `dashboard-side` stack only when `settings.clipboardEnabled` is true.
- [ ] Implement complete date-grouped history with source and delete actions using existing runtime client functions and the new-tab toast/undo flow.
- [ ] Add compact responsive CSS so the side panel scrolls independently and collapses below the workspace at narrow widths.
- [ ] Run typecheck and new-tab tests; commit `feat: show clipboard history on new tab`.

### Task 2: Homepage Settings Icon

**Files:**

- Modify `src/newtab/App.tsx`
- Modify `src/newtab/newtab.css`

- [ ] Add a Lucide `Settings2` icon button beside language/refresh controls with localized tooltip and `chrome.runtime.openOptionsPage()` handler.
- [ ] Add visible focus, hover, disabled, and dark-theme styles matching existing header icon buttons.
- [ ] Run typecheck and build; commit `feat: add new tab settings entry`.

### Task 3: Options Clipboard Switch

**Files:**

- Modify `src/options/App.tsx`
- Modify `src/options/options.css`
- Modify `src/i18n/index.ts`

- [ ] Add an Options section with a `SettingToggle` for `clipboardEnabled`, explaining that disabling hides homepage history and stops page selection capture.
- [ ] Include `clipboardEnabled` in the existing `updateSettings` save payload and dirty-state serialization.
- [ ] Add bilingual copy, section styling, and verify the existing theme/language behavior remains intact.
- [ ] Run typecheck, lint, and relevant tests; commit `feat: configure clipboard from options`.

### Task 4: Documentation And Full Verification

**Files:**

- Modify `README.md`
- Modify `docs/qa.md`

- [ ] Document the new-tab clipboard panel, settings icon, Options switch, and disabled behavior.
- [ ] Add manual QA for full history loading, delete/undo/source navigation, responsive layout, icon navigation, and Options persistence.
- [ ] Run `npm run typecheck && npm run lint && npm test && npm run format:check && npm run build && git diff --check`.
- [ ] Confirm the worktree is clean and commit documentation if changed.
