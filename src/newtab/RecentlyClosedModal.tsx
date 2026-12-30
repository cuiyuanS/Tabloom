import { createPortal } from 'react-dom';
import {
  BookmarkPlus,
  Clock3,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

import { useModalFocusTrap } from '../components/useModalFocusTrap';
import type { AppLanguage, NewTabMessages } from '../i18n';
import {
  clearRecentlyClosedEntries,
  getRecentlyClosedEntries,
  removeRecentlyClosedEntry,
} from '../services/recentlyClosedService';
import { newTabService } from '../services/newTabService';
import type { RecentlyClosedEntry } from '../types';

interface RecentlyClosedModalProps {
  copy: NewTabMessages;
  language: AppLanguage;
  onClose: () => void;
  onToast: (message: string, tone?: 'success' | 'error') => void;
}

function formatClosedAt(timestamp: number, language: AppLanguage): string {
  try {
    return new Intl.DateTimeFormat(language, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(timestamp));
  } catch {
    return new Date(timestamp).toLocaleString();
  }
}

function getKindLabel(copy: NewTabMessages, kind: RecentlyClosedEntry['kind']): string {
  if (kind === 'group') return copy.recentlyClosedKindGroup;
  if (kind === 'duplicates') return copy.recentlyClosedKindDuplicates;
  return copy.recentlyClosedKindTab;
}

/** Recently closed tabs and groups with restore / save-for-later actions. */
export function RecentlyClosedModal({
  copy,
  language,
  onClose,
  onToast,
}: RecentlyClosedModalProps): React.JSX.Element {
  const [entries, setEntries] = useState<RecentlyClosedEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [workingId, setWorkingId] = useState<string | null>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLElement>(null);
  useModalFocusTrap(backdropRef, dialogRef, onClose);

  const refresh = useCallback(async (): Promise<void> => {
    try {
      setEntries(await getRecentlyClosedEntries());
    } catch {
      onToast(copy.actionError, 'error');
    } finally {
      setLoading(false);
    }
  }, [copy.actionError, onToast]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const restoreEntry = async (entry: RecentlyClosedEntry): Promise<void> => {
    setWorkingId(entry.id);
    try {
      await newTabService.reopenClosedTabs(entry.tabs);
      await removeRecentlyClosedEntry(entry.id);
      onToast(copy.recentlyClosedRestored(entry.tabs.length));
      await refresh();
    } catch {
      onToast(copy.actionError, 'error');
    } finally {
      setWorkingId(null);
    }
  };

  const saveEntry = async (entry: RecentlyClosedEntry): Promise<void> => {
    setWorkingId(entry.id);
    try {
      const count = await newTabService.saveClosedTabsForLater(entry.tabs);
      if (count === 0) {
        throw new Error('No saveable tabs in entry.');
      }
      if (count >= entry.tabs.length) {
        await removeRecentlyClosedEntry(entry.id);
      }
      onToast(copy.recentlyClosedSaved(count));
      await refresh();
    } catch {
      onToast(copy.actionError, 'error');
    } finally {
      setWorkingId(null);
    }
  };

  const removeEntry = async (entry: RecentlyClosedEntry): Promise<void> => {
    setWorkingId(entry.id);
    try {
      await removeRecentlyClosedEntry(entry.id);
      await refresh();
    } catch {
      onToast(copy.actionError, 'error');
    } finally {
      setWorkingId(null);
    }
  };

  const clearAll = async (): Promise<void> => {
    setWorkingId('clear-all');
    try {
      await clearRecentlyClosedEntries();
      await refresh();
    } catch {
      onToast(copy.actionError, 'error');
    } finally {
      setWorkingId(null);
    }
  };

  return createPortal(
    <div
      ref={backdropRef}
      className="quick-links-backdrop recently-closed-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        ref={dialogRef}
        className="quick-links-dialog recently-closed-dialog"
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="recently-closed-title"
      >
        <button
          className="quick-links-close"
          type="button"
          title={copy.clipboard.cancelNote}
          aria-label={copy.clipboard.cancelNote}
          onClick={onClose}
        >
          <X />
        </button>
        <div className="quick-links-heading">
          <span aria-hidden="true">
            <Clock3 />
          </span>
          <div>
            <h2 id="recently-closed-title">{copy.recentlyClosedTitle}</h2>
            <p>{copy.recentlyClosedSubtitle}</p>
          </div>
        </div>
        {entries.length > 0 ? (
          <div className="recently-closed-toolbar">
            <button
              type="button"
              disabled={workingId !== null}
              onClick={() => void clearAll()}
            >
              <Trash2 aria-hidden="true" />
              {copy.recentlyClosedClear}
            </button>
          </div>
        ) : null}
        <div className="quick-link-list recently-closed-list">
          {loading ? (
            <p>{copy.working}</p>
          ) : entries.length === 0 ? (
            <p>{copy.recentlyClosedEmpty}</p>
          ) : (
            entries.map((entry) => (
              <article
                className="recently-closed-row"
                key={entry.id}
                aria-busy={workingId === entry.id}
              >
                <div className="recently-closed-main">
                  <div className="recently-closed-title-row">
                    <span className="recently-closed-kind">
                      {getKindLabel(copy, entry.kind)}
                    </span>
                    <strong title={entry.label}>{entry.label}</strong>
                  </div>
                  <small>
                    {formatClosedAt(entry.closedAt, language)} ·{' '}
                    {copy.tabsClosed(entry.tabs.length)}
                  </small>
                </div>
                <div className="recently-closed-actions">
                  <button
                    type="button"
                    className="recently-closed-primary"
                    disabled={workingId !== null}
                    title={copy.recentlyClosedRestore}
                    onClick={() => void restoreEntry(entry)}
                  >
                    <RotateCcw aria-hidden="true" />
                    <span>{copy.recentlyClosedRestore}</span>
                  </button>
                  <button
                    type="button"
                    disabled={workingId !== null}
                    title={copy.recentlyClosedSave}
                    onClick={() => void saveEntry(entry)}
                  >
                    <BookmarkPlus aria-hidden="true" />
                    <span>{copy.recentlyClosedSave}</span>
                  </button>
                  <button
                    type="button"
                    className="recently-closed-remove"
                    disabled={workingId !== null}
                    title={copy.recentlyClosedDelete}
                    aria-label={copy.recentlyClosedDelete}
                    onClick={() => void removeEntry(entry)}
                  >
                    <Trash2 aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))
          )}
        </div>
      </section>
    </div>,
    document.body,
  );
}