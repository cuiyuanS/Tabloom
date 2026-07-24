# All Chrome Locales Design

## Goal

Expand Tabloom from English and Simplified Chinese to every locale currently supported by Chrome Web Store. A fresh installation follows the Chrome UI language, users can choose any supported language, and they can return to automatic browser-language selection at any time.

The localized application includes the new-tab dashboard, Options page, toolbar popup, clipboard UI, content-script UI, dates, accessible labels, and extension manifest metadata.

## Supported Locales

Use the 55 locale codes listed by the Chrome extensions i18n documentation:

`ar`, `am`, `bg`, `bn`, `ca`, `cs`, `da`, `de`, `el`, `en`, `en_AU`, `en_GB`, `en_US`, `es`, `es_419`, `et`, `fa`, `fi`, `fil`, `fr`, `gu`, `he`, `hi`, `hr`, `hu`, `id`, `it`, `ja`, `kn`, `ko`, `lt`, `lv`, `ml`, `mr`, `ms`, `nl`, `no`, `pl`, `pt_BR`, `pt_PT`, `ro`, `ru`, `sk`, `sl`, `sr`, `sv`, `sw`, `ta`, `te`, `th`, `tr`, `uk`, `vi`, `zh_CN`, and `zh_TW`.

Chrome `_locales` directories use the underscore codes above. Application state and browser APIs use canonical BCP 47 tags such as `pt-BR`, `es-419`, and `zh-TW`. A single locale registry owns the mapping, English and native display names, text direction, and compact label for every option.

Locale resolution first normalizes case and separators, then tries an exact regional match, then a supported base language. Unsupported or unavailable browser locales fall back to `en`. Existing stored values `en` and `zh-CN` remain valid without migration.

## Translation Architecture

English is the canonical source catalog. All messages, including dynamic messages, are serializable templates with named placeholders such as `{count}` and `{title}`. A typed formatter converts the active catalog into the existing `Messages` interface so consumers retain type-safe message access.

Generated locale catalogs are static repository files and ship inside the extension. Runtime UI rendering never calls a translation service and never sends browsing, clipboard, note, or other user data over the network.

An `i18n:translate` development script uses Google Translate's automated translation endpoint to translate the English source catalog for all non-English locales. It protects product names, technical terms, URLs, and placeholders; caches completed translations; retries bounded transient failures; and supports resuming an interrupted run. It writes generated catalogs only after validation succeeds. Normal builds do not call the translation service.

Each generated catalog records the source-catalog hash. The validation command fails when generated output is stale, a key is absent or extra, a value is empty, or placeholder names differ from English. Generated JSON remains editable so a translation can later be corrected manually. Regeneration preserves explicit overrides rather than overwriting them.

The existing `_locales/en/messages.json` and `_locales/zh_CN/messages.json` metadata are expanded to all supported locales. Manifest-localized values cover the extension name, short description, and toolbar title. Chrome Web Store detailed descriptions, screenshots, and dashboard fields require separate store-dashboard work and are outside this implementation.

## Preference And Data Flow

The persisted preference is either `system` or a concrete supported application locale. Absence of a stored value is treated as `system`, preserving the correct first-install behavior without a migration write.

When the preference is `system`, the effective language comes from `chrome.i18n.getUILanguage()`, with `navigator.language` as the extension-context fallback. Selecting a concrete language persists it to `chrome.storage.sync`. Selecting Follow browser stores the canonical `system` value. Storage change events update all open extension pages immediately.

The hook exposes both `languagePreference` and effective `language`. Document `lang` and `dir` attributes follow the effective language. Arabic, Persian, and Hebrew use `rtl`; all other supported locales use `ltr`. Date and number formatting use the effective BCP 47 locale directly.

The content-script language snapshot remains revision-safe. It receives the effective locale, updates when the synchronized preference changes, and uses the same locale registry and fallback rules as extension pages.

## Interaction Design

The fixed `中 / EN` segmented control is replaced with an accessible language menu.

On the new-tab dashboard, the compact trigger contains a Languages icon and a stable-width current-language label. The menu opens without resizing the header, provides a search field, and lists Follow browser first, followed by all supported languages. Each concrete option displays its native name and English name so users can recover after choosing an unfamiliar language.

The Options page adds a full language field to the appearance section and retains a compact header entry. Both controls edit the same preference. The toolbar popup upgrades its existing language control to the same compact menu so it does not remain limited to Chinese and English.

The menu supports keyboard navigation, Escape dismissal, visible focus, selected-state indication, scrolling, and long-name truncation. Narrow layouts keep stable control dimensions and do not compress adjacent search, title, or action controls. RTL changes content direction while keeping familiar icon meaning and operational control ordering coherent.

All language names are stored in the locale registry rather than translated through the active catalog. Follow browser and search text are catalog messages. The system option also shows the currently resolved language.

## Failure Handling

If synchronized storage is unavailable, the current effective language remains active and the UI continues to work. A failed manual preference write does not expose an unpersisted selection.

At runtime, a missing catalog or message falls back to English. Validation should make this unreachable in production, but the fallback prevents a blank or crashing UI if packaged files are damaged.

Translation generation uses bounded retries and checkpoints. It never replaces a valid committed catalog with partial output. Placeholder corruption, empty translations, invalid JSON, unsupported locale codes, and stale source hashes are hard validation failures.

## Verification

Unit tests cover:

- the complete 55-locale registry and Chrome-code mappings;
- exact regional resolution, base-language resolution, separator normalization, and English fallback;
- first-install browser selection, manual override, synchronized updates, and returning to `system`;
- RTL direction for Arabic, Persian, and Hebrew;
- catalog key parity, non-empty values, source hashes, and named-placeholder parity;
- dynamic message formatting and locale-aware dates and numbers;
- all language options in the dashboard, Options page, and popup entry points;
- backward compatibility with existing `en` and `zh-CN` stored values.

Visual QA renders the dashboard and Options page at desktop and narrow widths in a long-label locale and an RTL locale. It checks menu positioning, scrolling, focus, truncation, search behavior, text fit, and absence of overlap.

The final verification suite runs formatting checks, TypeScript, ESLint, all Vitest tests, the locale validator, and a production build. The generated extension package is inspected to confirm that all 55 `_locales` directories are present.

## Non-Goals

- Runtime translation or translation of user-created content.
- Automatic Chrome Web Store dashboard submission.
- Localized store screenshots, promotional tiles, or detailed listing copy.
- Human linguistic review of every generated translation in this iteration.
