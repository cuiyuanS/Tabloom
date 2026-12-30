interface SpinnerProps {
  label?: string;
}

/** Accessible indeterminate progress indicator. */
export function Spinner({ label = 'Loading' }: SpinnerProps) {
  return <span className="spinner" role="status" aria-label={label} />;
}
