# Tabloom Chrome Web Store Listing

## Product Name

Tabloom

## Short Description

Group tabs across windows, manage a focused new-tab workspace, and capture highlighted text in a private local clipboard.

## Detailed Description

Tabloom turns Chrome's new-tab page into a focused command center for organizing open tabs, returning to saved pages, and keeping useful selections close at hand.

### Organize Every Window

See tabs from all Chrome windows in one domain-grouped workspace. Jump to an existing tab without opening a duplicate, find exact duplicate URLs, close individual tabs or entire groups, and optionally keep newly opened tabs grouped automatically. Tabloom can also use Chrome's native tab-discarding behavior to release memory from inactive tabs without closing them.

### Make Every New Tab Useful

Open a new tab to reach grouped tabs, quick links, launchpads for frequently used sites, and a reading queue for pages saved for later. Configure ignored domains, blocked domains, custom group names, language, color theme, and other workspace preferences from the extension's settings.

### Capture What Matters

Select text on an ordinary HTTP or HTTPS page, choose a highlight color, and Tabloom copies the selection while saving it to a private local history. Review selections from the new-tab workspace or toolbar panel, add local notes, pin important records, copy a selection with its page title and source URL, and export Markdown or JSON backups. Tabloom stores at most 500 selection records in `chrome.storage.local`; this clipboard history does not use Chrome sync and is not uploaded to an external service.

When you reopen the same complete URL, Tabloom attempts to restore saved highlights using locally stored XPath and text-context anchors. Restoration is not guaranteed after a site restructures its DOM or substantially changes the page. Selection capture and highlight restoration are restricted to HTTP and HTTPS pages; Chrome internal pages, the Chrome Web Store, and other restricted pages are not supported.

## Privacy and Local Data

Tabloom runs inside the Chrome extension and has no author-operated backend. It does not send browsing history, tab titles, URLs, selected text, or clipboard records to the author.

Settings, quick links, and saved pages use `chrome.storage.sync`, so Chrome may synchronize that data between browsers when the user enables Chrome Sync. Inactive-tab timestamps use session storage and expire with the browser session. Selected text, page metadata, colors, timestamps, notes, and highlight anchors remain in `chrome.storage.local`, with a maximum of 500 clipboard records. Local Markdown and JSON exports are generated in the browser.

## Single-Purpose Statement

Tabloom provides one integrated browser-workspace purpose: organizing tabs across Chrome windows and helping users capture and return to useful browsing content from the new-tab page.

## Permission Justifications

- `alarms`: Periodically checks for inactive tabs when the optional automatic tab-discarding feature is enabled.
- `clipboardWrite`: Writes a user-confirmed text selection, or a clipboard-history item the user chooses to copy again, to the system clipboard.
- `scripting`: Injects the selection-clipboard helper into eligible HTTP/HTTPS tabs that were already open when the extension was first installed.
- `storage`: Stores workspace preferences, quick links, saved pages, session-scoped activity timestamps, and the local selection clipboard using the appropriate Chrome storage areas.
- `tabGroups`: Creates, names, colors, updates, and removes Chrome tab groups used to organize tabs by site.
- `tabs`: Reads tab titles, URLs, window membership, and activity state so Tabloom can display, focus, deduplicate, close, group, and optionally discard tabs at the user's direction.
- HTTP/HTTPS host access (`http://*/*`, `https://*/*`): Runs the selection helper on ordinary web pages so users can capture selected text and Tabloom can display or attempt to restore locally saved highlights. This access does not include Chrome internal or other restricted pages.

## Published URL

https://chromewebstore.google.com/detail/ljhcfhoahkhngdmgpgpldaacdgimifbh?utm_source=item-share-cb
