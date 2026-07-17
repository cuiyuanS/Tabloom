import {
  ClipboardList,
  Copy,
  ExternalLink,
  LoaderCircle,
  Pin,
  PinOff,
  Trash2,
} from 'lucide-react';

import { groupClipboardRecords } from '../clipboard/clipboardLogic';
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
  onTogglePin: (record: ClipboardRecord) => void;
}

function getSourceLabel(record: ClipboardRecord): string {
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
    month: 'long',
    day: 'numeric',
  }).format(timestamp);
}

function HistoryCard({
  copy,
  language,
  record,
  onOpen,
  onDelete,
  onCopy,
  onTogglePin,
}: {
  copy: ClipboardMessages;
  language: AppLanguage;
  record: ClipboardRecord;
  onOpen: (url: string) => void;
  onDelete: (id: string) => void;
  onCopy: (record: ClipboardRecord) => void;
  onTogglePin: (record: ClipboardRecord) => void;
}) {
  const source = getSourceLabel(record);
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
        className={`clipboard-icon-button${record.isPinned ? 'is-pinned' : ''}`}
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
        title={copy.openRecord(source)}
        aria-label={copy.openRecord(source)}
        onClick={() => onOpen(record.url)}
      >
        <ExternalLink aria-hidden="true" />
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
  onTogglePin,
}: {
  copy: ClipboardMessages;
  language: AppLanguage;
  groups: ClipboardDateGroup[];
  onOpen: (url: string) => void;
  onDelete: (id: string) => void;
  onCopy: (record: ClipboardRecord) => void;
  onTogglePin: (record: ClipboardRecord) => void;
}) {
  return (
    <div className="clipboard-groups">
      {groups.map((group) => (
        <section className="clipboard-date-group" key={group.key}>
          <h3>
            {group.kind === 'today'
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
                onDelete={onDelete}
                onOpen={onOpen}
                record={record}
                onCopy={onCopy}
                onTogglePin={onTogglePin}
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
  onTogglePin,
}: ClipboardHistoryProps) {
  if (view === 'history') {
    return (
      <section
        className="clipboard-history-view"
        aria-labelledby="clipboard-history-title"
      >
        <header className="clipboard-history-header">
          <div>
            <h2 id="clipboard-history-title">{copy.historyTitle}</h2>
            <span>{copy.recordCount(records.length)}</span>
          </div>
        </header>
        {isLoading ? (
          <div className="clipboard-empty-state">
            <LoaderCircle className="clipboard-spinner" aria-hidden="true" />
          </div>
        ) : records.length === 0 ? (
          <div className="clipboard-empty-state">
            <ClipboardList aria-hidden="true" />
            <span>{copy.empty}</span>
          </div>
        ) : (
          <div className="clipboard-history-scroll">
            {records.some((record) => record.isPinned) ? (
              <section className="clipboard-date-group clipboard-pinned-group">
                <h3>{copy.pinnedTitle}</h3>
                <div className="clipboard-record-list">
                  {records
                    .filter((record) => record.isPinned)
                    .map((record) => (
                      <HistoryCard
                        copy={copy}
                        key={record.id}
                        language={language}
                        onCopy={onCopy}
                        onDelete={onDelete}
                        onOpen={onOpen}
                        onTogglePin={onTogglePin}
                        record={record}
                      />
                    ))}
                </div>
              </section>
            ) : null}
            <DateGroups
              copy={copy}
              groups={groupClipboardRecords(
                records.filter((record) => !record.isPinned),
              )}
              language={language}
              onCopy={onCopy}
              onDelete={onDelete}
              onOpen={onOpen}
              onTogglePin={onTogglePin}
            />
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
        <DateGroups
          copy={copy}
          groups={groupClipboardRecords(recentRecords)}
          language={language}
          onDelete={onDelete}
          onOpen={onOpen}
          onCopy={onCopy}
          onTogglePin={onTogglePin}
        />
      )}
    </section>
  );
}
