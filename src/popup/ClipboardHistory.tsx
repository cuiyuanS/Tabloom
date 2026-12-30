import {
  ClipboardList,
  Copy,
  Download,
  Link2,
  LoaderCircle,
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
import type { ClipboardMessages, AppLanguage } from '../i18n';
import type { ClipboardDateGroup, ClipboardRecord } from '../types';
import { getRecentClipboardRecords } from './clipboardHistoryLogic';
import type { ClipboardView } from './clipboardStore';

interface ClipboardHistoryProps {
  copy: ClipboardMessages;
  language: AppLanguage;
  records: ClipboardRecord[];
  view: ClipboardView;
  isLoading: boolean;
  onViewChange: (view: ClipboardView) => void;
  onOpen: (url: string) => void;
  onDelete: (id: string) => void;
  onCopy: (record: ClipboardRecord) => void;
  onCopyWithSource: (record: ClipboardRecord) => void;
  onTogglePin: (record: ClipboardRecord) => void;
  onSaveNote: (id: string, note: string) => Promise<void>;
  onExport: (format: 'markdown' | 'json') => void;
}

function getSourceLabel(record: ClipboardRecord): string {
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
      month: 'long',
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

function HistoryCard({
  copy,
  language,
  record,
  onOpen,
  onDelete,
  onCopy,
  onCopyWithSource,
  onTogglePin,
  onSaveNote,
}: {
  copy: ClipboardMessages;
  language: AppLanguage;
  record: ClipboardRecord;
  onOpen: (url: string) => void;
  onDelete: (id: string) => void;
  onCopy: (record: ClipboardRecord) => void;
  onCopyWithSource: (record: ClipboardRecord) => void;
  onTogglePin: (record: ClipboardRecord) => void;
  onSaveNote: (id: string, note: string) => Promise<void>;
}): React.JSX.Element {
  const source = getSourceLabel(record);
  const [editingNote, setEditingNote] = useState(false);
  const [note, setNote] = useState(record.note ?? '');
  const [savingNote, setSavingNote] = useState(false);

  useEffect(() => {
    if (!editingNote && !savingNote) setNote(record.note ?? '');
  }, [editingNote, record.note, savingNote]);

  const toggleNoteEditor = (): void => {
    if (savingNote) return;
    if (editingNote) {
      setNote(record.note ?? '');
      setEditingNote(false);
      return;
    }
    setNote(record.note ?? '');
    setEditingNote(true);
  };

  const saveNote = async (): Promise<void> => {
    setSavingNote(true);
    try {
      await onSaveNote(record.id, note);
      setEditingNote(false);
    } catch {
      // The controller reports the localized failure notice.
    } finally {
      setSavingNote(false);
    }
  };

  return (
    <article className={`clipboard-card clipboard-color-${record.color}`}>
      <button
        className="clipboard-card-body"
        type="button"
        title={copy.openRecord(source)}
        onClick={() => onOpen(record.url)}
      >
        <span className="clipboard-text">{record.text}</span>
        <span className="clipboard-meta">
          <span className="clipboard-source">{source}</span>
          <span aria-hidden="true">·</span>
          <time dateTime={new Date(record.createdAt).toISOString()}>
            {formatTime(record.createdAt, language)}
          </time>
        </span>
      </button>
      <button
        className="clipboard-icon-button"
        type="button"
        title={copy.copyRecord(source)}
        aria-label={copy.copyRecord(source)}
        onClick={() => onCopy(record)}
      >
        <Copy aria-hidden="true" />
      </button>
      <button
        className="clipboard-icon-button"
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
            ? 'clipboard-icon-button is-pinned'
            : 'clipboard-icon-button'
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
        className="clipboard-icon-button"
        type="button"
        title={record.note ? copy.editNote(source) : copy.addNote(source)}
        aria-label={record.note ? copy.editNote(source) : copy.addNote(source)}
        disabled={savingNote}
        onClick={toggleNoteEditor}
      >
        <MessageSquareText aria-hidden="true" />
      </button>
      <button
        className="clipboard-icon-button clipboard-delete-button"
        type="button"
        title={copy.deleteRecord(source)}
        aria-label={copy.deleteRecord(source)}
        onClick={() => onDelete(record.id)}
      >
        <Trash2 aria-hidden="true" />
      </button>
      {record.note && !editingNote ? (
        <p className="clipboard-note">
          <strong>{copy.noteLabel}:</strong> {record.note}
        </p>
      ) : null}
      {editingNote ? (
        <div className="clipboard-note-editor">
          <label>
            <span>{copy.noteLabel}</span>
            <textarea
              maxLength={2000}
              disabled={savingNote}
              value={note}
              placeholder={copy.notePlaceholder}
              onChange={(event) => setNote(event.target.value)}
            />
          </label>
          <div className="clipboard-note-actions">
            <span>{note.length}/2000</span>
            <button
              type="button"
              disabled={savingNote}
              onClick={() => setNote('')}
            >
              {copy.clearNote}
            </button>
            <button
              type="button"
              disabled={savingNote}
              onClick={() => {
                setNote(record.note ?? '');
                setEditingNote(false);
              }}
            >
              {copy.cancelNote}
            </button>
            <button
              type="button"
              disabled={savingNote}
              onClick={() => void saveNote()}
            >
              {copy.saveNote}
            </button>
          </div>
        </div>
      ) : null}
    </article>
  );
}

function DateGroups({
  copy,
  language,
  groups,
  onOpen,
  onDelete,
  onCopy,
  onCopyWithSource,
  onTogglePin,
  onSaveNote,
}: {
  copy: ClipboardMessages;
  language: AppLanguage;
  groups: ClipboardDateGroup[];
  onOpen: (url: string) => void;
  onDelete: (id: string) => void;
  onCopy: (record: ClipboardRecord) => void;
  onCopyWithSource: (record: ClipboardRecord) => void;
  onTogglePin: (record: ClipboardRecord) => void;
  onSaveNote: (id: string, note: string) => Promise<void>;
}): React.JSX.Element {
  return (
    <div className="clipboard-groups">
      {groups.map((group) => (
        <section className="clipboard-date-group" key={group.key}>
          <h3>
            {group.key === 'pinned'
              ? copy.pinnedTitle
              : group.kind === 'today'
                ? copy.today
                : group.kind === 'yesterday'
                  ? copy.yesterday
                  : formatDate(group.date, language)}
          </h3>
          <div className="clipboard-record-list">
            {group.records.map((record) => (
              <HistoryCard
                copy={copy}
                key={record.id}
                language={language}
                onCopy={onCopy}
                onCopyWithSource={onCopyWithSource}
                onDelete={onDelete}
                onOpen={onOpen}
                onSaveNote={onSaveNote}
                onTogglePin={onTogglePin}
                record={record}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

/** Renders the recent clipboard section and the in-popup full history view. */
export function ClipboardHistory({
  copy,
  language,
  records,
  view,
  isLoading,
  onViewChange,
  onOpen,
  onDelete,
  onCopy,
  onCopyWithSource,
  onTogglePin,
  onSaveNote,
  onExport,
}: ClipboardHistoryProps): React.JSX.Element {
  const [query, setQuery] = useState('');
  const [pinnedOnly, setPinnedOnly] = useState(false);
  const renderGroups = (groups: ClipboardDateGroup[]) => (
    <DateGroups
      copy={copy}
      groups={groups}
      language={language}
      onCopy={onCopy}
      onCopyWithSource={onCopyWithSource}
      onDelete={onDelete}
      onOpen={onOpen}
      onSaveNote={onSaveNote}
      onTogglePin={onTogglePin}
    />
  );

  if (view === 'history') {
    const filtering = query.trim().length > 0 || pinnedOnly;
    const filteredRecords = filterClipboardRecords(records, query, pinnedOnly);
    return (
      <section
        className="clipboard-history-view"
        aria-labelledby="clipboard-history-title"
      >
        <header className="clipboard-history-header">
          <div>
            <h2 id="clipboard-history-title">{copy.historyTitle}</h2>
            <span>
              {copy.recordCount(
                filtering ? filteredRecords.length : records.length,
              )}
            </span>
          </div>
          <details className="clipboard-export-menu">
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
        {!isLoading && records.length > 0 ? (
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
        {isLoading ? (
          <div className="clipboard-empty-state">
            <LoaderCircle className="clipboard-spinner" aria-hidden="true" />
          </div>
        ) : records.length === 0 ? (
          <div className="clipboard-empty-state">
            <ClipboardList aria-hidden="true" />
            <span>{copy.empty}</span>
          </div>
        ) : filteredRecords.length === 0 ? (
          <div className="clipboard-empty-state">
            <Search aria-hidden="true" />
            <span>{copy.noSearchResults}</span>
          </div>
        ) : (
          <div className="clipboard-history-scroll">
            {filteredRecords.some((record) => record.isPinned)
              ? renderGroups([
                  {
                    key: 'pinned',
                    kind: 'date',
                    date: filteredRecords[0]?.createdAt ?? 0,
                    records: filteredRecords.filter(
                      (record) => record.isPinned,
                    ),
                  },
                ])
              : null}
            {renderGroups(
              groupClipboardRecords(
                filteredRecords.filter((record) => !record.isPinned),
              ),
            )}
          </div>
        )}
      </section>
    );
  }

  const recentRecords = getRecentClipboardRecords(records);
  return (
    <section
      className="clipboard-recent"
      aria-labelledby="clipboard-recent-title"
    >
      <header className="clipboard-section-header">
        <h2 id="clipboard-recent-title">{copy.recentTitle}</h2>
        {records.length > 3 ? (
          <button
            className="clipboard-view-all"
            type="button"
            onClick={() => onViewChange('history')}
          >
            {copy.viewAll}
            <span aria-hidden="true">→</span>
          </button>
        ) : null}
      </header>
      {isLoading ? (
        <div className="clipboard-empty-state is-compact">
          <LoaderCircle className="clipboard-spinner" aria-hidden="true" />
        </div>
      ) : recentRecords.length === 0 ? (
        <div className="clipboard-empty-state is-compact">
          <ClipboardList aria-hidden="true" />
          <span>{copy.empty}</span>
        </div>
      ) : (
        renderGroups(groupClipboardRecords(recentRecords))
      )}
    </section>
  );
}
