# Tabloom Implementation Plan

> **For Codex:** Implement this plan task-by-task and verify each layer before delivery.

**Goal:** Build a production-ready Chrome Manifest V3 extension that groups tabs in the current window by registrable domain with stable titles, colors, and persisted settings.

**Architecture:** Use a Vite multi-entry build for a React popup and TypeScript service worker. Keep Chrome API access, storage, classification, and grouping in separate modules so future automatic grouping and AI classifiers can be added without changing the popup.

**Tech Stack:** React, TypeScript, Vite, Zustand, Tailwind CSS, tldts, Chrome Extensions API, Vitest, ESLint, Prettier.

---

### Task 1: Extension Foundation

**Files:**

- Create: `package.json`, Vite/TypeScript/Tailwind/ESLint/Prettier configuration
- Create: `public/manifest.json`, popup HTML, background entry

**Steps:**

1. Configure strict TypeScript and a multi-entry production build.
2. Add Manifest V3 permissions for tabs, tabGroups, and storage.
3. Add watch-mode development build and extension reload support.
4. Run dependency installation and type checking.

### Task 2: Domain and Settings Core

**Files:**

- Create: `src/types`, `src/constants`, `src/utils`, `src/services/storageService.ts`
- Test: utility and storage-adjacent pure logic tests

**Steps:**

1. Define tab, group, settings, result, and classifier types without `any`.
2. Parse eTLD+1 with `tldts` and handle Chrome/internal/invalid URLs.
3. Implement deterministic hashing and Chrome tab-group color selection.
4. Define defaults and versioned settings migration.

### Task 3: Chrome Services and Grouping Engine

**Files:**

- Create: `src/services/chromeService.ts`, `src/services/groupService.ts`
- Create: classifier implementation and background message handling

**Steps:**

1. Wrap callback/promise Chrome APIs behind typed async functions.
2. Scan the current window and normalize tabs.
3. Aggregate tabs by registrable domain and derive display names.
4. Create tab groups and apply stable title, color, and collapse state.
5. Return typed statistics and normalized errors to the popup.

### Task 4: Popup Experience

**Files:**

- Create: `src/popup`, reusable components, hooks, styles

**Steps:**

1. Load current-window statistics and persisted settings.
2. Build the compact popup UI with theme-aware styling.
3. Wire Group Tabs to the service worker with loading, success, and error feedback.
4. Persist Remember Colors, Collapse Groups, and reserved Auto Group New Tabs settings.
5. Ensure keyboard accessibility and reduced-motion support.

### Task 5: Verification and QA

**Files:**

- Create: `docs/qa.md`
- Test: pure domain, hash/color, classifier, and grouping behavior

**Steps:**

1. Run formatter check, ESLint, TypeScript, and Vitest.
2. Build the production extension and inspect the emitted manifest/assets.
3. Load or render the popup and inspect desktop popup dimensions visually.
4. Document Chrome developer-mode loading and manual acceptance cases.

### Task 6: New Tab Dashboard

**Files:**

- Create: `newtab.html`, `src/newtab`, `src/services/newTabService.ts`
- Modify: `public/manifest.json`, Vite/Tailwind entry configuration

**Steps:**

1. Override Chrome's new-tab page while keeping the toolbar popup.
2. Show all open tabs grouped by registrable domain across browser windows.
3. Add tab focus, single-tab close, group close, duplicate cleanup, and expandable groups.
4. Add a Saved for Later list persisted in `chrome.storage.sync`, including completion, archive, search, restore, and dismissal.
5. Handle localhost ports and duplicate new-tab dashboard pages explicitly.
6. Implement a distinct responsive light/dark UI with accessible icon controls and restrained motion.
7. Add unit coverage for new-tab grouping and run the full quality gate again.
