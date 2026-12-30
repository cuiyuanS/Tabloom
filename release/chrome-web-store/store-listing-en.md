# Tabloom | Tab Organizer

## Product Name

Tabloom | Tab Organizer

## Short Description

Group tabs across windows, manage a focused new-tab workspace, and capture highlighted text in a private local clipboard.

## Detailed Description

Tabloom is a Chrome tab manager and new-tab workspace for people who keep dozens of tabs open. It groups tabs by website inside every Chrome window, brings tabs from all windows together in one focused new-tab command center, and helps you save pages for later, manage quick links, and capture selected text in a private local clipboard.

Organize tabs across every window

- Group open tabs by website domain inside each Chrome window from the dashboard, toolbar popup, shortcut, or right-click menu
- Optionally organize newly opened tabs automatically; this feature is disabled by default
- See tabs from every Chrome window in one new-tab workspace, filter by window, and click any tab to jump straight to it without opening a duplicate
- Drag tabs onto another website card to regroup them, create custom groups, pin and reorder group cards, or use the per-row Move to menu without dragging
- Ctrl/Cmd+click several tabs to move or save them together
- Detect duplicate pages while ignoring tracking parameters such as utm_*, www., trailing slashes, and HTTP/HTTPS differences, then remove duplicates with one click
- Close individual tabs or whole groups, with undo available from the toast
- Show localhost ports as separate groups so local development projects are easy to tell apart
- Optionally mirror custom groups onto native Chrome tab groups; Tabloom-created Chrome tab groups are session-scoped and are removed after a browser restart
- Keep an eye on Today's closed and saved counts plus a 7-day trend in the metrics rail, or toggle Focus mode to hide the side panels

Make every new tab useful

- Open the new-tab dashboard to review grouped tabs, quick links, saved pages, clipboard history, and settings together
- Press Ctrl+K to open the command palette and search open tabs, saved pages, and quick links, with keyboard navigation and match highlighting; press / to focus search
- Type > in the command palette to run actions such as close duplicates, archive stale saved items, freeze idle tabs, save the current windows as a session, toggle Focus mode, open recently closed tabs, or open settings
- Save named sessions that snapshot all open windows and restore them later as real Chrome windows
- Open the native side panel from the toolbar popup or new-tab header to review the current window's tabs by domain, search, jump, save, close, or freeze idle tabs
- Review Recently closed, which keeps up to 30 tabs and groups closed from Tabloom so you can restore them or save them for later

Save pages and keep quick links close

- Save pages for later in a queue and archive, with saved age labels and one-click archive for stale items
- Use bulk selection in Saved for later to archive, restore, or delete items (delete requires confirmation), and export the queue as Markdown
- Every "save for later" entry point (dashboard, popup, side panel, shortcut, and context menu) saves the current page without closing its tab and reports duplicate saves
- Keep Google, Baidu, and custom quick links on the new-tab page; edit names and URLs, reorder entries, view real site favicons, and import HTTP(S) links from the bookmarks bar (deduplicated, up to 50)
- Save the current page to Quick Links from the toolbar popup

Capture what matters with the selection clipboard

- Select text on ordinary HTTP or HTTPS pages, choose one of five highlighter colors, and Tabloom automatically copies the text and saves it locally
- Highlights remember the exact page URL, XPath, and surrounding text context and are restored on a best-effort basis when you return to the same URL
- Review clipboard history grouped by today, yesterday, or date, with search and a pinned-only filter
- Copy any saved selection again, copy it with its page title and source URL, add a local note, or pin up to five important records (pinning a sixth releases the oldest pin)
- Delete records with undo, open the source page, or export clipboard history as Markdown or JSON
- Turn the selection clipboard on or off at any time, pause it per site from the right-click menu, and keep clipboard records local. Clipboard capture does not run on restricted Chrome pages, input fields, textareas, editable areas, or in incognito windows

Personalize and stay in control

- Customize ignored domains, blocked domains, group names, freeze exceptions, paused clipboard sites, language, theme, and four accent colors
- Optionally discard idle tabs using Chrome's native tab-discarding API after 15, 30, 60, or 120 minutes, or freeze idle tabs in the current window from the popup, context menu, or shortcut; this feature is disabled by default
- Review active keyboard shortcuts and open Chrome's shortcut settings from Options: Alt+Shift+S saves the current page, Alt+Shift+G groups the current window, Alt+Shift+F freezes idle tabs, and Alt+Shift+T opens the dashboard
- Replay the three-step onboarding tour anytime from Options
- Back up settings, rules, quick links, custom groups, saved pages, and named sessions as JSON and import them with confirmation; restore defaults at any time
- Available in 55 Chrome UI languages, including English and Simplified Chinese

Important limitations

- Highlight restoration is best effort and may fail if a website substantially changes its content, DOM, or URL structure.
- The selection clipboard only runs on ordinary HTTP/HTTPS pages and excludes input fields, textareas, editable areas, and restricted Chrome pages.
- Automatic tab freezing uses Chrome's native discard API: discarded tabs reload when selected, and exact scroll position or unsaved state restoration depends on the website and Chrome.
- Clipboard history is limited to 500 records, Recently closed keeps up to 30 entries, up to 5 selections can be pinned, and bookmark import adds up to 50 quick links.

Why install Tabloom?
Tabloom reduces the time spent hunting through crowded Chrome windows and manually reorganizing tabs. The new-tab command center keeps active tabs, saved pages, quick links, clipboard records, and settings in one place, while the selection clipboard is useful for research, development, writing, studying, and everyday browsing.

Privacy and local data
All core logic runs locally inside Chrome. Tabloom has no backend and makes no external API calls; it does not send your browsing history, tab titles, URLs, selected text, notes, or clipboard records to the developer. Settings, rules, quick links, custom groups, and saved pages use chrome.storage.sync and may be synchronized by Chrome according to your Google account settings. Clipboard records, named sessions, recently closed entries, stats, onboarding state, and daily activity data use chrome.storage.local or chrome.storage.session and are not sent anywhere. Markdown and JSON exports are generated locally in your browser. Bookmarks are read only when you explicitly import bookmarks-bar links into Quick Links, and bookmark folders are created only when you explicitly export a group.

## Category

Productivity

## Homepage URL

https://github.com/cuiyuanS/Tabloom

## Support URL

https://github.com/cuiyuanS/Tabloom/issues

## Privacy Policy URL

https://github.com/cuiyuanS/Tabloom/blob/main/PRIVACY.md

## Single-Purpose Statement

Tabloom provides one integrated browser-workspace purpose: organizing tabs across Chrome windows and helping users capture and return to useful browsing content from the new-tab page.

## Permission Justifications

- alarms: Periodically checks for inactive tabs when the optional automatic tab-discarding feature is enabled, and schedules a short local timer to clear the toolbar badge after feedback.
- bookmarks: Reads the bookmarks-bar subtree only when the user clicks "Import from bookmarks bar" to turn HTTP(S) bookmarks into quick links, and creates a bookmarks folder only when the user clicks "Export as a bookmarks folder" on a group card.
- clipboardWrite: Writes a user-selected passage or a clipboard-history item the user explicitly chooses to copy to the system clipboard.
- contextMenus: Adds right-click page actions to save the current page for later, pause or resume the selection clipboard for the current site, freeze idle tabs in the current window, and group tabs in the current window.
- favicon: Displays site icons locally for user-added quick links and tabs in the side panel through Chrome's local _favicon/ service; no URLs are sent to any external server and a letter fallback is shown when an icon is unavailable.
- scripting: Injects the selection-clipboard content script into HTTP/HTTPS tabs that were already open when the extension is installed or updated, so the user does not have to reload existing pages.
- sidePanel: Displays Tabloom's native side panel when the user clicks "Open sidebar" in the toolbar popup or new-tab header.
- storage: Stores synchronized workspace preferences, rules, quick links, custom groups, and saved pages in chrome.storage.sync; local clipboard history, named sessions, recently closed entries, stats, and onboarding state in chrome.storage.local; and session-scoped tab activity timestamps in chrome.storage.session.
- tabGroups: Creates, names, colors, updates, and removes Chrome tab groups used to organize tabs by site and mirrors custom groups to native Chrome tab groups when the user enables that option.
- tabs: Reads tab titles, URLs, window membership, and activity state so Tabloom can display, focus, deduplicate, close, group, save, and optionally discard tabs at the user's direction.
- HTTP/HTTPS host access (all http:// and https:// pages): Runs the selection-clipboard helper on ordinary web pages so users can capture selected text and Tabloom can display or attempt to restore locally saved highlights. This access does not include Chrome internal or other restricted pages.

## Published URL

Chrome Web Store review and rollout can lag behind the latest release. For the newest packaged version, use the GitHub latest release: https://github.com/cuiyuanS/Tabloom/releases

https://chromewebstore.google.com/detail/ljhcfhoahkhngdmgpgpldaacdgimifbh
