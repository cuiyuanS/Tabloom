# Chrome Web Store Promotional Tiles Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Generate exact-size `440x280` and `1400x560` Chrome Web Store promotional PNGs from Tabloom's real English product capture and save them locally without repository synchronization.

**Architecture:** Build two fixed-canvas HTML compositions that share the approved brand palette and real `command-center.png` capture. Render each composition through Playwright at its native viewport, then validate the output format, dimensions, pixel variance, and visible layout with Sharp and visual inspection.

**Tech Stack:** HTML/CSS, Playwright Chromium, Sharp, Node.js

---

### Task 1: Create the small promotional tile composition

**Files:**
- Create: `docs/chrome-web-store/compositions/04-small-promo-tile-440x280.html`
- Read: `docs/chrome-web-store/captures/command-center.png`

- [ ] **Step 1: Create the fixed-size composition**

Create a `440px` by `280px` HTML document with a restrained `#e7efec` background, teal Tabloom mark, `TABLOOM` brand label, and the exact headline `Tabs organized. Ideas captured.`. Place the real English command-center capture in a bordered, subtly shadowed frame on the right; keep all text inside the left column and use no gradients or decorative shapes.

- [ ] **Step 2: Verify the composition source**

Run:

```bash
rg -n "440px|280px|TABLOOM|Tabs organized\. Ideas captured\.|command-center\.png" docs/chrome-web-store/compositions/04-small-promo-tile-440x280.html
```

Expected: matches for both fixed dimensions, all approved copy, and the real capture path.

### Task 2: Create the marquee promotional tile composition

**Files:**
- Create: `docs/chrome-web-store/compositions/05-marquee-promo-tile-1400x560.html`
- Read: `docs/chrome-web-store/captures/command-center.png`

- [ ] **Step 1: Create the fixed-size composition**

Create a `1400px` by `560px` HTML document using the same visual system. Use the exact headline `Turn tab overload into a clear workspace.` and supporting line `Group tabs. Capture highlights. Return to what matters.`. Size and position the real command-center capture so the tab groups and clipboard panel remain visible without clipping or overlap.

- [ ] **Step 2: Verify the composition source**

Run:

```bash
rg -n "1400px|560px|TABLOOM|Turn tab overload into a clear workspace\.|Group tabs\. Capture highlights\. Return to what matters\.|command-center\.png" docs/chrome-web-store/compositions/05-marquee-promo-tile-1400x560.html
```

Expected: matches for both fixed dimensions, all approved copy, and the real capture path.

### Task 3: Render the local PNG assets

**Files:**
- Create: `docs/chrome-web-store/assets/04-small-promo-tile-440x280.png`
- Create: `docs/chrome-web-store/assets/05-marquee-promo-tile-1400x560.png`
- Temporary: `/tmp/tabloom-render-promo-tiles.mjs`

- [ ] **Step 1: Create a temporary deterministic renderer**

Create a local Node script that launches the installed Playwright Chromium, blocks non-local network requests, loads each composition through a `file:` URL, waits for fonts and images to decode, screenshots each page at its exact viewport, and writes the two target PNG paths. The renderer must fail if an image does not decode or if a composition requests an external asset.

- [ ] **Step 2: Render both assets**

Run:

```bash
node /tmp/tabloom-render-promo-tiles.mjs
```

Expected: exits with code `0` and reports both output paths.

### Task 4: Validate dimensions, pixels, and visual composition

**Files:**
- Inspect: `docs/chrome-web-store/assets/04-small-promo-tile-440x280.png`
- Inspect: `docs/chrome-web-store/assets/05-marquee-promo-tile-1400x560.png`

- [ ] **Step 1: Validate PNG metadata and nonblank pixels**

Run a Sharp script that asserts:

```text
04-small-promo-tile-440x280.png: PNG, 440x280, standard deviation > 8
05-marquee-promo-tile-1400x560.png: PNG, 1400x560, standard deviation > 8
```

Expected: both assertions pass and the script exits with code `0`.

- [ ] **Step 2: Inspect both images at original detail**

Open each PNG with the local image viewer. Confirm readable English copy, identifiable real Tabloom UI, visible groups and clipboard content in the marquee image, no overlap, no clipping, no blank regions, and no unintended gradients or invented interface controls.

- [ ] **Step 3: Confirm local-only repository state**

Run:

```bash
git status --short
git -C /Users/cui/work/Tabloom status --short
```

Expected: the private checkout shows only the intentionally local composition and asset files; the public `/Users/cui/work/Tabloom` checkout has no changes caused by this work. Do not stage, commit, copy, or push the generated compositions or PNGs.
