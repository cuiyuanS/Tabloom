# Chrome Web Store Release Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Publish an English Chrome Web Store presentation for Tabloom, generate three accurate 1280x800 product images, package version 0.1.2, and synchronize the private source and public build repositories.

**Architecture:** The private repository owns the listing copy, editable screenshot compositions, validation tooling, and production build. A deterministic release script validates real captured extension surfaces, composes final PNGs, verifies the package, and copies only approved artifacts into the public repository. The public repository remains a source-free installable extension with store assets and a release ZIP.

**Tech Stack:** React 18, TypeScript, Vite, Chrome Extension Manifest V3, Vitest, ESLint, Playwright/Chrome automation, Sharp, Git, GitHub CLI.

---

## File Map

- Create `docs/chrome-web-store/listing-en.md`: canonical English Web Store copy, privacy statement, single-purpose statement, and permission justifications.
- Create `docs/chrome-web-store/captures/`: real English extension screenshots used by the store compositions.
- Create `docs/chrome-web-store/compositions/01-command-center.html`: editable command-center promotion layout.
- Create `docs/chrome-web-store/compositions/02-tabs-and-highlights.html`: editable grouped-tabs and selection-palette layout.
- Create `docs/chrome-web-store/compositions/03-complete-workflow.html`: editable end-to-end workflow layout.
- Create `docs/chrome-web-store/assets/*.png`: final 1280x800 Chrome Web Store promotional images.
- Create `scripts/capture-store-screenshots.mjs`: launch the unpacked production extension, seed local fixtures, select English, and capture real UI.
- Create `scripts/render-store-assets.mjs`: render the three deterministic compositions and assert their dimensions.
- Create `scripts/validate-release.mjs`: validate manifest references, ZIP structure, public-repository boundaries, image metadata, and required store links.
- Modify `package.json`: expose repeatable store capture, render, and release-validation commands.
- Modify `README.md`: foreground Web Store installation and describe the current grouping, homepage, and local clipboard workflow.
- Replace `/Users/cui/work/Tabloom/README.md`: document the packaged-build repository, Web Store installation, current features, screenshots, privacy, and unpacked fallback.
- Replace `/Users/cui/work/Tabloom/{manifest.json,*.html,assets/,icons/,service-worker-loader.js,wechat.jpg,alipay.jpg}`: synchronize the verified `dist` output and remove stale hashed assets.
- Create `/Users/cui/work/Tabloom/store-assets/*.png`: publish the three final promotional images.
- Create `/Users/cui/work/Tabloom/release/tabloom-0.1.2-chrome-web-store.zip`: source-free installable package with `manifest.json` at its root.

### Task 1: Add Canonical Store Listing And Source README Copy

**Files:**

- Create: `docs/chrome-web-store/listing-en.md`
- Modify: `README.md`

- [ ] **Step 1: Write the English store listing**

Use the exact approved short description:

```text
Group tabs across windows, manage a focused new-tab workspace, and capture highlighted text in a private local clipboard.
```

The long description must use these sections and factual claims:

```markdown
## Organize Every Window

Group open tabs by website, jump to an existing tab across windows, find exact duplicates, close individual tabs or full groups, and optionally keep new tabs organized automatically.

## Make Every New Tab Useful

Use Tabloom's new-tab command center for grouped tabs, quick links, saved-for-later pages, clipboard history, and immediate settings access.

## Capture What Matters

Select text on an ordinary HTTP or HTTPS page, choose a highlighter color, and Tabloom copies and stores the selection locally. Re-copy, pin, annotate, export, return to the source URL, and attempt to restore the highlight when revisiting the exact page.
```

Add accurate limitations: data stays in Chrome storage; no author-operated backend; clipboard records are capped at 500; persistent highlights may fail after substantial DOM changes; restricted Chrome pages cannot receive content scripts.

- [ ] **Step 2: Add Web Store compliance details**

Document the single purpose as browser workspace organization plus locally captured reading context. Justify `alarms`, `clipboardWrite`, `scripting`, `storage`, `tabGroups`, `tabs`, and `http://*/*` / `https://*/*` using behavior visible in `public/manifest.json`.

- [ ] **Step 3: Update the private README**

Place this installation link before developer installation:

```markdown
[Install Tabloom from the Chrome Web Store](https://chromewebstore.google.com/detail/ljhcfhoahkhngdmgpgpldaacdgimifbh?utm_source=item-share-cb)
```

Update the opening English and Chinese summaries to mention cross-window grouping, the new-tab command center, and the local selection clipboard. Add links to `docs/chrome-web-store/listing-en.md` and `docs/chrome-web-store/assets/` for release maintainers.

- [ ] **Step 4: Check copy and formatting**

Run:

```bash
npx prettier --check README.md docs/chrome-web-store/listing-en.md
rg -n "chromewebstore.google.com/detail/ljhcfhoahkhngdmgpgpldaacdgimifbh" README.md docs/chrome-web-store/listing-en.md
```

Expected: Prettier reports both files formatted and both files contain the published store URL.

- [ ] **Step 5: Commit listing and README**

```bash
git add README.md docs/chrome-web-store/listing-en.md
git commit -m "docs: add Chrome Web Store listing"
```

### Task 2: Add Deterministic Store Screenshot Tooling

**Files:**

- Create: `scripts/capture-store-screenshots.mjs`
- Create: `scripts/render-store-assets.mjs`
- Modify: `package.json`

- [ ] **Step 1: Add script contract tests to the capture script**

The capture script must reject a missing `dist/manifest.json`, create `docs/chrome-web-store/captures`, launch a persistent Chromium context with `--disable-extensions-except=<dist>` and `--load-extension=<dist>`, resolve the extension ID from the service worker URL, and fail if the UI language cannot be set to `en`.

Use these stable output names:

```js
const outputs = {
  commandCenter: 'command-center.png',
  clipboardPanel: 'clipboard-panel.png',
  selectionPalette: 'selection-palette.png',
  completeWorkflow: 'complete-workflow.png',
};
```

- [ ] **Step 2: Seed realistic local fixtures**

Use public, non-sensitive fixture values only:

```js
const clipboardFixtures = [
  {
    text: 'A focused workspace makes it easier to return to what matters.',
    title: 'Designing a calmer browser workflow',
    url: 'https://example.com/reading/workflow',
    color: '#FFE27A',
    note: 'Use in the workspace notes.',
    pinned: true,
  },
  {
    text: 'Group related pages before the next research session.',
    title: 'Research checklist',
    url: 'https://example.com/reading/checklist',
    color: '#9AE6B4',
    note: '',
    pinned: false,
  },
];
```

Seed settings through the extension service worker so English and the selection clipboard are enabled. Open representative public tabs for design, development, documentation, and research domains so the real grouping UI is populated.

- [ ] **Step 3: Capture real extension surfaces**

Capture the new-tab UI at a stable desktop viewport, the visible clipboard panel, and a locally served fixture article after selecting text and opening the real Tabloom palette. Every capture must wait for fonts, animation settling, and visible product selectors before taking the PNG.

- [ ] **Step 4: Implement the composition renderer**

The renderer must invoke a browser at exactly `1280x800` for each HTML composition, wait until every referenced screenshot image is decoded, take a PNG, and verify with Sharp:

```js
const metadata = await sharp(outputPath).metadata();
if (metadata.width !== 1280 || metadata.height !== 800) {
  throw new Error(`${outputPath} must be 1280x800`);
}
```

- [ ] **Step 5: Add package scripts**

Add these keys without changing existing scripts:

```json
{
  "store:capture": "node scripts/capture-store-screenshots.mjs",
  "store:render": "node scripts/render-store-assets.mjs",
  "store:assets": "npm run store:capture && npm run store:render",
  "release:validate": "node scripts/validate-release.mjs"
}
```

- [ ] **Step 6: Verify script failure modes**

Run with `dist` temporarily absent or from a controlled invalid path and confirm the capture script exits nonzero with a clear missing-build message. Restore the build directory, run `npm run typecheck`, and confirm package JSON remains valid.

- [ ] **Step 7: Commit screenshot tooling**

```bash
git add package.json package-lock.json scripts/capture-store-screenshots.mjs scripts/render-store-assets.mjs
git commit -m "build: add store screenshot tooling"
```

### Task 3: Build The Three Approved Promotional Compositions

**Files:**

- Create: `docs/chrome-web-store/compositions/01-command-center.html`
- Create: `docs/chrome-web-store/compositions/02-tabs-and-highlights.html`
- Create: `docs/chrome-web-store/compositions/03-complete-workflow.html`
- Create: `docs/chrome-web-store/captures/*.png`
- Create: `docs/chrome-web-store/assets/01-command-center.png`
- Create: `docs/chrome-web-store/assets/02-tabs-and-highlights.png`
- Create: `docs/chrome-web-store/assets/03-complete-workflow.png`

- [ ] **Step 1: Create the command-center composition**

Use the exact copy:

```text
Turn tab overload into a clear workspace.
Group every window by site. Save and highlight what matters.
```

Use a restrained solid background, a compact Tabloom brand signal, and one dominant real new-tab screenshot. The screenshot must visibly include grouped websites, quick links, open-tab overview, and the right clipboard panel.

- [ ] **Step 2: Create the tabs-and-highlights composition**

Use the exact copy:

```text
Tabs organized. Ideas captured.
A calmer way to browse, group, highlight, and return.
```

Use the real grouped-tab workspace as the dominant visual and overlap the real selection palette capture at a readable scale. Do not invent browser controls or palette states.

- [ ] **Step 3: Create the complete-workflow composition**

Use the exact copy:

```text
Your browser, finally in order.
Group tabs. Capture highlights. Pick up where you left off.
```

Show the real new-tab workspace, saved-for-later queue, clipboard records, and highlighted result. Keep each surface identifiable and preserve clear spacing between the headline, supporting text, and UI.

- [ ] **Step 4: Generate real captures and final PNGs**

Run:

```bash
npm run build
npm run store:assets
```

Expected: four real capture PNGs and three final `1280x800` promotional PNGs are created without script errors.

- [ ] **Step 5: Perform visual QA**

Inspect all three PNGs at full size and Chrome Web Store thumbnail scale. Confirm English UI, exact copy, real product controls, readable selected text, nonblank surfaces, no clipped text, and no incoherent overlap. Re-render after correcting any defect.

- [ ] **Step 6: Commit store assets**

```bash
git add docs/chrome-web-store/captures docs/chrome-web-store/compositions docs/chrome-web-store/assets
git commit -m "docs: add Chrome Web Store visuals"
```

### Task 4: Add Release Boundary Validation

**Files:**

- Create: `scripts/validate-release.mjs`
- Modify: `package.json`

- [ ] **Step 1: Validate image metadata and required text sources**

For each final PNG, use Sharp to assert width `1280`, height `800`, and nonzero file size. Read each composition source and assert its exact approved headline and supporting copy are present.

- [ ] **Step 2: Validate manifest references**

Read `dist/manifest.json` as JSON. Recursively collect local paths from `action.default_popup`, `background.service_worker`, `chrome_url_overrides`, `content_scripts[].js`, `content_scripts[].css`, and `icons`; assert every path exists beneath `dist` and no path escapes the directory.

- [ ] **Step 3: Validate the ZIP boundary**

Run `unzip -Z1` and assert:

```text
manifest.json is present at root
no entry starts with dist/
no entry contains .git, src/, docs/, node_modules/, or .map
```

Also extract to a temporary directory, parse its manifest, and validate all referenced package assets again.

- [ ] **Step 4: Validate the public repository boundary**

Reject TypeScript/TSX files, source maps, `src`, `docs/superpowers`, `node_modules`, package credentials, or environment files under `/Users/cui/work/Tabloom`. Assert the Web Store URL and all three `store-assets/*.png` references exist in its README.

- [ ] **Step 5: Exercise validator failures**

Run the validator once against a temporary package missing `manifest.json` and confirm nonzero exit. Run it against the completed package and expect a success summary naming all three PNGs, manifest version `0.1.2`, and the public boundary check.

- [ ] **Step 6: Commit validation tooling**

```bash
git add package.json package-lock.json scripts/validate-release.mjs
git commit -m "build: validate release artifacts"
```

### Task 5: Run The Private Quality Gate And Build Release Artifacts

**Files:**

- Rebuild: `dist/`
- Create: `/Users/cui/work/Tabloom/release/tabloom-0.1.2-chrome-web-store.zip`

- [ ] **Step 1: Confirm repository and dependency state**

```bash
node --version
npm --version
git status --short
npm ci
```

Expected: Node satisfies `>=20`, the reviewed source changes are committed, and lockfile installation succeeds.

- [ ] **Step 2: Run all static and unit checks**

```bash
npm run format:check
npm run typecheck
npm run lint
npm test
```

Expected: every command exits zero and the full Vitest suite passes.

- [ ] **Step 3: Audit dependencies**

```bash
npm audit --omit=dev
npm audit
```

Expected: production audit has no known vulnerabilities. Any development-only finding must be investigated and reported before publication.

- [ ] **Step 4: Create a fresh production build**

```bash
rm -rf dist
npm run build
node -e 'const m=require("./dist/manifest.json"); if(m.version!=="0.1.2") process.exit(1); console.log(m.version)'
find dist -name '*.map' -print
```

Expected: version `0.1.2`; no source maps are printed.

- [ ] **Step 5: Create the release ZIP from dist contents**

```bash
mkdir -p /Users/cui/work/Tabloom/release
rm -f /Users/cui/work/Tabloom/release/tabloom-0.1.2-chrome-web-store.zip
(cd dist && zip -qr /Users/cui/work/Tabloom/release/tabloom-0.1.2-chrome-web-store.zip .)
unzip -Z1 /Users/cui/work/Tabloom/release/tabloom-0.1.2-chrome-web-store.zip | sed -n '1,40p'
```

Expected: `manifest.json` appears at archive root and no entry begins with `dist/`.

### Task 6: Synchronize And Document The Public Packaged Repository

**Files:**

- Replace: `/Users/cui/work/Tabloom/README.md`
- Replace: public extension build files from `dist/`
- Create: `/Users/cui/work/Tabloom/store-assets/*.png`
- Preserve: `/Users/cui/work/Tabloom/.git/`
- Preserve: `/Users/cui/work/Tabloom/release/tabloom-0.1.2-chrome-web-store.zip`

- [ ] **Step 1: Remove only stale public build files**

Delete the existing public `assets`, `icons`, HTML files, manifest, service worker loader, and bundled donation images. Do not modify `.git`, README, `store-assets`, or `release`.

- [ ] **Step 2: Copy the current production build**

Copy every file from `/Users/cui/work/Tabloom-source/dist/` to `/Users/cui/work/Tabloom/`. Compare file lists to ensure all manifest-referenced outputs are present and obsolete hashed assets are gone.

- [ ] **Step 3: Copy final promotional images**

Copy only these files into `/Users/cui/work/Tabloom/store-assets/`:

```text
01-command-center.png
02-tabs-and-highlights.png
03-complete-workflow.png
```

- [ ] **Step 4: Replace the public README**

Make Web Store installation the primary action:

```markdown
[Install Tabloom from the Chrome Web Store](https://chromewebstore.google.com/detail/ljhcfhoahkhngdmgpgpldaacdgimifbh?utm_source=item-share-cb)
```

State that this repository contains the packaged extension and not the private source. Include Chinese and English feature summaries, all three images, privacy details, release ZIP installation, and `Load unpacked` fallback instructions that select the repository root containing `manifest.json`.

- [ ] **Step 5: Validate the synchronized public repository**

```bash
npm run release:validate
git -C /Users/cui/work/Tabloom status --short
git -C /Users/cui/work/Tabloom diff --check
```

Expected: validation succeeds; only intended build, README, store asset, and ZIP changes appear; whitespace checks pass.

- [ ] **Step 6: Commit the public release**

```bash
git -C /Users/cui/work/Tabloom add -A
git -C /Users/cui/work/Tabloom diff --cached --stat
git -C /Users/cui/work/Tabloom commit -m "release: publish Tabloom 0.1.2"
```

### Task 7: Final Audit, Publish Both Repositories, And Create Release

**Files:**

- Verify: both repository worktrees and remotes
- Publish: `cuiyuanS/Tabloom-source` main
- Publish: `cuiyuanS/Tabloom` main
- Release: public `v0.1.2`

- [ ] **Step 1: Verify GitHub authentication and remotes**

```bash
gh --version
gh auth status
git -C /Users/cui/work/Tabloom-source remote -v
git -C /Users/cui/work/Tabloom remote -v
```

Expected: authenticated GitHub CLI; source points to `cuiyuanS/Tabloom-source`; public points to `cuiyuanS/Tabloom`.

- [ ] **Step 2: Review final commit scopes**

```bash
git -C /Users/cui/work/Tabloom-source log --oneline --decorate -8
git -C /Users/cui/work/Tabloom log --oneline --decorate -5
git -C /Users/cui/work/Tabloom-source status --short
git -C /Users/cui/work/Tabloom status --short
```

Expected: both worktrees are clean and commits contain only their approved repository boundary.

- [ ] **Step 3: Re-run release verification**

```bash
cd /Users/cui/work/Tabloom-source
npm run format:check
npm run typecheck
npm run lint
npm test
npm run build
npm run release:validate
shasum -a 256 /Users/cui/work/Tabloom/release/tabloom-0.1.2-chrome-web-store.zip
```

Expected: all checks pass; record the SHA-256 for the final report.

- [ ] **Step 4: Push the private source main branch**

```bash
git -C /Users/cui/work/Tabloom-source push origin main
```

Expected: non-force push succeeds to `cuiyuanS/Tabloom-source`.

- [ ] **Step 5: Push the public packaged main branch**

```bash
git -C /Users/cui/work/Tabloom push origin main
```

Expected: non-force push succeeds to `cuiyuanS/Tabloom`.

- [ ] **Step 6: Create or verify GitHub release v0.1.2**

```bash
gh release view v0.1.2 --repo cuiyuanS/Tabloom
```

If it does not exist, create it exactly once:

```bash
gh release create v0.1.2 \
  /Users/cui/work/Tabloom/release/tabloom-0.1.2-chrome-web-store.zip \
  --repo cuiyuanS/Tabloom \
  --title "Tabloom 0.1.2" \
  --notes "Cross-window tab grouping, a focused new-tab command center, and a private local selection clipboard with persistent highlights, notes, pinning, source-aware copying, and export."
```

Expected: release page exists and its downloadable ZIP matches the local release archive.

- [ ] **Step 7: Verify published state**

```bash
git -C /Users/cui/work/Tabloom-source status --short
git -C /Users/cui/work/Tabloom status --short
git -C /Users/cui/work/Tabloom-source rev-parse HEAD
git -C /Users/cui/work/Tabloom rev-parse HEAD
gh release view v0.1.2 --repo cuiyuanS/Tabloom --json url,tagName,assets
```

Expected: both worktrees are clean, both main branches are pushed, and release JSON lists `tabloom-0.1.2-chrome-web-store.zip`.
