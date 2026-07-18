# Tabloom Manual QA

## Installation

1. Run `npm run build`.
2. Open `chrome://extensions` in Chrome.
3. Enable Developer mode and load the repository's `dist` directory.
4. Confirm the extension has no manifest or service-worker errors.

## Acceptance Cases

1. Open `mail.google.com`, `docs.google.com`, and `google.com/search`, then run Group Tabs. Confirm all three tabs enter one group titled Google.
2. Open multiple `github.com` pages and confirm they enter one group titled GitHub.
3. Open `zhihu.com` and `bilibili.com`; confirm their group titles use the known-name mapping.
4. Run grouping twice and confirm each domain receives the same color both times.
5. Enable Collapse Groups, run grouping, and confirm created groups are collapsed.
6. Disable Collapse Groups, run grouping, and confirm created groups remain expanded.
7. Close and reopen the popup and confirm settings persist through `chrome.storage.sync`.
8. Confirm `chrome://` pages, the New Tab page, and other URLs without a registrable domain are skipped without failing the operation.
9. Confirm the popup shows a loading state, success feedback, current tab count, and candidate group count.
10. Switch the operating-system color scheme and confirm the popup remains legible in light and dark modes.

## Selection Clipboard

1. Build and reload the extension, open a normal HTTP or HTTPS article, select a short sentence, and confirm the five-color palette appears near the selection.
2. Choose yellow, green, blue, pink, and purple in turn. Confirm the current selection receives the matching translucent highlight and the system clipboard contains the normalized text.
3. Open the popup and confirm Selection Clipboard is enabled by default, the latest record appears under Recent copies, and its source title/time/color rail are readable.
4. Select text in an input, textarea, contenteditable region, or a Chrome internal page and confirm no palette appears.
5. Select more than 5,000 characters and confirm a concise limit message appears without changing the page.
6. Disable Selection Clipboard in the popup. Confirm the history section disappears, existing records remain stored, and open pages stop responding without a reload.
7. Re-enable the setting and confirm history returns. Open View all and verify Today, Yesterday, and older localized date groups, newest-first order, independent scrolling, and the back button.
8. Delete a record, confirm it disappears immediately, then use Undo before the toast expires and confirm it returns in chronological position.
9. Click a history card's source action when the exact URL is already open and confirm Chrome focuses that tab/window; close it and confirm the next click opens a new tab.
10. Reload the exact source URL and confirm saved highlights are restored; change the query string and confirm exact-URL records are not restored there.
11. Switch English/Chinese and light/dark themes; verify labels, dates, focus rings, icon tooltips, empty states, and reduced-motion behavior.
12. With Selection Clipboard disabled, confirm the popup shows only the Workspace tab and the switch explanation; no Clipboard tab, count badge, history, or empty state is present.
13. Enable Selection Clipboard and confirm the Clipboard tab appears, Workspace remains selected, and the Clipboard count badge appears only after at least one record exists.
14. Click Clipboard and confirm the view has a compact header, no repeated switch or long preferences list, and an independently scrolling history region.
15. Reopen the popup and confirm the three remaining preferences are directly visible below the clipboard switch; no More preferences disclosure is present.
16. In Clipboard history, click Copy on a record and confirm it is written to the system clipboard without opening a page.
17. Pin records from both the popup and new-tab panel. Confirm pinned records appear in a dedicated section above date groups, and pinning a sixth record automatically unpins the oldest pinned record while keeping all six records.
18. Use Tab and Enter/Space to navigate the segmented tabs, switch, preference toggles, history source, delete, and Undo controls with visible focus.
19. Reload the unpacked extension while a web page is already open, select text without refreshing the page, and confirm the color palette is reinjected and visible.
20. On `https://baijiahao.baidu.com/s?id=1870989029532193003&wfr=spider&for=pc`, select an article sentence, choose a color, reload the exact URL, and confirm the sentence receives the same color.
21. Repeat the same flow on `https://blog.csdn.net/csdnnews/article/details/162867530?spm=1000.2115.3001.5927`.
22. Select identical text in two different positions and verify prefix/suffix context restores the intended occurrence; change the query string and verify the highlight does not restore.
23. Delete a saved record, reopen the exact URL, and confirm its highlight is not restored; records created before persistent anchors remain readable and do not cause errors.
24. Use Copy with source and confirm the clipboard contains the selected text, localized Source/来源 label, page title, and full URL while a private note is excluded.
25. Add, edit, clear, and re-add a note up to 2,000 characters; confirm it persists in both popup and new-tab history without changing the highlight anchor.
26. Export Markdown and JSON. Confirm Markdown safely escapes webpage text and contains notes/source metadata; confirm JSON has `version: 1` and complete records including anchors.
27. Restart the extension service worker or trigger reinjection repeatedly, then select one sentence and confirm exactly one palette and one new record appear.

## New Tab Clipboard And Settings

1. Open a new tab with clipboard enabled and confirm the right-side Clipboard panel appears above Reading queue with full date-grouped history.
2. Confirm the panel shows a compact empty state when no records exist and does not change the main domain workspace layout.
3. Use source, delete, and Undo actions in the homepage panel; verify exact-URL focus/new-tab navigation and chronological restoration.
4. Disable clipboard in the Options page, save, return to the new tab, and confirm the panel disappears without deleting stored history.
5. Re-enable clipboard in Options, save, and confirm the panel returns after a refresh or settings change event.
6. Click Copy and Pin actions in the panel and confirm success feedback, local persistence after reopening the tab, and source navigation still work from the record body.
7. Click the new-tab header settings icon and confirm it opens the existing Options page; verify light/dark themes and English/Chinese labels.
8. Resize the new-tab page below 820px and confirm the clipboard panel stacks above Reading queue, remains scrollable, and does not overlap the domain workspace.

## New Tab Dashboard

1. Click Chrome's plus button and confirm Tabloom replaces the default new-tab page.
2. Open web tabs across two Chrome windows and confirm the dashboard reports both windows.
3. Confirm subdomains such as `docs.google.com` and non-inbox `mail.google.com` pages appear under Google.
4. Confirm Gmail inbox, X home, YouTube home, LinkedIn feed, and the GitHub root page appear under Launchpads.
5. Open `localhost` on two ports and confirm each port receives its own group.
6. Open the same exact URL twice and verify both global and group-level duplicate cleanup retain one copy.
7. Focus a tab in another window and confirm Chrome brings that window forward.
8. Close one tab, close a domain group, expand a group beyond eight items, and verify the dashboard refreshes after each action.
9. Save a tab for later and confirm the source tab closes and the item appears in Queue.
10. Complete a saved item, search it in Archive, restore it, and permanently delete it.
11. Open multiple Tabloom pages and verify Close extras preserves the currently visible dashboard.
12. Verify the layout at wide and narrow window sizes and under light and dark operating-system themes.

## Automatic Grouping

1. Enable Automatic Grouping and confirm the current window is organized immediately without clicking Group Tabs.
2. Open a new website and confirm the tab enters a new domain group after its URL loads.
3. Open another page on the same registrable domain and confirm it joins the existing group.
4. Open two same-domain tabs quickly and confirm only one group is created.
5. Confirm pinned tabs, `chrome://` pages, and extension pages are not grouped.
6. Navigate a tab from Google to another domain such as `douyin.com` and confirm it leaves the Google group and moves into a correctly named domain group.
7. Disable Automatic Grouping and confirm newly opened tabs remain ungrouped.
8. Re-enable Automatic Grouping, open a new normal Chrome window, then navigate its first tab to a website and confirm it is grouped without opening the popup or clicking Group Tabs.
9. Restart Chrome with Automatic Grouping enabled and confirm Tabloom-created groups from the previous session are removed while user-created groups remain intact.
10. Enable Collapse Groups, open another website with Automatic Grouping enabled, and confirm the automatically created group still starts expanded; manual Group Tabs should continue honoring Collapse Groups.
11. After restart cleanup completes, open or navigate a new web tab and confirm Automatic Grouping still creates an expanded group for it.

## Quick Launch

1. Open a new tab and confirm Google and Baidu appear above Open tabs by domain.
2. Click each default shortcut and confirm it opens the expected website in a new tab.
3. Add a custom name and URL without a protocol, then confirm it is normalized to HTTPS and persists after reopening the dashboard.
4. Try an invalid URL and a duplicate URL and confirm each shows an inline error without changing the saved list.
5. Delete a custom shortcut and confirm it disappears from `chrome.storage.sync` and the dashboard.
6. Verify the launch strip and manager dialog in English and Chinese, at desktop and mobile widths, and in light and dark themes.

## Automatic Tab Freezing

1. Enable Automatic Tab Freezing in Preferences and confirm the setting persists after reopening the popup.
2. For manual testing, temporarily shorten `AUTO_FREEZE_INACTIVE_MS`, leave an ordinary HTTPS tab inactive, and confirm Chrome marks it discarded after an alarm check.
3. Return to the discarded tab and confirm Chrome reloads it without creating or closing a tab.
4. Confirm active, pinned, audible, already discarded, and non-auto-discardable tabs are skipped.
5. Confirm `chrome://`, extension, and other non-HTTP(S) pages are skipped.
6. Open a new tab after the threshold has elapsed and confirm it receives a fresh timestamp instead of being discarded immediately.
7. Disable Automatic Tab Freezing and confirm later alarm checks do not discard tabs.
8. Restore the 30-minute threshold after manual testing and note that exact scroll and unsaved-state restoration is site-dependent.

## Domain Rules Options

1. Open the popup and use the settings icon to open the Options page.
2. Add `localhost:5173` to Ignored domains and confirm it is stored as `localhost`.
3. Add `youtube.com` to Blocked domains and confirm YouTube tabs no longer join groups.
4. Add `https://chat.openai.com/` with the group name `OpenAI` and confirm the normalized rule persists after reopening Options.
5. Confirm invalid domains and duplicates show inline errors without changing the saved settings.
6. Remove a rule, reset unsaved changes, then save another change and confirm `chrome.storage.sync` persistence.
7. Verify the Options layout in English and Chinese at desktop and narrow widths, in light and dark modes.

## Appearance

1. Leave Color mode on Browser and switch the browser or operating-system light/dark preference. Confirm Popup, New Tab, and Options update without reloading.
2. Select Light and Dark explicitly and confirm they override the browser preference on all extension pages.
3. Save each accent color and confirm teal, blue, coral, and violet update buttons, focus rings, selected controls, and brand marks while error/success colors remain distinct.
4. Reopen Chrome and confirm theme mode and accent persist through `chrome.storage.sync`.
