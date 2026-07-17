import { ClipboardList, ExternalLink, Trash2 } from 'lucide-react';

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
}: {
  copy: NewTabMessages['clipboard'];
  group: ClipboardDateGroup;
  language: AppLanguage;
  onOpen: (record: ClipboardRecord) => void;
  onDelete: (record: ClipboardRecord) => void;
}): React.JSX.Element {
  return (
    <section className="newtab-clipboard-date-group">
      <h3>
        {group.kind === 'today'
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
}: ClipboardPanelProps): React.JSX.Element {
  const groups = groupClipboardRecords(records);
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
          groups.map((group) => (
            <DateGroup
              copy={copy}
              group={group}
              key={group.key}
              language={language}
              onDelete={onDelete}
              onOpen={onOpen}
            />
          ))
        )}
      </div>
    </aside>
  );
}
