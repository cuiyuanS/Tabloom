# Domain Rules Options Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Add a bilingual Chrome options page for ignored domains, blocked domains, and custom domain-to-group-name rules.

**Architecture:** Keep `ExtensionSettings` and `chrome.storage.sync` as the single data contract. Add pure normalization helpers for safe domain input, then build a React options entry that edits local drafts and persists them through `storageService.updateSettings`. Expose the page through Manifest V3 `options_ui` and a popup settings button.

**Tech Stack:** React 18, TypeScript strict mode, Chrome Manifest V3, `chrome.storage.sync`, Vite/CRXJS, Lucide React, Vitest, CSS.

---

### Task 1: Domain rule normalization

**Files:**

- Create: `src/options/ruleLogic.ts`
- Test: `src/options/ruleLogic.test.ts`

1. Write failing tests for hostname/URL normalization, invalid input, duplicate domains, and custom rule cleanup.
2. Run `npx vitest run src/options/ruleLogic.test.ts` and confirm failure.
3. Implement pure normalization and duplicate helpers without Chrome APIs.
4. Rerun the focused tests and confirm they pass.

### Task 2: Bilingual options copy and Manifest entry

**Files:**

- Modify: `src/i18n/index.ts`
- Modify: `public/manifest.json`
- Create: `options.html`

1. Add typed English and Chinese options messages.
2. Register `options_ui` with `open_in_tab: true`.
3. Add the Vite HTML entry and confirm TypeScript accepts the new message shape.

### Task 3: Options interface

**Files:**

- Create: `src/options/main.tsx`
- Create: `src/options/App.tsx`
- Create: `src/options/options.css`

1. Load settings and show a stable loading/error state.
2. Implement ignored and blocked domain editors with add, duplicate validation, and delete actions.
3. Implement custom domain/group-name mapping rows.
4. Add dirty-state tracking, save/reset actions, and accessible feedback.
5. Match Tabloom's restrained teal/coral visual system across light, dark, desktop, and narrow layouts.

### Task 4: Popup entry and documentation

**Files:**

- Modify: `src/popup/App.tsx`
- Modify: `src/i18n/index.ts`
- Modify: `docs/qa.md`
- Modify: `README.md`
- Modify: `public/README.md`

1. Add an icon settings button that calls `chrome.runtime.openOptionsPage()`.
2. Document domain rules in both READMEs.
3. Add manual QA cases for persistence, matching, duplicates, and responsive layout.

### Task 5: Verification

1. Run `npm run typecheck`.
2. Run `npm run lint`.
3. Run `npm test`.
4. Run `npm run format:check`.
5. Run `npm run build` and confirm `dist/options.html` exists with no source maps.
