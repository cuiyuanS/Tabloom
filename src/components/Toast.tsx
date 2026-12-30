import type { ReactNode } from 'react';
import { CheckCircle2, CircleAlert } from 'lucide-react';

interface ToastProps {
  kind: 'success' | 'error';
  children: ReactNode;
  actionLabel?: string;
  onAction?: () => void;
}

/** Announces transient operation feedback without interrupting focus. */
export function Toast({ kind, children, actionLabel, onAction }: ToastProps) {
  return (
    <div
      className={`toast toast-${kind}`}
      role={kind === 'error' ? 'alert' : 'status'}
    >
      <span className="toast-icon" aria-hidden="true">
        {kind === 'success' ? <CheckCircle2 /> : <CircleAlert />}
      </span>
      <span>{children}</span>
      {actionLabel && onAction ? (
        <button className="toast-action" type="button" onClick={onAction}>
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
}
