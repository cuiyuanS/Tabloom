# Chrome Web Store Release Design

## Objective

Publish the current Tabloom release as an accurate, English-language Chrome Web Store presentation and synchronize the packaged public repository with the private source repository.

The release must emphasize three connected product capabilities:

1. Cross-window tab grouping and cleanup.
2. The new-tab command center for tabs, quick links, saved pages, and settings.
3. The local selection clipboard for highlighting, copying, restoring, annotating, pinning, and exporting selected text.

## Repository Boundaries

### Private source repository

- Local path: `/Users/cui/work/Tabloom-source`
- GitHub repository: `cuiyuanS/Tabloom-source`
- Visibility: private
- Owns TypeScript and React source, tests, editable promotional composition source, store listing source, and production build tooling.

### Public packaged repository

- Local path: `/Users/cui/work/Tabloom`
- GitHub repository: `cuiyuanS/Tabloom`
- Visibility: public
- Owns only the installable production extension, public documentation, final promotional PNG files, and release archive.
- Must not receive private TypeScript, React source, tests, internal plans, or source maps.

Both repositories publish directly to their existing `main` branches after verification.

## Chrome Web Store Listing

The private repository will contain an English listing source at `docs/chrome-web-store/listing-en.md`.

The listing contains:

- Product name and concise positioning.
- A short description no longer than 132 characters.
- A detailed English description organized around tab grouping, the new-tab command center, and the selection clipboard.
- Privacy and local-data behavior.
- Single-purpose statement.
- Permission justifications for alarms, clipboard writing, scripting, storage, tab groups, tabs, and HTTP/HTTPS host access.
- The published Chrome Web Store URL.

Approved short description:

> Group tabs across windows, manage a focused new-tab workspace, and capture highlighted text in a private local clipboard.

The listing must not claim cloud clipboard synchronization, server-side services, unsupported Chrome pages, or guaranteed highlight restoration after a website substantially restructures its content.

## Promotional Images

Create three English promotional screenshots. Each deliverable is exactly `1280x800`, uses the real production extension interface, and contains no invented controls or generated UI.

The images use restrained solid backgrounds, Tabloom's teal brand accent, and real screenshots captured from an English extension profile. No gradients, decorative blobs, stock imagery, or nested decorative cards are used.

### 01 Command Center

- Filename: `01-command-center.png`
- Headline: `Turn tab overload into a clear workspace.`
- Supporting copy: `Group every window by site. Save and highlight what matters.`
- Primary visual: the real new-tab command center.
- Required visible features: website groups, quick links, open-tab overview, and the right-side clipboard panel.

### 02 Tabs and Highlights

- Filename: `02-tabs-and-highlights.png`
- Headline: `Tabs organized. Ideas captured.`
- Supporting copy: `A calmer way to browse, group, highlight, and return.`
- Primary visuals: the real grouped-tab workspace and the real in-page selection color palette.
- The selected text and palette must remain legible at Chrome Web Store thumbnail size.

### 03 Complete Workflow

- Filename: `03-complete-workflow.png`
- Headline: `Your browser, finally in order.`
- Supporting copy: `Group tabs. Capture highlights. Pick up where you left off.`
- Primary visuals: new-tab workspace, saved-for-later queue, clipboard records, and selection highlight result.
- The composition may overlap product surfaces, but every surface must remain identifiable and text must not collide.

Private final asset directory:

`docs/chrome-web-store/assets/`

Public final asset directory:

`store-assets/`

Editable composition sources remain only in the private repository.

## Screenshot And Composition Method

1. Build the current source repository in production mode.
2. Launch a clean Chrome test profile with the unpacked production extension.
3. Set the extension language explicitly to English.
4. Seed realistic, non-sensitive sample tabs, saved pages, and clipboard records locally.
5. Capture the new-tab page, popup or clipboard panel, and selection palette at stable desktop viewports.
6. Compose the final `1280x800` images deterministically with HTML/CSS and Sharp or browser screenshots.
7. Validate exact dimensions, readable text, absence of overlap, and nonblank product surfaces.

AI image generation is intentionally not used for the extension interface because store assets must show the real product accurately.

## README Updates

Both README files add a prominent installation link:

`https://chromewebstore.google.com/detail/ljhcfhoahkhngdmgpgpldaacdgimifbh?utm_source=item-share-cb`

### Private README

- Keep bilingual developer and source-installation documentation.
- Add the Chrome Web Store installation path before developer installation.
- Update the product summary to feature tab grouping, the new-tab command center, and the selection clipboard.
- Reference the private store listing and promotional asset locations.

### Public README

- State clearly that the repository is the packaged build and contains no private source.
- Put Chrome Web Store installation first.
- Update Chinese and English feature lists with the current clipboard, persistent highlight, note, pin, source-copy, export, and homepage integration features.
- Include the three promotional images.
- Preserve manual unpacked installation instructions as a fallback.

## Build And Package

- Run the complete private-repository quality gate before packaging.
- Create a fresh production `dist` directory.
- Replace stale public build files with the current `dist` output while preserving `.git`, the updated README, `store-assets`, and release artifacts.
- Remove obsolete hashed JavaScript and CSS files from the public repository.
- Create `release/tabloom-0.1.2-chrome-web-store.zip` from the contents of `dist`.
- `manifest.json` must be at the ZIP root.
- The ZIP must not contain source maps, private source, internal documentation, `.git`, or parent directory wrappers.
- Validate the ZIP by extracting it and checking the manifest and referenced assets.

## GitHub Publication

Prerequisites:

- `gh` is installed and authenticated.
- Both remotes match the approved repositories.
- Both worktrees are reviewed before staging.

Publication order:

1. Commit and push the private source repository `main` branch.
2. Commit and push the public packaged repository `main` branch.
3. If the public repository does not already contain release `v0.1.2`, create it and attach the Chrome Web Store ZIP.

No force push is permitted. Unrelated user changes must not be staged or reverted.

## Verification

### Source repository

- Formatting check.
- TypeScript check.
- ESLint.
- Full Vitest suite.
- Production build.
- Dependency audit.

### Promotional assets

- Each PNG is exactly `1280x800`.
- Product screenshots are nonblank and use English UI.
- Headlines and supporting text are exact.
- No clipped text, incoherent overlap, or unreadable primary controls.
- The three files render correctly in both repositories.

### Package

- ZIP contains `manifest.json` at root.
- Manifest version matches the release version.
- Every manifest-referenced asset exists.
- Extracted package can be loaded as an unpacked extension.
- Public repository contains no source files or source maps.

### GitHub

- Both `main` branches push successfully.
- Public README links to the Chrome Web Store.
- Release archive checksum is recorded in the final report.
- Git worktrees are clean after publication.
