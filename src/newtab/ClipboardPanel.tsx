import {
  ClipboardList,
  Copy,
  Download,
  Link2,
  MessageSquareText,
  Pin,
  PinOff,
  Search,
  Trash2,
} from 'lucide-react';
import { useEffect, useState } from 'react';

import {
  filterClipboardRecords,
  groupClipboardRecords,
} from '../clipboard/clipboardLogic';
import type { NewTabMessages, AppLanguage } from '../i18n';
import type { ClipboardDateGroup, ClipboardRecord } from '../types';

interface ClipboardPanelProps {
  copy: NewTabMessages['clipboard'];
  language: AppLanguage;
  records: ClipboardRecord[];
  loading: boolean;
  onOpen: (record: ClipboardRecord) => void;
  onDelete: (record: ClipboardRecord) => void;
  onCopy: (record: ClipboardRecord) => void;
  onCopyWithSource: (record: ClipboardRecord) => void;
  onTogglePin: (record: ClipboardRecord) => void;
  onSaveNote: (id: string, note: string) => Promise<void>;
  onExport: (format: 'markdown' | 'json') => void;
}

function sourceLabel(record: ClipboardRecord): string {
  if (record.pageTitle.trim()) return record.pageTitle.trim();
  try {
    return new URL(record.url).hostname;
  } catch {
    return record.url;
  }
}

const timeFormatters = new Map<AppLanguage, Intl.DateTimeFormat>();
const dateFormatters = new Map<AppLanguage, Intl.DateTimeFormat>();

function getTimeFormatter(language: AppLanguage): Intl.DateTimeFormat {
  let formatter = timeFormatters.get(language);
  if (formatter === undefined) {
    formatter = new Intl.DateTimeFormat(language, {
      hour: 'numeric',
      minute: '2-digit',
    });
    timeFormatters.set(language, formatter);
  }
  return formatter;
}

function getDateFormatter(language: AppLanguage): Intl.DateTimeFormat {
  let formatter = dateFormatters.get(language);
  if (formatter === undefined) {
    formatter = new Intl.DateTimeFormat(language, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
    dateFormatters.set(language, formatter);
  }
  return formatter;
}

function formatTime(timestamp: number, language: AppLanguage): string {
  return getTimeFormatter(language).format(timestamp);
}

function formatDate(timestamp: number, language: AppLanguage): string {
  return getDateFormatter(language).format(timestamp);
}

function ClipboardRecordCard({
  copy,
  language,
  record,
  onOpen,
  onDelete,
  onCopy,
  onCopyWithSource,
  onTogglePin,
  onSaveNote,
}: Omit<ClipboardPanelProps, 'records' | 'loading' | 'onExport'> & {
  record: ClipboardRecord;
}): React.JSX.Element {
  const source = sourceLabel(record);
  const [editingNote, setEditingNote] = useState(false);
  const [note, setNote] = useState(record.note ?? '');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!editingNote && !saving) setNote(record.note ?? '');
  }, [editingNote, record.note, saving]);

  const toggleNoteEditor = (): void => {
    if (saving) return;
    if (editingNote) {
      setNote(record.note ?? '');
      setEditingNote(false);
      return;
    }
    setNote(record.note ?? '');
    setEditingNote(true);
  };

  const save = async (): Promise<void> => {
    setSaving(true);
    try {
      await onSaveNote(record.id, note);
      setEditingNote(false);
    } catch {
      // The parent reports the localized error toast.
    } finally {
      setSaving(false);
    }
  };

  return (
    <article
      className={`newtab-clipboard-record clipboard-color-${record.color}`}
    >
      <button
        className="newtab-clipboard-main"
        type="button"
        title={copy.openRecord(source)}
        onClick={() => onOpen(record)}
      >
        <span>{record.text}</span>
        <small>
          {source} · {formatTime(record.createdAt, language)}
        </small>
      </button>
      <div className="newtab-clipboard-actions">
        <button
          className="newtab-clipboard-action"
          type="button"
          title={copy.copyRecord(source)}
          aria-label={copy.copyRecord(source)}
          onClick={() => onCopy(record)}
        >
          <Copy aria-hidden="true" />
        </button>
        <button
          className="newtab-clipboard-action"
          type="button"
          title={copy.copyWithSource(source)}
          aria-label={copy.copyWithSource(source)}
          onClick={() => onCopyWithSource(record)}
        >
          <Link2 aria-hidden="true" />
        </button>
        <button
          className={
            record.isPinned
              ? 'newtab-clipboard-action is-pinned'
              : 'newtab-clipboard-action'
          }
          type="button"
          title={
            record.isPinned ? copy.unpinRecord(source) : copy.pinRecord(source)
          }
          aria-label={
            record.isPinned ? copy.unpinRecord(source) : copy.pinRecord(source)
          }
          onClick={() => onTogglePin(record)}
        >
          {record.isPinned ? (
            <PinOff aria-hidden="true" />
          ) : (
            <Pin aria-hidden="true" />
          )}
        </button>
        <button
          className="newtab-clipboard-action"
          type="button"
          title={record.note ? copy.editNote(source) : copy.addNote(source)}
          aria-label={
            record.note ? copy.editNote(source) : copy.addNote(source)
          }
          disabled={saving}
          onClick={toggleNoteEditor}
        >
          <MessageSquareText aria-hidden="true" />
        </button>
        <button
          className="newtab-clipboard-action danger"
          type="button"
          title={copy.deleteRecord(source)}
          aria-label={copy.deleteRecord(source)}
          onClick={() => onDelete(record)}
        >
          <Trash2 aria-hidden="true" />
        </button>
      </div>
      {record.note && !editingNote ? (
        <p className="newtab-clipboard-note">
          <strong>{copy.noteLabel}:</strong> {record.note}
        </p>
      ) : null}
      {editingNote ? (
        <div className="newtab-clipboard-note-editor">
          <label>
            <span>{copy.noteLabel}</span>
            <textarea
              maxLength={2000}
              disabled={saving}
              value={note}
              placeholder={copy.notePlaceholder}
              onChange={(event) => setNote(event.target.value)}
            />
          </label>
          <div>
            <span>{note.length}/2000</span>
            <button type="button" disabled={saving} onClick={() => setNote('')}>
              {copy.clearNote}
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => {
                setNote(record.note ?? '');
                setEditingNote(false);
              }}
            >
              {copy.cancelNote}
            </button>
            <button type="button" disabled={saving} onClick={() => void save()}>
              {copy.saveNote}
            </button>
          </div>
        </div>
      ) : null}
    </article>
  );
}

function DateGroup({
  copy,
  group,
  language,
  ...actions
}: Omit<ClipboardPanelProps, 'records' | 'loading' | 'onExport'> & {
  group: ClipboardDateGroup;
}): React.JSX.Element {
  return (
    <section className="newtab-clipboard-date-group">
      <h3>
        {group.key === 'pinned'
          ? copy.pinnedTitle
          : group.kind === 'today'
            ? copy.today
            : group.kind === 'yesterday'
              ? copy.yesterday
              : formatDate(group.date, language)}
      </h3>
      {group.records.map((record) => (
        <ClipboardRecordCard
          {...actions}
          copy={copy}
          key={record.id}
          language={language}
          record={record}
        />
      ))}
    </section>
  );
}

/** Displays complete local clipboard history in the new-tab side panel. */
export function ClipboardPanel({
  copy,
  language,
  records,
  loading,
  onExport,
  ...actions
}: ClipboardPanelProps): React.JSX.Element {
  const [query, setQuery] = useState('');
  const [pinnedOnly, setPinnedOnly] = useState(false);
  const filteredRecords = filterClipboardRecords(records, query, pinnedOnly);
  const filtering = query.trim().length > 0 || pinnedOnly;
  const groups = groupClipboardRecords(
    filteredRecords.filter((record) => !record.isPinned),
  );
  const pinnedRecords = filteredRecords.filter((record) => record.isPinned);
  return (
    <aside
      className="newtab-clipboard-panel"
      aria-labelledby="newtab-clipboard-title"
    >
      <header className="newtab-clipboard-heading">
        <div>
          <span className="eyebrow">{copy.title}</span>
          <h2 id="newtab-clipboard-title">
            {copy.count(filtering ? filteredRecords.length : records.length)}
          </h2>
        </div>
        <details className="newtab-clipboard-export">
          <summary title={copy.exportTitle} aria-label={copy.exportTitle}>
            <Download aria-hidden="true" />
          </summary>
          <div>
            <button type="button" onClick={() => onExport('markdown')}>
              {copy.exportMarkdown}
            </button>
            <button type="button" onClick={() => onExport('json')}>
              {copy.exportJson}
            </button>
          </div>
        </details>
      </header>
      {!loading && records.length > 0 ? (
        <div className="clipboard-tools">
          <label className="clipboard-search">
            <Search aria-hidden="true" />
            <input
              type="search"
              value={query}
              placeholder={copy.searchPlaceholder}
              aria-label={copy.searchPlaceholder}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
          <button
            className={`clipboard-pin-toggle${pinnedOnly ? ' active' : ''}`}
            type="button"
            aria-pressed={pinnedOnly}
            title={copy.pinnedTitle}
            onClick={() => setPinnedOnly((current) => !current)}
          >
            <Pin aria-hidden="true" />
            <span>{copy.pinnedTitle}</span>
          </button>
        </div>
      ) : null}
      <div className="newtab-clipboard-scroll">
        {loading ? (
          <div className="newtab-clipboard-empty">{copy.loading}</div>
        ) : records.length === 0 ? (
          <div className="newtab-clipboard-empty">
            <ClipboardList aria-hidden="true" />
            <span>{copy.empty}</span>
          </div>
        ) : filteredRecords.length === 0 ? (
          <div className="newtab-clipboard-empty">
            <Search aria-hidden="true" />
            <span>{copy.noSearchResults}</span>
          </div>
        ) : (
          <>
            {pinnedRecords.length > 0 ? (
              <DateGroup
                {...actions}
                copy={copy}
                group={{
                  key: 'pinned',
                  kind: 'date',
                  date: pinnedRecords[0]?.createdAt ?? 0,
                  records: pinnedRecords,
                }}
                language={language}
              />
            ) : null}
            {groups.map((group) => (
              <DateGroup
                {...actions}
                copy={copy}
                group={group}
                key={group.key}
                language={language}
              />
            ))}
          </>
        )}
      </div>
    </aside>
  );
}
