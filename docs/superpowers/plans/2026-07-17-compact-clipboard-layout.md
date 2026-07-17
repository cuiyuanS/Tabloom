# Compact Clipboard Layout Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Refine the popup into an enabled-gated Workspace/Clipboard segmented layout without changing clipboard data or background behavior.

**Architecture:** Add a `panelView` field to the existing clipboard Zustand store. The popup renders a native segmented control from that state, forces Workspace when the setting is disabled, and moves low-frequency preferences behind a local disclosure. Existing ClipboardHistory remains the data renderer with compact styling and a count badge.

**Tech Stack:** React 18, TypeScript, Zustand, Lucide React, existing popup CSS and i18n.

---

## File Map

- Modify `src/popup/clipboardStore.ts`: add `panelView` state and setter.
- Modify `src/hooks/usePopupController.ts`: force Workspace on disable and expose panel view actions.
- Modify `src/popup/App.tsx`: render the gated segmented control, compact Workspace surface, and preferences disclosure.
- Modify `src/popup/ClipboardHistory.tsx`: render Clipboard as a focused view without repeating the switch; expose count badge data.
- Modify `src/popup/popup.css`: style segmented navigation, disclosure, compact empty states, and count badge.
- Modify `src/i18n/index.ts`: add Workspace/Clipboard/disclosure copy.
- Modify `src/popup/clipboardHistoryLogic.test.ts`: test panel gating and count behavior.
- Modify `src/i18n/index.test.ts`: test the new copy in both languages.

### Task 1: Panel State And Gating

**Files:** `src/popup/clipboardStore.ts`, `src/hooks/usePopupController.ts`, `src/popup/clipboardHistoryLogic.test.ts`

- [ ] Write a failing test for `getVisiblePanelTabs(enabled)` returning `['workspace']` when disabled and `['workspace', 'clipboard']` when enabled, plus `getClipboardCountLabelVisible(count)` returning false for zero.
- [ ] Run `npx vitest run src/popup/clipboardHistoryLogic.test.ts` and confirm the new exports are missing.
- [ ] Add `PanelView = 'workspace' | 'clipboard'` and `panelView`/`setPanelView` to the clipboard store; add pure helpers for visible tabs and count badge visibility.
- [ ] Update the controller so a successful `clipboardEnabled=false` update calls `setPanelView('workspace')`; expose `panelView` and `setPanelView` to `App`.
- [ ] Run the focused test and `npm run typecheck`; expect PASS.
- [ ] Commit with `git add src/popup/clipboardStore.ts src/hooks/usePopupController.ts src/popup/clipboardHistoryLogic.ts src/popup/clipboardHistoryLogic.test.ts && git commit -m "feat: gate clipboard panel by setting"`.

### Task 2: Workspace And Clipboard Views

**Files:** `src/popup/App.tsx`, `src/popup/ClipboardHistory.tsx`

- [ ] Add a native button-based segmented control after the stats band. Render Workspace always and Clipboard only when `settings.clipboardEnabled`; selected state follows `panelView`.
- [ ] Make disabling the switch immediately render Workspace and omit all ClipboardHistory markup. Enabling keeps Workspace selected until the user chooses Clipboard.
- [ ] Keep Group Tabs as the sole primary action in Workspace. Put the switch first in a compact preferences block and move the other four settings under a local `More preferences` disclosure, collapsed on each popup open.
- [ ] Render `ClipboardHistory` only when `panelView === 'clipboard'`; remove the duplicate switch and back-header assumptions from its focused view. Keep date groups, source actions, delete, undo, and scroll behavior unchanged.
- [ ] Run `npm run typecheck` and the focused popup tests; expect PASS.
- [ ] Commit with `git add src/popup/App.tsx src/popup/ClipboardHistory.tsx && git commit -m "feat: add focused workspace clipboard views"`.

### Task 3: Visual Polish And Copy

**Files:** `src/popup/popup.css`, `src/i18n/index.ts`, `src/i18n/index.test.ts`

- [ ] Add `workspaceTab`, `clipboardTab`, `morePreferences`, `lessPreferences`, and `clipboardCount` strings in English and Simplified Chinese, with a count function that fits the compact header.
- [ ] Add styles for the segmented control, active/inactive states, focus rings, disclosure row, compact one-line empty state, count badge, and reduced-motion transitions. Keep the existing theme variables and fixed popup width.
- [ ] Ensure the Clipboard view does not create nested cards, text fits by line clamp, and the scroll region stays independently bounded.
- [ ] Add bilingual i18n assertions and run `npx vitest run src/i18n/index.test.ts src/popup/clipboardHistoryLogic.test.ts`.
- [ ] Run `npx prettier --write` on changed files, then `npm run lint`; expect PASS.
- [ ] Commit with `git add src/popup/popup.css src/i18n/index.ts src/i18n/index.test.ts && git commit -m "style: compact workspace clipboard navigation"`.

### Task 4: Regression And Build QA

**Files:** `README.md`, `docs/qa.md` only if behavior wording needs updating.

- [ ] Add manual QA cases for disabled gating, enabled tab appearance, disclosure default state, count badge, keyboard navigation, and compact empty state.
- [ ] Run `npm run typecheck && npm run lint && npm test && npm run format:check && npm run build && git diff --check`.
- [ ] Confirm the production manifest and existing content script assets are unchanged except for the popup bundle.
- [ ] Confirm `git status --short` contains only planned files, then commit docs with `git add README.md docs/qa.md && git commit -m "docs: add compact clipboard panel QA"` when documentation changed.
