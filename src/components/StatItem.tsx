interface StatItemProps {
  label: string;
  value: number;
  loading?: boolean;
}

/** Displays one compact window statistic. */
export function StatItem({ label, value, loading = false }: StatItemProps) {
  return (
    <div className="stat-item" aria-label={`${label}: ${value}`}>
      <span className="stat-label">{label}</span>
      {loading ? (
        <span className="stat-skeleton" aria-hidden="true" />
      ) : (
        <strong className="stat-value">{value}</strong>
      )}
    </div>
  );
}
