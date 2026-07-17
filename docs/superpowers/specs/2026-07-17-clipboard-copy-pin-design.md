# Clipboard Copy And Pin Design

## Goal

Add one-click recopy and important-selection pinning to every existing clipboard history surface.

## Decisions

- `ClipboardRecord` gains `isPinned`, defaulting to `false` for legacy records.
- At most five records may be pinned. Pinning a sixth automatically unpins the oldest pinned record without deleting it.
- Pinned records render in a dedicated top section; unpinned records retain their date groups.
- Copy uses the system clipboard only and never opens the source URL. Success and failure use existing toast feedback.
- Popup and new-tab panels share the same runtime messages and local storage mutations.

## Scope

Extend the record model, local service, typed runtime messages, popup controller, new-tab state, both history renderers, bilingual copy, and tests. Keep page selection, source navigation, and storage location unchanged.
