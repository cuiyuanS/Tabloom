import type { ReactNode } from 'react';
import { CheckCircle2, CircleAlert } from 'lucide-react';

interface ToastProps {
  kind: 'success' | 'error';
  children: ReactNode;
}

/** Announces transient operation feedback without interrupting focus. */
export function Toast({ kind, children }: ToastProps) {
  return (
    <div
      className={`toast toast-${kind}`}
      role={kind === 'error' ? 'alert' : 'status'}
    >
      <span className="toast-icon" aria-hidden="true">
        {kind === 'success' ? <CheckCircle2 /> : <CircleAlert />}
      </span>
      <span>{children}</span>
    </div>
  );
}
