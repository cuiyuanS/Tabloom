# Compact Clipboard Layout Design

## Goal

Refine the existing clipboard popup UI around the approved B direction: a focused `Workspace / Clipboard` segmented view, with the clipboard entry and all history content visible only while the clipboard switch is enabled.

## Behavior

- The clipboard switch remains visible in Workspace preferences in both states.
- When disabled, the segmented control contains only `Workspace`; no Clipboard tab, history section, empty history state, count, or clipboard records are rendered.
- When enabled, the segmented control contains `Workspace` and `Clipboard`.
- Enabling the feature opens Workspace first; the user can then choose Clipboard explicitly.
- Disabling the feature immediately returns to Workspace and hides all clipboard content without deleting local records.
- Clipboard view keeps the current full-history behavior: date groups, source navigation, delete, and undo.
- The segmented control is keyboard accessible with native buttons and visible focus states.

## Layout Changes

Workspace is the compact default task surface:

1. Existing header and tab/group statistics remain unchanged.
2. Group Tabs remains the single primary action.
3. A short preferences block contains the clipboard switch first.
4. Remaining low-frequency settings are hidden behind a `More preferences` disclosure, collapsed by default and local to the popup session.

Clipboard is a focused history surface:

1. A back/Workspace control is not needed because the segmented control remains visible.
2. The view header shows `Clipboard history`, total count, and a compact empty state when no records exist.
3. Records keep current date grouping, color rails, source and delete actions, and independently scroll within the popup.
4. The view does not repeat the switch or the long preference list.

## Human-Friendly Details

- The disabled state explains that enabling the switch reveals the Clipboard tab, instead of showing a dead empty panel.
- The enabled Clipboard tab receives a subtle count badge only when records exist.
- Switching views preserves the popup scroll position and does not reload history unnecessarily.
- Empty history uses one concise line with a clipboard icon rather than a tall blank panel.
- Existing success check feedback, delete undo, color rails, keyboard focus, and reduced-motion behavior remain intact.

## Scope And Testing

Modify only popup state, popup components, popup styles, and popup/i18n copy. Keep content script, storage, background messages, and record contracts unchanged. Add tests for the enabled/disabled tab list, forced Workspace fallback when disabled, count badge visibility, and compact recent/history rendering. Run the full existing typecheck, lint, unit test, formatting, and build suite.
