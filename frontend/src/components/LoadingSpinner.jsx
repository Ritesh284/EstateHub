export default function LoadingSpinner({ label = 'Loading...', compact = false }) {
  if (compact) {
    return <span className="spinner spinner--sm" role="status" aria-label={label} />;
  }
  return (
    <div className="loading-state" role="status" aria-live="polite">
      <div className="spinner" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}
