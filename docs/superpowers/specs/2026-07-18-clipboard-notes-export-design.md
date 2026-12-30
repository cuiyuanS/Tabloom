# Clipboard Notes, Source Copy, And Export Design

## Goal

Extend the local selection clipboard with three related workflows: copy a saved selection together with its source, add a private note to a record, and export all records as Markdown or JSON. Preserve existing plain-copy behavior and keep every new field local to the browser.

## Copy With Source

Each record keeps the current plain-copy action. A second action copies this format:

```text
Selected text

Source: Page title
https://example.com/page
```

Chinese UI uses `来源：` and English UI uses `Source:`. Notes are not included, because a note is the user's private annotation rather than source content. The formatter is a pure function with tests for missing page titles and unsafe/malformed stored URLs. Stored records are already URL-validated, but the formatter treats values as plain text and never creates HTML.

## Notes

`ClipboardRecord` gains an optional `note` string. Notes are trimmed, capped at 2,000 characters, and normalized during storage reads so legacy records remain valid. Empty notes remove the field.

Both popup history and new-tab clipboard cards show a note icon. Clicking it opens an inline editor below that record with a textarea, character counter, Save, and Cancel. Existing notes appear beneath the selected text and can be edited or cleared. Saving routes through the service worker so note writes share the existing serialized clipboard mutation queue and cannot overwrite concurrent delete, pin, or restore operations.

## Export

The popup clipboard header and new-tab clipboard header expose one download icon. Clicking it opens a small format menu with Markdown and JSON.

- Markdown is human-readable and includes selection text, optional note, source title, source URL, color, pin state, and local timestamp.
- JSON is a versioned backup object: `{ version: 1, exportedAt, records }`. It contains the complete normalized records, including highlight anchors.

Exports include all records in the same order shown by the product: pinned records first, then remaining records newest-first. Files use a date-based name such as `tabloom-clipboard-2026-07-18.md`. Blob URLs are revoked immediately after the download starts. Text is escaped for Markdown structure, and JSON uses `JSON.stringify`; no record content is interpreted as HTML or code.

## Localization And Accessibility

All labels, tooltips, editor text, errors, and export format names are available in English and Simplified Chinese. Icon buttons use Lucide icons with `title` and `aria-label`. The inline editor keeps card dimensions stable, supports keyboard focus, and does not navigate to the source when clicked.

## Error Handling

- Note updates are optimistic; failures restore the previous record list and show an error toast.
- Clipboard copy failures use the existing copy error feedback.
- Export failures show a localized error and do not leave a Blob URL allocated.
- Invalid or oversized notes are rejected at both request validation and service boundaries.
- Legacy records without `note` remain valid.

## Security And Quality Review

After implementation, review the entire clipboard path for:

- untrusted storage values and schema validation;
- XSS or HTML interpretation in notes, exports, titles, and selected text;
- URL validation and exact-page navigation;
- race conditions across add, delete, restore, pin, and note update operations;
- Blob URL lifecycle and filename safety;
- Chrome permission scope and CSP compatibility;
- storage limits and oversized record behavior;
- persistent highlight restoration after record updates and deletes.

Run focused unit tests, the complete test suite, type checking, lint, formatting, production build, and real-Chrome smoke tests for copy-with-source, note editing, Markdown export, and JSON export.
