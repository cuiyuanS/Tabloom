import {
  ClipboardList,
  Copy,
  ExternalLink,
  Pin,
  PinOff,
  Trash2,
} from 'lucide-react';

import { groupClipboardRecords } from '../clipboard/clipboardLogic';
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
  onTogglePin: (record: ClipboardRecord) => void;
}

function sourceLabel(record: ClipboardRecord): string {
  if (record.pageTitle.trim()) return record.pageTitle.trim();
  try {
    return new URL(record.url).hostname;
  } catch {
    return record.url;
  }
}

function formatTime(timestamp: number, language: AppLanguage): string {
  return new Intl.DateTimeFormat(language, {
    hour: 'numeric',
    minute: '2-digit',
  }).format(timestamp);
}

function formatDate(timestamp: number, language: AppLanguage): string {
  return new Intl.DateTimeFormat(language, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(timestamp);
}

function DateGroup({
  copy,
  group,
  language,
  onOpen,
  onDelete,
  onCopy,
  onTogglePin,
}: {
  copy: NewTabMessages['clipboard'];
  group: ClipboardDateGroup;
  language: AppLanguage;
  onOpen: (record: ClipboardRecord) => void;
  onDelete: (record: ClipboardRecord) => void;
  onCopy: (record: ClipboardRecord) => void;
  onTogglePin: (record: ClipboardRecord) => void;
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
      {group.records.map((record) => {
        const source = sourceLabel(record);
        return (
          <article
            className={`newtab-clipboard-record clipboard-color-${record.color}`}
            key={record.id}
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
              className={`newtab-clipboard-action${record.isPinned ? 'is-pinned' : ''}`}
              type="button"
              title={
                record.isPinned
                  ? copy.unpinRecord(source)
                  : copy.pinRecord(source)
              }
              aria-label={
                record.isPinned
                  ? copy.unpinRecord(source)
                  : copy.pinRecord(source)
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
              title={copy.openRecord(source)}
              aria-label={copy.openRecord(source)}
              onClick={() => onOpen(record)}
            >
              <ExternalLink aria-hidden="true" />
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
          </article>
        );
      })}
    </section>
  );
}

/** Displays complete local clipboard history in the new-tab side panel. */
export function ClipboardPanel({
  copy,
  language,
  records,
  loading,
  onOpen,
  onDelete,
  onCopy,
  onTogglePin,
}: ClipboardPanelProps): React.JSX.Element {
  const groups = groupClipboardRecords(
    records.filter((record) => !record.isPinned),
  );
  const pinnedRecords = records.filter((record) => record.isPinned);
  return (
    <aside
      className="newtab-clipboard-panel"
      aria-labelledby="newtab-clipboard-title"
    >
      <header className="newtab-clipboard-heading">
        <div>
          <span className="eyebrow">{copy.title}</span>
          <h2 id="newtab-clipboard-title">{copy.count(records.length)}</h2>
        </div>
        <ClipboardList aria-hidden="true" />
      </header>
      <div className="newtab-clipboard-scroll">
        {loading ? (
          <div className="newtab-clipboard-empty">Loading...</div>
        ) : records.length === 0 ? (
          <div className="newtab-clipboard-empty">
            <ClipboardList aria-hidden="true" />
            <span>{copy.empty}</span>
          </div>
        ) : (
          <>
            {pinnedRecords.length > 0 ? (
              <DateGroup
                copy={copy}
                group={{
                  key: 'pinned',
                  kind: 'date',
                  date: pinnedRecords[0]?.createdAt ?? 0,
                  records: pinnedRecords,
                }}
                language={language}
                onCopy={onCopy}
                onDelete={onDelete}
                onOpen={onOpen}
                onTogglePin={onTogglePin}
              />
            ) : null}
            {groups.map((group) => (
              <DateGroup
                copy={copy}
                group={group}
                key={group.key}
                language={language}
                onCopy={onCopy}
                onDelete={onDelete}
                onOpen={onOpen}
                onTogglePin={onTogglePin}
              />
            ))}
          </>
        )}
      </div>
    </aside>
  );
}
