# All Chrome Locales Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship a fully offline Tabloom interface for all 55 Chrome Web Store locales, defaulting to the browser language and allowing a synchronized manual language or Follow browser selection.

**Architecture:** A locale registry normalizes Chrome locale codes into BCP 47 application tags. English is the serializable source catalog; generated JSON catalogs are validated and adapted back into the existing typed `Messages` API. One preference hook separates the stored `system | AppLanguage` preference from the effective language, and one accessible searchable menu is reused by the new-tab page, Options page, and popup.

**Tech Stack:** React 18, TypeScript 5.7, Vite 6, Chrome Extensions i18n/storage APIs, Vitest, Playwright, Node.js translation/validation scripts, Google Translate automated endpoint.

---

## File Structure

- Create `src/i18n/locales.ts`: the authoritative 55-locale registry, aliases, direction, and resolution helpers.
- Create `src/i18n/catalog.ts`: catalog types, placeholder interpolation, English fallback merge, and conversion to the existing `Messages` API.
- Create `src/i18n/catalogs/en.json`: canonical serializable English source.
- Create `src/i18n/catalogs/<locale>.json`: generated translated catalogs using BCP 47 filenames.
- Create `src/i18n/catalogs/overrides/zh-CN.json`: reviewed product-name and terminology overrides retained from the current Chinese copy.
- Create `src/i18n/generated/catalogManifest.ts`: generated eager imports and source hashes.
- Split `src/i18n/index.ts`: retain public types/exports and special group localization while moving registry/catalog mechanics to focused modules.
- Create `scripts/i18n-shared.mjs`: catalog flattening, placeholder, hashing, locale-code, and protected-token utilities shared by scripts/tests.
- Create `scripts/translate-locales.mjs`: resumable development-only Google Translate generation.
- Create `scripts/validate-locales.mjs`: deterministic offline catalog and `_locales` validation.
- Create `scripts/i18n-shared.test.mjs`: Node tests for validation and protected-token behavior.
- Replace `src/components/LanguageSwitcher.tsx` with a searchable language menu while preserving its public component name.
- Create `src/components/languageMenuLogic.ts` and test: pure filtering/navigation helpers.
- Modify the three page apps, language hook/logic, formatting/export helpers, CSS, manifest locale files, package scripts, and QA documentation.

### Task 1: Locale Registry And Preference Semantics

**Files:**
- Create: `src/i18n/locales.ts`
- Create: `src/i18n/locales.test.ts`
- Modify: `src/i18n/languageLogic.ts`
- Modify: `src/i18n/languageLogic.test.ts`
- Modify: `src/i18n/index.ts`

- [ ] **Step 1: Write failing registry tests**

Add tests that define the public contract before expanding `AppLanguage`:

```ts
import { describe, expect, it } from 'vitest';
import {
  APP_LOCALES,
  getTextDirection,
  resolveLanguage,
  toChromeLocale,
} from './locales';

describe('Chrome locale registry', () => {
  it('contains every Chrome Web Store locale exactly once', () => {
    expect(APP_LOCALES).toHaveLength(55);
    expect(new Set(APP_LOCALES.map(({ language }) => language)).size).toBe(55);
    expect(new Set(APP_LOCALES.map(({ chromeLocale }) => chromeLocale)).size).toBe(55);
  });

  it.each([
    ['pt_BR', 'pt-BR'],
    ['ES-419', 'es-419'],
    ['zh-Hant-TW', 'zh-TW'],
    ['en-CA', 'en'],
    ['fr-CA', 'fr'],
    ['xx-ZZ', 'en'],
    [undefined, 'en'],
  ] as const)('resolves %s to %s', (input, expected) => {
    expect(resolveLanguage(input)).toBe(expected);
  });

  it('maps application tags back to Chrome directory codes', () => {
    expect(toChromeLocale('pt-BR')).toBe('pt_BR');
    expect(toChromeLocale('zh-TW')).toBe('zh_TW');
  });

  it('marks only Arabic, Persian, and Hebrew as RTL', () => {
    expect(getTextDirection('ar')).toBe('rtl');
    expect(getTextDirection('fa')).toBe('rtl');
    expect(getTextDirection('he')).toBe('rtl');
    expect(getTextDirection('en')).toBe('ltr');
  });
});
```

- [ ] **Step 2: Run the locale tests and verify RED**

Run: `npx vitest run src/i18n/locales.test.ts`

Expected: FAIL because `src/i18n/locales.ts` does not exist.

- [ ] **Step 3: Implement the authoritative registry**

Define these exact public types and helpers, with one entry for each locale listed in the approved design:

```ts
export const APP_LOCALES = [
  { language: 'ar', chromeLocale: 'ar', nativeName: 'العربية', englishName: 'Arabic', shortLabel: 'AR', direction: 'rtl' },
  { language: 'am', chromeLocale: 'am', nativeName: 'አማርኛ', englishName: 'Amharic', shortLabel: 'AM', direction: 'ltr' },
  { language: 'bg', chromeLocale: 'bg', nativeName: 'Български', englishName: 'Bulgarian', shortLabel: 'BG', direction: 'ltr' },
  { language: 'bn', chromeLocale: 'bn', nativeName: 'বাংলা', englishName: 'Bengali', shortLabel: 'BN', direction: 'ltr' },
  { language: 'ca', chromeLocale: 'ca', nativeName: 'Català', englishName: 'Catalan', shortLabel: 'CA', direction: 'ltr' },
  { language: 'cs', chromeLocale: 'cs', nativeName: 'Čeština', englishName: 'Czech', shortLabel: 'CS', direction: 'ltr' },
  { language: 'da', chromeLocale: 'da', nativeName: 'Dansk', englishName: 'Danish', shortLabel: 'DA', direction: 'ltr' },
  { language: 'de', chromeLocale: 'de', nativeName: 'Deutsch', englishName: 'German', shortLabel: 'DE', direction: 'ltr' },
  { language: 'el', chromeLocale: 'el', nativeName: 'Ελληνικά', englishName: 'Greek', shortLabel: 'EL', direction: 'ltr' },
  { language: 'en', chromeLocale: 'en', nativeName: 'English', englishName: 'English', shortLabel: 'EN', direction: 'ltr' },
  { language: 'en-AU', chromeLocale: 'en_AU', nativeName: 'English (Australia)', englishName: 'English (Australia)', shortLabel: 'AU', direction: 'ltr' },
  { language: 'en-GB', chromeLocale: 'en_GB', nativeName: 'English (UK)', englishName: 'English (Great Britain)', shortLabel: 'GB', direction: 'ltr' },
  { language: 'en-US', chromeLocale: 'en_US', nativeName: 'English (US)', englishName: 'English (USA)', shortLabel: 'US', direction: 'ltr' },
  { language: 'es', chromeLocale: 'es', nativeName: 'Español', englishName: 'Spanish', shortLabel: 'ES', direction: 'ltr' },
  { language: 'es-419', chromeLocale: 'es_419', nativeName: 'Español (Latinoamérica)', englishName: 'Spanish (Latin America)', shortLabel: '419', direction: 'ltr' },
  { language: 'et', chromeLocale: 'et', nativeName: 'Eesti', englishName: 'Estonian', shortLabel: 'ET', direction: 'ltr' },
  { language: 'fa', chromeLocale: 'fa', nativeName: 'فارسی', englishName: 'Persian', shortLabel: 'FA', direction: 'rtl' },
  { language: 'fi', chromeLocale: 'fi', nativeName: 'Suomi', englishName: 'Finnish', shortLabel: 'FI', direction: 'ltr' },
  { language: 'fil', chromeLocale: 'fil', nativeName: 'Filipino', englishName: 'Filipino', shortLabel: 'FIL', direction: 'ltr' },
  { language: 'fr', chromeLocale: 'fr', nativeName: 'Français', englishName: 'French', shortLabel: 'FR', direction: 'ltr' },
  { language: 'gu', chromeLocale: 'gu', nativeName: 'ગુજરાતી', englishName: 'Gujarati', shortLabel: 'GU', direction: 'ltr' },
  { language: 'he', chromeLocale: 'he', nativeName: 'עברית', englishName: 'Hebrew', shortLabel: 'HE', direction: 'rtl' },
  { language: 'hi', chromeLocale: 'hi', nativeName: 'हिन्दी', englishName: 'Hindi', shortLabel: 'HI', direction: 'ltr' },
  { language: 'hr', chromeLocale: 'hr', nativeName: 'Hrvatski', englishName: 'Croatian', shortLabel: 'HR', direction: 'ltr' },
  { language: 'hu', chromeLocale: 'hu', nativeName: 'Magyar', englishName: 'Hungarian', shortLabel: 'HU', direction: 'ltr' },
  { language: 'id', chromeLocale: 'id', nativeName: 'Bahasa Indonesia', englishName: 'Indonesian', shortLabel: 'ID', direction: 'ltr' },
  { language: 'it', chromeLocale: 'it', nativeName: 'Italiano', englishName: 'Italian', shortLabel: 'IT', direction: 'ltr' },
  { language: 'ja', chromeLocale: 'ja', nativeName: '日本語', englishName: 'Japanese', shortLabel: 'JA', direction: 'ltr' },
  { language: 'kn', chromeLocale: 'kn', nativeName: 'ಕನ್ನಡ', englishName: 'Kannada', shortLabel: 'KN', direction: 'ltr' },
  { language: 'ko', chromeLocale: 'ko', nativeName: '한국어', englishName: 'Korean', shortLabel: 'KO', direction: 'ltr' },
  { language: 'lt', chromeLocale: 'lt', nativeName: 'Lietuvių', englishName: 'Lithuanian', shortLabel: 'LT', direction: 'ltr' },
  { language: 'lv', chromeLocale: 'lv', nativeName: 'Latviešu', englishName: 'Latvian', shortLabel: 'LV', direction: 'ltr' },
  { language: 'ml', chromeLocale: 'ml', nativeName: 'മലയാളം', englishName: 'Malayalam', shortLabel: 'ML', direction: 'ltr' },
  { language: 'mr', chromeLocale: 'mr', nativeName: 'मराठी', englishName: 'Marathi', shortLabel: 'MR', direction: 'ltr' },
  { language: 'ms', chromeLocale: 'ms', nativeName: 'Bahasa Melayu', englishName: 'Malay', shortLabel: 'MS', direction: 'ltr' },
  { language: 'nl', chromeLocale: 'nl', nativeName: 'Nederlands', englishName: 'Dutch', shortLabel: 'NL', direction: 'ltr' },
  { language: 'no', chromeLocale: 'no', nativeName: 'Norsk', englishName: 'Norwegian', shortLabel: 'NO', direction: 'ltr' },
  { language: 'pl', chromeLocale: 'pl', nativeName: 'Polski', englishName: 'Polish', shortLabel: 'PL', direction: 'ltr' },
  { language: 'pt-BR', chromeLocale: 'pt_BR', nativeName: 'Português (Brasil)', englishName: 'Portuguese (Brazil)', shortLabel: 'BR', direction: 'ltr' },
  { language: 'pt-PT', chromeLocale: 'pt_PT', nativeName: 'Português (Portugal)', englishName: 'Portuguese (Portugal)', shortLabel: 'PT', direction: 'ltr' },
  { language: 'ro', chromeLocale: 'ro', nativeName: 'Română', englishName: 'Romanian', shortLabel: 'RO', direction: 'ltr' },
  { language: 'ru', chromeLocale: 'ru', nativeName: 'Русский', englishName: 'Russian', shortLabel: 'RU', direction: 'ltr' },
  { language: 'sk', chromeLocale: 'sk', nativeName: 'Slovenčina', englishName: 'Slovak', shortLabel: 'SK', direction: 'ltr' },
  { language: 'sl', chromeLocale: 'sl', nativeName: 'Slovenščina', englishName: 'Slovenian', shortLabel: 'SL', direction: 'ltr' },
  { language: 'sr', chromeLocale: 'sr', nativeName: 'Српски', englishName: 'Serbian', shortLabel: 'SR', direction: 'ltr' },
  { language: 'sv', chromeLocale: 'sv', nativeName: 'Svenska', englishName: 'Swedish', shortLabel: 'SV', direction: 'ltr' },
  { language: 'sw', chromeLocale: 'sw', nativeName: 'Kiswahili', englishName: 'Swahili', shortLabel: 'SW', direction: 'ltr' },
  { language: 'ta', chromeLocale: 'ta', nativeName: 'தமிழ்', englishName: 'Tamil', shortLabel: 'TA', direction: 'ltr' },
  { language: 'te', chromeLocale: 'te', nativeName: 'తెలుగు', englishName: 'Telugu', shortLabel: 'TE', direction: 'ltr' },
  { language: 'th', chromeLocale: 'th', nativeName: 'ไทย', englishName: 'Thai', shortLabel: 'TH', direction: 'ltr' },
  { language: 'tr', chromeLocale: 'tr', nativeName: 'Türkçe', englishName: 'Turkish', shortLabel: 'TR', direction: 'ltr' },
  { language: 'uk', chromeLocale: 'uk', nativeName: 'Українська', englishName: 'Ukrainian', shortLabel: 'UK', direction: 'ltr' },
  { language: 'vi', chromeLocale: 'vi', nativeName: 'Tiếng Việt', englishName: 'Vietnamese', shortLabel: 'VI', direction: 'ltr' },
  { language: 'zh-CN', chromeLocale: 'zh_CN', nativeName: '简体中文', englishName: 'Chinese (China)', shortLabel: '中', direction: 'ltr' },
  { language: 'zh-TW', chromeLocale: 'zh_TW', nativeName: '繁體中文', englishName: 'Chinese (Taiwan)', shortLabel: '繁', direction: 'ltr' },
] as const;

export type AppLanguage = (typeof APP_LOCALES)[number]['language'];
export type LanguagePreference = 'system' | AppLanguage;
export type TextDirection = 'ltr' | 'rtl';

export function resolveLanguage(value: string | undefined): AppLanguage;
export function isAppLanguage(value: unknown): value is AppLanguage;
export function isLanguagePreference(value: unknown): value is LanguagePreference;
export function toChromeLocale(language: AppLanguage): string;
export function getTextDirection(language: AppLanguage): TextDirection;
```

Normalization must replace `_` with `-`, compare case-insensitively, recognize `zh-Hant*` as `zh-TW` and `zh-Hans*` as `zh-CN`, then attempt exact and base-language matches before returning `en`.

- [ ] **Step 4: Add failing preference tests**

Extend `languageLogic.test.ts`:

```ts
it('accepts system and every registered language as preferences', () => {
  expect(isLanguagePreference('system')).toBe(true);
  expect(isLanguagePreference('pt-BR')).toBe(true);
  expect(isLanguagePreference('pt_BR')).toBe(false);
});

it('resolves system from the browser and preserves a manual override', () => {
  expect(resolveEffectiveLanguage('system', 'ja-JP')).toBe('ja');
  expect(resolveEffectiveLanguage('fr', 'ja-JP')).toBe('fr');
});
```

- [ ] **Step 5: Verify RED, implement preference helpers, and verify GREEN**

Run: `npx vitest run src/i18n/locales.test.ts src/i18n/languageLogic.test.ts`

Expected first run: FAIL for missing preference helpers.

Move `AppLanguage` ownership from `index.ts` to `locales.ts`, re-export it, and implement:

```ts
export function resolveEffectiveLanguage(
  preference: LanguagePreference,
  browserLocale: string | undefined,
): AppLanguage {
  return preference === 'system' ? resolveLanguage(browserLocale) : preference;
}
```

Update snapshot and persistence helpers to accept `LanguagePreference`; keep the revision guard unchanged. Re-run the same command and expect PASS.

- [ ] **Step 6: Commit the registry**

```bash
git add src/i18n/locales.ts src/i18n/locales.test.ts src/i18n/languageLogic.ts src/i18n/languageLogic.test.ts src/i18n/index.ts
git commit -m "feat: define Chrome locale registry"
```

### Task 2: Serializable Catalog And Typed Adapter

**Files:**
- Create: `src/i18n/catalog.ts`
- Create: `src/i18n/catalog.test.ts`
- Create: `src/i18n/catalogs/en.json`
- Create: `src/i18n/catalogs/zh-CN.json`
- Create: `src/i18n/catalogs/overrides/zh-CN.json`
- Create: `src/i18n/generated/catalogManifest.ts`
- Modify: `src/i18n/index.ts`
- Modify: `src/i18n/index.test.ts`
- Modify: `tsconfig.app.json`

- [ ] **Step 1: Write failing interpolation and fallback tests**

```ts
import { describe, expect, it } from 'vitest';
import { createMessages, interpolate, mergeCatalog } from './catalog';
import english from './catalogs/en.json';

describe('message catalogs', () => {
  it('interpolates every named value without altering braces', () => {
    expect(interpolate('Close {count} tabs in {title}', { count: 3, title: 'Docs' }))
      .toBe('Close 3 tabs in Docs');
  });

  it('uses English for a missing translated leaf', () => {
    expect(mergeCatalog(english, { languageControl: 'Langue' }).popup.ready)
      .toBe(english.popup.ready);
  });

  it('adapts dynamic templates to the current Messages API', () => {
    const messages = createMessages(english);
    expect(messages.popup.grouped(2, 3)).toContain('2');
    expect(messages.popup.grouped(2, 3)).toContain('3');
    expect(messages.newTab.closeTab('Docs')).toContain('Docs');
  });
});
```

- [ ] **Step 2: Run catalog tests and verify RED**

Run: `npx vitest run src/i18n/catalog.test.ts`

Expected: FAIL because the serializable catalog and adapter do not exist.

- [ ] **Step 3: Convert English and Chinese objects into data catalogs**

Move every string leaf from `EN_MESSAGES` into `en.json`. Replace every function leaf with a named template using its interface parameter names. For example:

```json
{
  "languageControl": "Language",
  "followBrowser": "Follow browser",
  "languageSearch": "Search languages",
  "popup": {
    "grouped": "Grouped {tabs} tabs into {groups} groups",
    "clipboard": {
      "recordCount": "{count} records",
      "deleteRecord": "Delete {title}"
    }
  },
  "newTab": {
    "closeExtraTabs": "Close {count} extra tabs",
    "closeTab": "Close {title}"
  },
  "options": {
    "languageLabel": "Interface language",
    "languageDescription": "Follow Chrome or choose a language for Tabloom.",
    "removeDomain": "Remove {domain}",
    "ruleCount": "{count} rules"
  }
}
```

Use the plural wording already used by the plural branch for count templates, because automatic translations cannot safely preserve JavaScript branching. Move the current reviewed Chinese strings to `zh-CN.json`, with `页序` retained in `overrides/zh-CN.json`. Add `resolveJsonModule: true` if required by the active TypeScript config.

- [ ] **Step 4: Implement catalog merge and adapter**

Implement `interpolate()` with `/\{([A-Za-z][A-Za-z0-9]*)\}/g`, own-property checks, and string conversion. Define a mapped `MessageCatalog` type that changes function leaves in `Messages` to strings. `createMessages()` must spread static sections and explicitly adapt every dynamic path declared by the four message interfaces, including both clipboard sections, so existing consumers keep their current API.

Create the initial manifest:

```ts
import en from '../catalogs/en.json';
import zhCN from '../catalogs/zh-CN.json';
import type { AppLanguage } from '../locales';
import type { MessageCatalog } from '../catalog';

export const CATALOGS: Partial<Record<AppLanguage, MessageCatalog>> = {
  en,
  'zh-CN': zhCN,
};
```

Change `MESSAGES` into a memoized `getMessages(language)` lookup that merges the selected catalog over English and calls `createMessages()`. Keep a compatibility `MESSAGES` map only if a current test or call site needs eager property access; update those callers to `getMessages()` within this task.

- [ ] **Step 5: Verify catalog behavior and old bilingual expectations**

Run: `npx vitest run src/i18n/catalog.test.ts src/i18n/index.test.ts`

Expected: PASS, including the existing English and Chinese product-name and clipboard assertions.

- [ ] **Step 6: Commit the catalog migration**

```bash
git add src/i18n tsconfig.app.json
git commit -m "refactor: serialize interface message catalogs"
```

### Task 3: Translation And Locale Validation Tooling

**Files:**
- Create: `scripts/i18n-shared.mjs`
- Create: `scripts/i18n-shared.test.mjs`
- Create: `scripts/translate-locales.mjs`
- Create: `scripts/validate-locales.mjs`
- Modify: `package.json`
- Modify: `package-lock.json`

- [ ] **Step 1: Write failing script utility tests**

Use Node's built-in test runner:

```js
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  assertCatalogParity,
  maskProtectedTokens,
  restoreProtectedTokens,
  sourceHash,
} from './i18n-shared.mjs';

test('protects placeholders, brands, formats, and URLs', () => {
  const source = 'Open {title} in Tabloom, export JSON at https://example.com';
  const masked = maskProtectedTokens(source);
  assert.equal(restoreProtectedTokens(masked.text, masked.tokens), source);
  assert.doesNotMatch(masked.text, /\{title\}|Tabloom|JSON|https:/);
});

test('rejects missing keys and changed placeholders', () => {
  assert.throws(() => assertCatalogParity(
    { title: 'Delete {title}', count: '{count} records' },
    { title: 'Supprimer {name}' },
  ), /missing.*count|placeholder.*title/i);
});

test('source hashes are stable across object key order', () => {
  assert.equal(sourceHash({ a: 'A', b: 'B' }), sourceHash({ b: 'B', a: 'A' }));
});
```

- [ ] **Step 2: Run utility tests and verify RED**

Run: `node --test scripts/i18n-shared.test.mjs`

Expected: FAIL because `i18n-shared.mjs` does not exist.

- [ ] **Step 3: Implement deterministic shared utilities**

Implement recursive flatten/unflatten with dotted keys, sorted-key SHA-256 hashing, placeholder extraction, parity validation, and reversible masking. Protected values must include `{placeholder}` tokens, `Tabloom`, `GitHub`, `Chrome`, `Markdown`, `JSON`, `http(s)` URLs, and email-like strings. Tokens use stable markers such as `__TABLOOM_TOKEN_0__` and validation rejects a missing or duplicated marker.

- [ ] **Step 4: Implement the resumable translation command**

`translate-locales.mjs` must:

1. Import `APP_LOCALES` directly from `src/i18n/locales.ts` through the development-only `tsx` loader, keeping the TypeScript registry as the single source of truth.
2. Read `en.json`, compute its hash, and skip English.
3. Load any existing locale catalog plus manual override.
4. Translate only missing or stale keys using `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=<target>&dt=t&q=<text>`. Group protected strings into batches no larger than 3,500 URL-encoded characters and separate them with validated protected segment markers.
5. Limit concurrency to two requests, retry HTTP 429/5xx three times with 500/1000/2000 ms delays, and checkpoint into `.i18n-cache/<locale>.json` after each successful batch.
6. Restore protected tokens, validate all placeholders and keys, add `_meta.sourceHash`, and atomically rename a temporary output file to `src/i18n/catalogs/<locale>.json`.
7. Regenerate `catalogManifest.ts` with explicit imports sorted by registry order.

Support `--locale fr` and `--all`. A failed locale exits nonzero without modifying its last valid catalog.

- [ ] **Step 5: Implement offline validation**

`validate-locales.mjs` must validate all 55 app catalogs, generated source hashes, key and placeholder parity, locale registry uniqueness, all 55 `public/_locales/<chromeCode>/messages.json` files, and exact `extensionName`, `extensionDescription`, and `actionTitle` keys.

Add scripts:

```json
{
  "i18n:translate": "node --import tsx scripts/translate-locales.mjs --all",
  "i18n:validate": "node --import tsx scripts/validate-locales.mjs",
  "test:scripts": "node --test scripts/*.test.mjs"
}
```

Install `tsx` as a development dependency so the scripts can import the typed locale registry without duplicating it: `npm install --save-dev tsx`.

- [ ] **Step 6: Verify tooling GREEN and commit**

Run: `node --test scripts/i18n-shared.test.mjs`

Expected: PASS.

Run: `npm run i18n:validate`

Expected at this stage: FAIL with a clear list of the 52 missing non-English/non-Chinese catalogs and corresponding manifest directories. This proves the validator detects the incomplete package.

```bash
git add scripts/i18n-shared.mjs scripts/i18n-shared.test.mjs scripts/translate-locales.mjs scripts/validate-locales.mjs package.json package-lock.json
git commit -m "build: add locale generation and validation"
```

### Task 4: Generate All 55 Application And Manifest Locales

**Files:**
- Create: `src/i18n/catalogs/<53 additional locale files>.json`
- Modify: `src/i18n/generated/catalogManifest.ts`
- Create: `public/_locales/<53 additional Chrome locale directories>/messages.json`
- Modify: `public/_locales/en/messages.json`
- Modify: `public/_locales/zh_CN/messages.json`
- Test: `src/i18n/index.test.ts`

- [ ] **Step 1: Add a failing all-catalog runtime test**

```ts
it('loads complete usable messages for every registered language', () => {
  for (const { language } of APP_LOCALES) {
    const messages = getMessages(language);
    expect(messages.languageControl.length).toBeGreaterThan(0);
    expect(messages.popup.clipboard.recordCount(7)).toContain('7');
    expect(messages.newTab.closeTab('Example')).toContain('Example');
    expect(messages.options.ruleCount(9)).toContain('9');
  }
});
```

- [ ] **Step 2: Run and verify RED**

Run: `npx vitest run src/i18n/index.test.ts && npm run i18n:validate`

Expected: FAIL because non-English catalogs and `_locales` directories are missing.

- [ ] **Step 3: Generate and cache automatic translations**

Run: `npm run i18n:translate`

Expected: all 54 non-English catalogs complete, validated, and listed in `catalogManifest.ts`. Preserve the reviewed Simplified Chinese catalog through its override file; generate Traditional Chinese independently.

For manifest metadata, translate this updated English description rather than the obsolete bilingual wording:

```json
{
  "extensionName": { "message": "Tabloom" },
  "extensionDescription": { "message": "Organize tabs by domain, manage every Chrome window, and capture selected text from a multilingual new-tab dashboard." },
  "actionTitle": { "message": "Tabloom" }
}
```

Use `页序` only for `zh_CN` and `zh_TW`; keep `Tabloom` in all other manifest locales.

- [ ] **Step 4: Validate generated artifacts**

Run: `npm run i18n:validate && npx vitest run src/i18n/index.test.ts`

Expected: PASS and report 55 application catalogs plus 55 Chrome locale directories.

- [ ] **Step 5: Commit generated static translations**

```bash
git add src/i18n/catalogs src/i18n/generated public/_locales
git commit -m "feat: add all Chrome locale catalogs"
```

### Task 5: Searchable Accessible Language Menu

**Files:**
- Create: `src/components/languageMenuLogic.ts`
- Create: `src/components/languageMenuLogic.test.ts`
- Modify: `src/components/LanguageSwitcher.tsx`
- Modify: `src/components/useModalFocusTrap.ts` only if its existing focus-return helper can be reused without changing modal behavior

- [ ] **Step 1: Write failing menu logic tests**

```ts
import { describe, expect, it } from 'vitest';
import { filterLanguageOptions, nextLanguageIndex } from './languageMenuLogic';
import { APP_LOCALES } from '../i18n/locales';

describe('language menu logic', () => {
  it('matches native name, English name, code, and separator variants', () => {
    expect(filterLanguageOptions(APP_LOCALES, 'portuguese').map(x => x.language))
      .toEqual(['pt-BR', 'pt-PT']);
    expect(filterLanguageOptions(APP_LOCALES, '繁體').map(x => x.language))
      .toEqual(['zh-TW']);
    expect(filterLanguageOptions(APP_LOCALES, 'pt_br').map(x => x.language))
      .toContain('pt-BR');
  });

  it('wraps keyboard movement through visible options', () => {
    expect(nextLanguageIndex(0, -1, 4)).toBe(3);
    expect(nextLanguageIndex(3, 1, 4)).toBe(0);
  });
});
```

- [ ] **Step 2: Run menu tests and verify RED**

Run: `npx vitest run src/components/languageMenuLogic.test.ts`

Expected: FAIL because the logic module does not exist.

- [ ] **Step 3: Implement pure filtering and navigation**

Normalize search with `toLocaleLowerCase()`, underscores-to-hyphens, and Unicode NFKD normalization. Return registry order and never mutate `APP_LOCALES`. Return `-1` when visible option count is zero.

- [ ] **Step 4: Replace the segmented switcher with the menu**

Use this public prop contract:

```ts
interface LanguageSwitcherProps {
  label: string;
  followBrowserLabel: string;
  searchLabel: string;
  preference: LanguagePreference;
  language: AppLanguage;
  onChange: (preference: LanguagePreference) => void;
  variant?: 'compact' | 'field';
}
```

The trigger uses Lucide `Languages` and `ChevronDown`; the listbox uses `Check`. The trigger exposes `aria-haspopup="listbox"` and `aria-expanded`. On open, focus the search input. Arrow keys move the active option, Enter selects it, Escape closes and restores trigger focus, outside pointer down closes it, and unmount removes document listeners. Render Follow browser first with the effective native language in secondary text. Give the menu a fixed max height and render native plus English names for all concrete choices.

- [ ] **Step 5: Verify behavior and commit**

Run: `npx vitest run src/components/languageMenuLogic.test.ts && npm run typecheck`

Expected: PASS.

```bash
git add src/components/LanguageSwitcher.tsx src/components/languageMenuLogic.ts src/components/languageMenuLogic.test.ts
git commit -m "feat: add searchable language menu"
```

### Task 6: Browser Default And Three-Surface Integration

**Files:**
- Modify: `src/hooks/useLanguage.ts`
- Create: `src/hooks/useLanguage.test.ts`
- Modify: `src/newtab/App.tsx`
- Modify: `src/popup/App.tsx`
- Modify: `src/options/App.tsx`
- Modify: `src/i18n/catalogs/en.json`
- Modify: generated locale catalogs by rerunning translation for new keys

- [ ] **Step 1: Extract and test hook initialization logic**

Add pure exported helpers or a small reducer used by the hook:

```ts
it('starts in system mode and resolves the Chrome UI locale', () => {
  expect(createLanguageState(undefined, 'ko-KR')).toEqual({
    preference: 'system',
    language: 'ko',
  });
});

it('uses a valid stored override and ignores invalid storage', () => {
  expect(createLanguageState('fr', 'ko-KR').language).toBe('fr');
  expect(createLanguageState('invalid', 'ko-KR').language).toBe('ko');
});
```

- [ ] **Step 2: Run hook tests and verify RED**

Run: `npx vitest run src/hooks/useLanguage.test.ts`

Expected: FAIL because `createLanguageState` and preference-aware state do not exist.

- [ ] **Step 3: Implement preference-aware hook behavior**

Return this exact shape:

```ts
return {
  languagePreference,
  language,
  messages: getMessages(language),
  setLanguagePreference,
};
```

Detect browser UI locale once through `chrome.i18n.getUILanguage()` with `navigator.language` fallback. Treat missing/invalid storage as `system`. Persist before applying. On valid sync storage changes, recompute the effective language. Set both `document.documentElement.lang = language` and `document.documentElement.dir = getTextDirection(language)`.

- [ ] **Step 4: Wire all three existing entry points**

Update new-tab, popup, and Options calls to pass the new LanguageSwitcher props. In `AppearanceSection`, add:

```tsx
<div className="appearance-language">
  <span className="control-label">{copy.languageLabel}</span>
  <p>{copy.languageDescription}</p>
  <LanguageSwitcher variant="field" {...languageProps} />
</div>
```

Pass `languageProps` into `AppearanceSection`; do not add language to `ExtensionSettings` or dirty/save behavior because it remains an independently synchronized preference. Keep the compact header menu on Options and replace the two existing header controls on new-tab and popup.

- [ ] **Step 5: Regenerate only stale catalog keys and validate**

Run: `npm run i18n:translate && npm run i18n:validate`

Expected: PASS; all locales contain `followBrowser`, `languageSearch`, `options.languageLabel`, and `options.languageDescription`.

- [ ] **Step 6: Verify integration and commit**

Run: `npx vitest run src/hooks/useLanguage.test.ts src/i18n/languageLogic.test.ts && npm run typecheck`

Expected: PASS.

```bash
git add src/hooks/useLanguage.ts src/hooks/useLanguage.test.ts src/newtab/App.tsx src/popup/App.tsx src/options/App.tsx src/i18n/catalogs src/i18n/generated
git commit -m "feat: sync browser and manual languages"
```

### Task 7: Remove Chinese-English Business Logic Branches

**Files:**
- Modify: `src/clipboard/clipboardActions.ts`
- Modify: `src/clipboard/clipboardActions.test.ts`
- Modify: `src/clipboard/contentLogic.ts`
- Modify: `src/clipboard/contentLogic.test.ts`
- Modify: `src/clipboard/content.ts`
- Modify: `src/newtab/App.tsx`
- Modify: `src/newtab/ClipboardPanel.tsx`
- Modify: `src/popup/ClipboardHistory.tsx`
- Modify: `src/i18n/index.ts`
- Modify: source/generated catalogs

- [ ] **Step 1: Write failing export and formatting tests for a third language**

```ts
it('formats copied sources and Markdown labels from the selected catalog', () => {
  const copy = getMessages('fr').clipboardExport;
  expect(formatClipboardRecordWithSource(record, copy)).toContain(copy.sourceLabel);
  expect(serializeClipboardMarkdown([record], copy, 0)).toContain(copy.exportTitle);
});

it('uses the full effective locale for date formatting', () => {
  expect(formatSavedDate('2026-07-24T00:00:00.000Z', 'de'))
    .toBe(new Intl.DateTimeFormat('de', { dateStyle: 'medium' }).format(new Date('2026-07-24T00:00:00.000Z')));
});
```

Add catalog fields `clipboardExport.exportTitle`, `exportedAt`, `pinned`, `note`, `sourceLabel`, `color`, and `savedAt`.

- [ ] **Step 2: Run focused tests and verify RED**

Run: `npx vitest run src/clipboard/clipboardActions.test.ts src/newtab/newTabLogic.test.ts src/clipboard/contentLogic.test.ts`

Expected: FAIL because clipboard formatting still branches only on Chinese and date formatting coerces every non-Chinese locale to US English.

- [ ] **Step 3: Inject localized copy into clipboard formatting**

Replace `AppLanguage` parameters in copy/Markdown formatting with a `ClipboardExportMessages` value. Keep JSON exports language-neutral. Update `downloadClipboardExport` and both callers to pass `messages.clipboardExport`. Use translated labels without changing escaping, ordering, timestamps, note inclusion, or URLs.

- [ ] **Step 4: Use effective locale everywhere**

Pass `AppLanguage` directly to every `Intl.DateTimeFormat` call. Export `formatSavedDate` from the smallest suitable new-tab logic module for testing. Replace `getContentLanguageIsChinese` with a locale-aware content message lookup; do not treat every non-Chinese language as English. Ensure the content script accepts all registered effective language values from storage events.

Special brand groups keep language-specific overrides only where they are actual names: Simplified and Traditional Chinese map Zhihu/Weibo to Chinese names; every language uses its catalog for Launchpads and Local files.

- [ ] **Step 5: Regenerate catalogs and verify GREEN**

Run: `npm run i18n:translate && npm run i18n:validate && npx vitest run src/clipboard src/newtab src/popup`

Expected: PASS.

- [ ] **Step 6: Commit generalized localized behavior**

```bash
git add src/clipboard src/newtab src/popup src/i18n src/hooks/usePopupController.ts
git commit -m "feat: localize dates and clipboard exports"
```

### Task 8: Styling, RTL, Visual QA, And Full Verification

**Files:**
- Modify: `src/newtab/newtab.css`
- Modify: `src/popup/popup.css`
- Modify: `src/options/options.css`
- Modify: `docs/qa.md`
- Modify: `README.md`
- Modify: `public/README.md`

- [ ] **Step 1: Add stable shared menu styling to each existing surface stylesheet**

Style `.language-switcher`, `.language-trigger`, `.language-popover`, `.language-search`, `.language-options`, and `.language-option` using existing tokens. Use `inline-size`, `max-inline-size`, `inset-inline-end`, `padding-inline`, and `text-overflow: ellipsis` so RTL does not require duplicated left/right rules. Keep cards at the existing radius scale and the compact trigger at a fixed height/width that cannot shift adjacent controls.

Set the popover to a bounded height with internal scrolling and a z-index above dashboard panels/modals. The Options field variant uses available section width; popup uses a viewport-bounded popover.

- [ ] **Step 2: Build and start a local preview**

Run: `npm run build`

Expected: PASS and `dist/_locales` contains 55 directories.

Run: `npm run dev -- --host 127.0.0.1`

Expected: Vite prints a local URL. Keep the process running for Playwright checks.

- [ ] **Step 3: Perform browser visual verification**

Use Playwright to inspect new-tab and Options at `1440x900` and `390x844`. Check English, German (long labels), Arabic (RTL), and Follow browser. Verify:

- trigger and menu do not overlap search, title, settings, or footer controls;
- searching `Portuguese`, `繁體`, and `pt_br` returns the expected choices;
- keyboard open/navigation/select/Escape restores focus;
- menu remains within the viewport and its option list scrolls;
- Arabic page direction is RTL without reversed icons or clipped action text;
- selecting a language in one open surface updates the others through sync storage.

Save temporary screenshots outside tracked source or under the Codex visualization workspace; do not add them to the repository.

- [ ] **Step 4: Update product and QA documentation**

Replace bilingual-only claims in both READMEs with all-Chrome-locale support and browser-default/manual override behavior. Add QA cases for first install, Follow browser, regional mapping, long labels, RTL, cross-page synchronization, content-script text, dates, clipboard source copy, Markdown exports, and complete packaged `_locales` directories.

- [ ] **Step 5: Run the complete verification suite**

Run:

```bash
npm run format
npm run format:check
npm run typecheck
npm run lint
npm run test:scripts
npm test
npm run i18n:validate
npm run build
```

Expected: every command exits 0 with no warnings. Inspect `find dist/_locales -mindepth 1 -maxdepth 1 -type d | wc -l`; expected output is `55`.

- [ ] **Step 6: Review the scoped diff and commit**

Run: `git status --short` and `git diff --check`.

Confirm the unrelated Chrome Web Store promo assets that predated this work remain untouched and unstaged.

```bash
git add src public/_locales scripts package.json package-lock.json README.md public/README.md docs/qa.md
git commit -m "feat: ship all Chrome interface languages"
```
