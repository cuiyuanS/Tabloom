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

## Reserved Behavior

Auto Group New Tabs persists as a preference only. The MVP does not register `tabs.onCreated`, `tabs.onUpdated`, or `tabs.onMoved` listeners.
