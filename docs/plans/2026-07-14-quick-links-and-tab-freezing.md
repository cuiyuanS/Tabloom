# Quick Links and Tab Freezing Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Add customizable home-page quick links and automatic inactive-tab freezing with synchronized preference controls.

**Architecture:** Store quick links and the freeze toggle in `ExtensionSettings`; keep per-tab activity timestamps in `chrome.storage.session`. Render quick links as an unframed launch strip above the domain workspace, with an inline management dialog. Use a background alarm and `chrome.tabs.discard()` for best-effort memory release while excluding active, pinned, audible, internal, and non-discardable tabs.

**Tech Stack:** Chrome Manifest V3 tabs/alarms/storage APIs, React, TypeScript strict mode, Vitest, CRXJS/Vite, CSS.

---

### Task 1: Settings and quick-link model

**Files:**

- Modify: `src/types/index.ts`
- Modify: `src/constants/index.ts`
- Modify: `src/services/storageService.ts`
- Create: `src/newtab/quickLinkLogic.ts`
- Test: `src/newtab/quickLinkLogic.test.ts`

1. Add `QuickLink` and `autoFreezeTabs` settings fields with Google/Baidu defaults.
2. Increment the storage schema and preserve safe array cloning.
3. Test and implement HTTP(S) URL normalization and duplicate detection.

### Task 2: Quick-launch home interface

**Files:**

- Modify: `src/newtab/types.ts`
- Modify: `src/services/newTabService.ts`
- Modify: `src/newtab/App.tsx`
- Modify: `src/newtab/newtab.css`
- Modify: `src/i18n/index.ts`

1. Include synchronized quick links in the new-tab snapshot.
2. Add service methods to open and persist quick links.
3. Render a compact launch strip above “Open tabs by domain”.
4. Add an accessible management dialog with add, delete, validation, and empty states.

### Task 3: Automatic tab freezing

**Files:**

- Create: `src/services/tabFreezeService.ts`
- Test: `src/services/tabFreezeService.test.ts`
- Modify: `src/background/index.ts`
- Modify: `public/manifest.json`

1. Test eligibility rules for inactive tabs.
2. Track activation timestamps in `chrome.storage.session`.
3. Register a five-minute alarm and discard tabs inactive for thirty minutes.
4. Skip active, pinned, audible, discarded, non-auto-discardable, internal, and extension tabs.

### Task 4: Preference controls and docs

**Files:**

- Modify: `src/popup/types.ts`
- Modify: `src/popup/store.ts`
- Modify: `src/popup/App.tsx`
- Modify: `src/i18n/index.ts`
- Modify: `README.md`
- Modify: `public/README.md`
- Modify: `docs/qa.md`

1. Add an Auto Freeze Tabs switch beside Automatic Grouping.
2. Document the thirty-minute threshold and best-effort page restoration behavior.
3. Add manual QA for quick links, exclusions, alarms, memory discard, and return navigation.

### Task 5: Verification

1. Run TypeScript, ESLint, Vitest, and Prettier checks sequentially.
2. Build the production extension.
3. Confirm `alarms` permission, quick-link bundle content, `options.html`, and no source maps.
