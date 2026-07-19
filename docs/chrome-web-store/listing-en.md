# Tabloom | Tab Organizer

## Product Name

Tabloom | Tab Organizer

## Short Description

Group tabs across windows, manage a focused new-tab workspace, and capture highlighted text in a private local clipboard.

## Detailed Description

Tabloom is a Chrome tab management extension built for users who keep dozens of tabs open. It groups tabs by website domain within each Chrome window, while the new-tab homepage aggregates tabs from every window so you can locate pages centrally. Find pages quickly, clear duplicate tabs, and keep browser clutter under control.

If you constantly juggle piles of work references, development projects, streaming videos, social media feeds, and search results, Tabloom keeps all your browsing neatly structured in one focused new-tab command center.

## Core Features

- Enable automatic grouping of newly opened tabs by website domain within each Chrome window from settings; this feature is disabled by default
- Instantly locate and jump between tabs in any browser window without opening duplicates
- Detect and remove duplicate web pages, close individual tabs, or close whole groups
- Save tabs for later reading in a queue with active and archived views
- Enable automatic idle tab discarding from settings to reduce Chrome memory usage with Chrome's native tab-discarding API; this feature is disabled by default
- Use quick links for Google, Baidu, and custom websites from the new-tab homepage
- Open the homepage command center to see grouped tabs, quick links, saved-for-later pages, the clipboard panel, and settings access together
- Visibly display https://localhost ports to distinguish local development environments
- Customize domain grouping rules, ignored and blocked domains, group names, language, theme, and accent color
- Select text on ordinary HTTP/HTTPS pages, choose a color, and automatically copy and save the selection locally
- Keep persistent highlights using the page URL, XPath, and text context on a best-effort basis
- Review clipboard history by Today, Yesterday, or date; delete records, undo a deletion, or open the source page
- Re-copy any saved selection with one click and pin up to five records
- Add local notes, or copy a selection together with its page title and source URL
- Export the local clipboard as Markdown or JSON
- Use the full interface in Chinese or English

Clipboard capture excludes Chrome internal or other restricted pages, the Chrome Web Store, input fields, textareas, and other editable fields. Highlight restoration can fail when a page's DOM changes or the same URL no longer contains the original text.

## Why Install Tabloom?

Tabloom does far more than tidy your tab layout: it helps reduce the time spent hunting for pages and manually reorganizing windows. When enabled, its auto-sorting feature can organize newly opened links as you browse. The homepage command center puts tabs, quick links, saved pages, clipboard history, and settings in one place. When enabled, native tab suspension uses Chrome's built-in engine to free RAM from unused background tabs without closing them.

All core logic runs locally inside your browser. Tabloom has no backend or external API and never transmits your browsing history, tab titles, URLs, selected text, or clipboard records to the developer. Workspace settings, quick links, and saved pages use Chrome storage and may be handled by Chrome Sync according to your account settings. Clipboard records use local Chrome storage only, are not synced, and are limited to 500 records. Markdown and JSON exports are generated locally in the browser.

## Privacy and Local Data

Tabloom runs inside the Chrome extension and keeps the selection clipboard private to the current browser profile. Selected text, page metadata, highlight colors, timestamps, notes, and URL/XPath/text-context anchors stay in local Chrome storage. No external server receives this data.

## Single-Purpose Statement

Tabloom provides one integrated browser-workspace purpose: organizing tabs across Chrome windows and helping users capture and return to useful browsing content from the new-tab page.

## Permission Justifications

- alarms: Periodically checks for inactive tabs when the optional automatic tab-discarding feature is enabled.
- clipboardWrite: Writes a user-confirmed text selection, or a clipboard-history item the user chooses to copy again, to the system clipboard.
- scripting: Injects the selection-clipboard helper into eligible HTTP/HTTPS tabs that were already open when the extension was first installed.
- storage: Stores workspace preferences, quick links, saved pages, session-scoped activity timestamps, and the local selection clipboard using the appropriate Chrome storage areas.
- tabGroups: Creates, names, colors, updates, and removes Chrome tab groups used to organize tabs by site.
- tabs: Reads tab titles, URLs, window membership, and activity state so Tabloom can display, focus, deduplicate, close, group, and optionally discard tabs at the user's direction.
- HTTP/HTTPS host access (all http:// and https:// pages): Runs the selection helper on ordinary web pages so users can capture selected text and Tabloom can display or attempt to restore locally saved highlights. This access does not include Chrome internal or other restricted pages.

## Published URL

Chrome Web Store review and rollout can lag behind the latest release. For the newest packaged version, use the GitHub latest release: https://github.com/cuiyuanS/Tabloom/releases

https://chromewebstore.google.com/detail/ljhcfhoahkhngdmgpgpldaacdgimifbh
